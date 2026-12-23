import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "partners:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const partners = await prisma.partnerOrg.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ partners });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "partners:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Nom de la structure requis." }, { status: 400 });

  const partner = await prisma.partnerOrg.create({
    data: {
      name,
      type: String(body.type || "ORPHELINAT"),
      contactName: body.contactName ? String(body.contactName).trim() : null,
      contactPhone: body.contactPhone ? String(body.contactPhone).trim() : null,
      location: body.location ? String(body.location).trim() : null,
      status: String(body.status || "PROSPECT"),
      needs: body.needs ? String(body.needs).trim() : null,
      notes: body.notes ? String(body.notes).trim() : null,
    },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "CREATE_PARTNER",
    entity: "PartnerOrg",
    entityId: partner.id,
    details: `${partner.name} (${partner.type})`,
  });
  return NextResponse.json({ partner }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "partners:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, status, needs, notes } = await req.json();
  const partner = await prisma.partnerOrg.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(needs !== undefined ? { needs } : {}),
      ...(notes !== undefined ? { notes } : {}),
    },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_PARTNER",
    entity: "PartnerOrg",
    entityId: id,
    details: `${partner.name} -> ${partner.status}`,
  });
  return NextResponse.json({ partner });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "partners:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });
  await prisma.partnerOrg.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
