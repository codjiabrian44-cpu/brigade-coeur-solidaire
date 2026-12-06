import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAntiSpam } from "@/lib/spam";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) return NextResponse.json({ error: spam.error }, { status: 400 });

    const { articleId, authorName, authorEmail, content } = body;
    if (!articleId || !authorName || !authorEmail || !content) {
      return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        articleId: String(articleId),
        authorName: String(authorName).trim(),
        authorEmail: String(authorEmail).trim(),
        content: String(content).trim().slice(0, 800),
        approved: false, // Pending moderation
      },
    });
    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    console.error("Comment error:", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "comments:moderate")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, approved } = await req.json();
  const updated = await prisma.comment.update({
    where: { id },
    data: { approved: Boolean(approved) },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: approved ? "APPROVE_COMMENT" : "REJECT_COMMENT",
    entity: "Comment",
    entityId: id,
  });
  return NextResponse.json({ comment: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "comments:moderate")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });
  await prisma.comment.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_COMMENT",
    entity: "Comment",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
