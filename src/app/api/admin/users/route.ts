import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, createSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { hasPermission, ROLES_CATALOG } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "users:manage")) {
    return NextResponse.json({ error: "Accès réservé au CTO et au Président." }, { status: 403 });
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      phone: true,
      active: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "users:manage")) {
    return NextResponse.json({ error: "Accès réservé au CTO et au Président." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").toLowerCase().trim();
    const role = String(body.role || "ADMINISTRATION");
    const password = String(body.password || "Solidarite2026!");
    const validRoles = ROLES_CATALOG.map((r) => r.code);

    if (!name || !email || !validRoles.includes(role as never)) {
      return NextResponse.json({ error: "Nom, email et rôle valide requis." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Le mot de passe doit contenir au moins 6 caractères." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        role,
        title: body.title ? String(body.title).trim() : null,
        phone: body.phone ? String(body.phone).trim() : null,
        passwordHash,
        active: true,
      },
      select: { id: true, name: true, email: true, role: true, title: true, phone: true, active: true },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_ROLE_USER",
      entity: "User",
      entityId: user.id,
      details: `${user.name} (${user.role}) — ${user.email}`,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Impossible de créer ce compte (email déjà utilisé ?)." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "users:manage")) {
    return NextResponse.json({ error: "Accès réservé au CTO et au Président." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.email !== undefined) data.email = String(body.email).toLowerCase().trim();
    if (body.role !== undefined) data.role = String(body.role);
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.phone !== undefined) data.phone = String(body.phone).trim();
    if (body.active !== undefined) data.active = Boolean(body.active);
    if (body.password !== undefined && String(body.password).trim().length > 0) {
      if (String(body.password).trim().length < 6) {
        return NextResponse.json(
          { error: "Le nouveau mot de passe doit contenir au moins 6 caractères." },
          { status: 400 }
        );
      }
      data.passwordHash = await bcrypt.hash(String(body.password).trim(), 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, title: true, phone: true, active: true },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: user.id === session.userId ? user.email : session.email,
      action: user.id === session.userId ? "UPDATE_OWN_CREDENTIALS" : "ASSIGN_UPDATE_ROLE",
      entity: "User",
      entityId: user.id,
      details: `${user.name} -> ${user.role} (${user.email}, ${user.active ? "actif" : "désactivé"})${data.passwordHash ? " [mdp modifié]" : ""}`,
    });

    const res = NextResponse.json({ user });

    // If the logged-in CTO/President updated their OWN email, name, or role, refresh the session cookie immediately!
    if (user.id === session.userId) {
      const freshToken = await createSessionToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";
      res.cookies.set(SESSION_COOKIE, freshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production" && isHttps,
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return res;
  } catch (err) {
    console.error("Update user error:", err);
    return NextResponse.json({ error: "Erreur lors de la mise à jour du compte." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "users:manage")) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id || id === session.userId) {
    return NextResponse.json({ error: "Suppression impossible." }, { status: 400 });
  }
  await prisma.user.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_ROLE_USER",
    entity: "User",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
