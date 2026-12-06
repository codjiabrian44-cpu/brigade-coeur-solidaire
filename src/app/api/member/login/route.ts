import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createMemberToken, MEMBER_COOKIE } from "@/lib/member-auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    const member = await prisma.member.findUnique({ where: { email: cleanEmail } });
    if (!member) {
      return NextResponse.json({ error: "Identifiants invalides." }, { status: 401 });
    }

    const ok = await bcrypt.compare(String(password || ""), member.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Identifiants invalides." }, { status: 401 });
    }

    const token = await createMemberToken({
      memberId: member.id,
      email: member.email,
      fullName: member.fullName,
      memberType: member.memberType,
    });

    const res = NextResponse.json({
      member: {
        id: member.id,
        fullName: member.fullName,
        email: member.email,
        memberType: member.memberType,
      },
    });
    res.cookies.set(MEMBER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error("Member login error:", err);
    return NextResponse.json({ error: "Erreur lors de la connexion." }, { status: 500 });
  }
}
