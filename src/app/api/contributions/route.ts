import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { getCurrentMember } from "@/lib/member-auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

function getCurrentIsoWeek(): string {
  const d = new Date();
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - oneJan.getTime()) / 86400000 + oneJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-S${String(week).padStart(2, "0")}`;
}

export async function GET() {
  const admin = await getCurrentSession();
  if (!admin || !hasPermission(admin.role, "contributions:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  const members = await prisma.member.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      pole: true,
      memberType: true,
      weeklyCommitment: true,
      contributions: { orderBy: { paidAt: "desc" } },
    },
  });

  const summary = members.map((m) => {
    const paid = m.contributions.filter((c) => c.status === "PAID");
    return {
      ...m,
      totalPaid: paid.reduce((acc, c) => acc + c.amount, 0),
      weeksPaid: paid.length,
      pendingCount: m.contributions.filter((c) => c.status === "PENDING").length,
    };
  });

  return NextResponse.json({
    currentWeek: getCurrentIsoWeek(),
    members: summary,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const admin = await getCurrentSession();
    const memberSession = await getCurrentMember();

    const weekLabel = String(body.weekLabel || getCurrentIsoWeek()).trim();
    const amount = Math.max(500, Math.round(Number(body.amount || 500)));
    const paymentMethod = body.paymentMethod === "CASH" ? "CASH" : "MOBILE_MONEY";
    const notes = body.notes ? String(body.notes).trim().slice(0, 200) : null;

    // Case 1: Treasurer / President / Innovation records a validated payment for a member
    if (admin && hasPermission(admin.role, "contributions:write") && body.memberId) {
      const target = await prisma.member.findUnique({ where: { id: String(body.memberId) } });
      if (!target) {
        return NextResponse.json({ error: "Membre introuvable." }, { status: 404 });
      }
      const contribution = await prisma.weeklyContribution.create({
        data: {
          memberId: target.id,
          weekLabel,
          amount,
          paymentMethod,
          status: "PAID",
          recordedBy: admin.email,
          notes,
        },
      });
      await recordAuditLog({
        userId: admin.userId,
        userEmail: admin.email,
        action: "RECORD_WEEKLY_CONTRIBUTION",
        entity: "WeeklyContribution",
        entityId: contribution.id,
        details: `${target.fullName} — ${amount} FCFA (${weekLabel})`,
      });
      return NextResponse.json({ contribution }, { status: 201 });
    }

    // Case 2: Logged-in Member declares their own 500 FCFA weekly contribution
    if (memberSession) {
      const contribution = await prisma.weeklyContribution.create({
        data: {
          memberId: memberSession.memberId,
          weekLabel,
          amount,
          paymentMethod,
          status: "PENDING", // To be confirmed by Treasurer
          notes,
        },
      });
      return NextResponse.json({ contribution }, { status: 201 });
    }

    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  } catch (err) {
    console.error("WeeklyContribution POST error:", err);
    return NextResponse.json({ error: "Erreur lors de l'enregistrement." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getCurrentSession();
  if (!admin || !hasPermission(admin.role, "contributions:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, status } = await req.json();
  if (!id || !["PAID", "PENDING"].includes(status)) {
    return NextResponse.json({ error: "Paramètres invalides." }, { status: 400 });
  }

  const updated = await prisma.weeklyContribution.update({
    where: { id },
    data: { status, recordedBy: admin.email },
  });

  await recordAuditLog({
    userId: admin.userId,
    userEmail: admin.email,
    action: "VALIDATE_WEEKLY_CONTRIBUTION",
    entity: "WeeklyContribution",
    entityId: id,
    details: `${updated.weekLabel} -> ${status} (${updated.amount} FCFA)`,
  });

  return NextResponse.json({ contribution: updated });
}
