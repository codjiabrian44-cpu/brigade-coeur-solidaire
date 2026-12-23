import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
    include: { _count: { select: { registrations: true } } },
  });
  return NextResponse.json({ events });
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
      return NextResponse.json({ error: "Titre requis." }, { status: 400 });
    }
    const baseSlug = titleFr
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const event = await prisma.event.create({
      data: {
        slug,
        titleFr,
        titleEn: String(body.titleEn || titleFr).trim(),
        descriptionFr: String(body.descriptionFr || "").trim(),
        descriptionEn: String(body.descriptionEn || body.descriptionFr || "").trim(),
        programFr: String(body.programFr || "Programme communiqué sur place").trim(),
        programEn: String(body.programEn || body.programFr || "Schedule shared on site").trim(),
        date: body.date ? new Date(body.date) : new Date(),
        location: String(body.location || "Abomey-Calavi"),
        registrationRequired: Boolean(body.registrationRequired ?? true),
        capacity: Number(body.capacity || 80),
        isPast: Boolean(body.isPast ?? false),
        coverImage: String(body.coverImage || "/images/hero-solidarite.jpg"),
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_EVENT",
      entity: "Event",
      entityId: event.id,
      details: event.titleFr,
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Erreur lors de la création." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || (!hasPermission(session.role, "cms:write") && !hasPermission(session.role, "editorial:write"))) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  await prisma.event.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_EVENT",
    entity: "Event",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
