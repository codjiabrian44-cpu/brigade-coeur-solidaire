import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

/**
 * Allows Treasurer / President / Innovation / Administration to register a volunteer member
 * directly in the 500 FCFA weekly tracking ledger (since regular volunteers do not log in).
 */
export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "contributions:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const pole = body.pole ? String(body.pole).trim() : "TERRAIN";
    const email =
      String(body.email || "").toLowerCase().trim() ||
      `membre-${Date.now().toString(36)}@brigadecoeursolidaire.local`;

    if (!fullName) {
      return NextResponse.json({ error: "Nom complet requis." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(Math.random().toString(36), 8);
    const member = await prisma.member.create({
      data: {
        fullName,
        email,
        phone,
        pole,
        memberType: "VOLUNTEER",
        weeklyCommitment: true,
        passwordHash,
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "ADD_MEMBER_ROSTER",
      entity: "Member",
      entityId: member.id,
      details: `${member.fullName} (${pole}) — suivi 500 FCFA/sem.`,
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (err) {
    console.error("Add member error:", err);
    return NextResponse.json({ error: "Impossible d'ajouter ce membre (email déjà existant ?)." }, { status: 400 });
  }
}
