import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "notes:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const notes = await prisma.internalNote.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ notes });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "notes:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const body = await req.json();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (!title || !content) {
    return NextResponse.json({ error: "Titre et contenu requis." }, { status: 400 });
  }
  const note = await prisma.internalNote.create({
    data: {
      title,
      category: String(body.category || "COMPTE_RENDU"),
      content,
      authorName: session.name,
      authorRole: session.role,
    },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "CREATE_INTERNAL_NOTE",
    entity: "InternalNote",
    entityId: note.id,
    details: `${note.category}: ${note.title}`,
  });
  return NextResponse.json({ note }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "notes:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });
  await prisma.internalNote.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
