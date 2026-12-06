import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const actions = await prisma.action.findMany({
    where: { published: true },
    orderBy: { date: "desc" },
  });
  return NextResponse.json({ actions });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "cms:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const titleFr = String(body.titleFr || "").trim();
    const titleEn = String(body.titleEn || titleFr).trim();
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

    const action = await prisma.action.create({
      data: {
        slug,
        titleFr,
        titleEn,
        summaryFr: String(body.summaryFr || "").trim(),
        summaryEn: String(body.summaryEn || body.summaryFr || "").trim(),
        storyFr: String(body.storyFr || body.summaryFr || "").trim(),
        storyEn: String(body.storyEn || body.storyFr || body.summaryFr || "").trim(),
        category: String(body.category || "ALIMENTAIRE"),
        date: body.date ? new Date(body.date) : new Date(),
        location: String(body.location || "Abomey-Calavi, Bénin"),
        latitude: Number(body.latitude || 6.4582),
        longitude: Number(body.longitude || 2.3418),
        beneficiariesCount: Number(body.beneficiariesCount || 0),
        amountCollected: Number(body.amountCollected || 0),
        goodsDistributedFr: String(body.goodsDistributedFr || "Vivres et kits solidaires"),
        goodsDistributedEn: String(body.goodsDistributedEn || "Food and solidarity kits"),
        coverImage: String(body.coverImage || "/images/action-orphelinat.jpg"),
        featured: Boolean(body.featured),
        published: true,
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "CREATE_ACTION",
      entity: "Action",
      entityId: action.id,
      details: action.titleFr,
    });

    return NextResponse.json({ action }, { status: 201 });
  } catch (err) {
    console.error("Create action error:", err);
    return NextResponse.json({ error: "Erreur lors de la création." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "cms:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

    const updated = await prisma.action.update({
      where: { id },
      data: {
        ...(body.titleFr ? { titleFr: String(body.titleFr).trim() } : {}),
        ...(body.titleEn ? { titleEn: String(body.titleEn).trim() } : {}),
        ...(body.summaryFr ? { summaryFr: String(body.summaryFr).trim() } : {}),
        ...(body.storyFr ? { storyFr: String(body.storyFr).trim() } : {}),
        ...(body.location ? { location: String(body.location).trim() } : {}),
        ...(body.category ? { category: String(body.category).trim() } : {}),
        ...(body.goodsDistributedFr ? { goodsDistributedFr: String(body.goodsDistributedFr).trim() } : {}),
        ...(body.beneficiariesCount !== undefined ? { beneficiariesCount: Number(body.beneficiariesCount) } : {}),
        ...(body.amountCollected !== undefined ? { amountCollected: Number(body.amountCollected) } : {}),
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_ACTION",
      entity: "Action",
      entityId: id,
      details: `Mise à jour : ${updated.titleFr}`,
    });

    return NextResponse.json({ action: updated });
  } catch (err) {
    console.error("Update action error:", err);
    return NextResponse.json({ error: "Erreur lors de la mise à jour." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "cms:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  await prisma.action.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_ACTION",
    entity: "Action",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
