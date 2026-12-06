import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createMemberToken, MEMBER_COOKIE } from "@/lib/member-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");
    const phone = body.phone ? String(body.phone).trim() : null;
    const memberType = ["VOLUNTEER", "DONOR", "BOTH"].includes(body.memberType)
      ? body.memberType
      : "VOLUNTEER";
    const pole = body.pole ? String(body.pole).trim() : null;
    const weeklyCommitment = Boolean(body.weeklyCommitment);

    if (!fullName || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Nom, email et mot de passe (min. 6 caractères) requis." },
        { status: 400 }
      );
    }

    if ((memberType === "VOLUNTEER" || memberType === "BOTH") && !weeklyCommitment) {
      return NextResponse.json(
        { error: "Les membres bénévoles doivent s'engager à verser la cotisation hebdomadaire de 500 FCFA." },
        { status: 400 }
      );
    }

    const existing = await prisma.member.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Un compte membre existe déjà avec cet email." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const member = await prisma.member.create({
      data: { fullName, email, phone, memberType, pole, weeklyCommitment, passwordHash },
    });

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
    console.error("Member register error:", err);
    return NextResponse.json({ error: "Erreur lors de la création du compte." }, { status: 500 });
  }
}
