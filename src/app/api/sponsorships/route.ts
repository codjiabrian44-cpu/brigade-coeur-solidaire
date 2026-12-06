import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAntiSpam } from "@/lib/spam";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "donations:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const sponsorships = await prisma.sponsorship.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ sponsorships });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) return NextResponse.json({ error: spam.error }, { status: 400 });

    const sponsorName = String(body.sponsorName || "").trim();
    const sponsorEmail = String(body.sponsorEmail || "").toLowerCase().trim();
    const sponsorPhone = body.sponsorPhone ? String(body.sponsorPhone).trim() : null;
    const program = String(body.program || "EDUCATION").trim();
    const monthlyAmount = Math.max(2000, Math.round(Number(body.monthlyAmount || 5000)));
    const notes = body.notes ? String(body.notes).trim().slice(0, 400) : null;

    if (!sponsorName || !sponsorEmail) {
      return NextResponse.json({ error: "Nom et email requis." }, { status: 400 });
    }

    const count = await prisma.sponsorship.count();
    const reference = `PAR-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const sponsorship = await prisma.sponsorship.create({
      data: {
        reference,
        sponsorName,
        sponsorEmail,
        sponsorPhone,
        program,
        monthlyAmount,
        notes,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ sponsorship }, { status: 201 });
  } catch (err) {
    console.error("Sponsorship error:", err);
    return NextResponse.json({ error: "Erreur lors de l'enregistrement du parrainage." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "donations:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, status } = await req.json();
  if (!id || !["ACTIVE", "PAUSED", "COMPLETED"].includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }
  const updated = await prisma.sponsorship.update({ where: { id }, data: { status } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_SPONSORSHIP",
    entity: "Sponsorship",
    entityId: id,
    details: `${updated.reference} -> ${status}`,
  });
  return NextResponse.json({ sponsorship: updated });
}
