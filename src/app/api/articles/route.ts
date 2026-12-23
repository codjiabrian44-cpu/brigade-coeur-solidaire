import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const articles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: {
      comments: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || (!hasPermission(session.role, "cms:write") && !hasPermission(session.role, "editorial:write"))) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const titleFr = String(body.titleFr || "").trim();
    if (!titleFr) {
      return NextResponse.json({ error: "Le titre est requis." }, { status: 400 });
    }
    const baseSlug = titleFr
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const article = await prisma.article.create({
      data: {
        slug,
        titleFr,
        titleEn: String(body.titleEn || titleFr).trim(),
        excerptFr: String(body.excerptFr || "").trim(),
        excerptEn: String(body.excerptEn || body.excerptFr || "").trim(),
        contentFr: String(body.contentFr || "").trim(),
        contentEn: String(body.contentEn || body.contentFr || "").trim(),
        category: String(body.category || "VIE_ASSOCIATIVE"),
        coverImage: String(body.coverImage || "/images/action-orphelinat.jpg"),
        authorName: session.name,
        published: true,
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_ARTICLE",
      entity: "Article",
      entityId: article.id,
      details: article.titleFr,
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Erreur lors de la publication." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || (!hasPermission(session.role, "cms:write") && !hasPermission(session.role, "editorial:write"))) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  await prisma.article.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_ARTICLE",
    entity: "Article",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
