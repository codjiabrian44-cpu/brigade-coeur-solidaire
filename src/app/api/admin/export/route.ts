import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "exports:download")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  const target = req.nextUrl.searchParams.get("type") || "donations";
  let csv = "\uFEFF"; // UTF-8 BOM for Excel compatibility

  if (target === "expenses") {
    const rows = await prisma.expense.findMany({ orderBy: { createdAt: "desc" } });
    csv += "Libelle,Categorie,Montant_XOF,Beneficiaire,Justificatif,Statut,EnregistrePar,ValidePar,Date\n";
    for (const e of rows) {
      csv += [
        e.title,
        e.category,
        e.amount,
        e.beneficiary || "",
        e.receiptRef || "",
        e.status,
        e.recordedBy,
        e.approvedBy || "",
        e.createdAt.toISOString().slice(0, 10),
      ]
        .map(escapeCsv)
        .join(",") + "\n";
    }
  } else if (target === "contributions") {
    const rows = await prisma.weeklyContribution.findMany({
      orderBy: { paidAt: "desc" },
      include: { member: { select: { fullName: true, email: true, pole: true } } },
    });
    csv += "Membre,Email,Pole,Semaine,Montant_XOF,Methode,Statut,ValidePar,Date\n";
    for (const c of rows) {
      csv += [
        c.member.fullName,
        c.member.email,
        c.member.pole || "",
        c.weekLabel,
        c.amount,
        c.paymentMethod,
        c.status,
        c.recordedBy || "",
        c.paidAt.toISOString().slice(0, 10),
      ]
        .map(escapeCsv)
        .join(",") + "\n";
    }
  } else if (target === "volunteers") {
    const rows = await prisma.volunteer.findMany({ orderBy: { createdAt: "desc" } });
    csv += "Nom,Email,Telephone,Ville,Pole,Competences,Disponibilite,Statut,Date\n";
    for (const v of rows) {
      csv += [
        v.fullName,
        v.email,
        v.phone,
        v.city,
        v.pole,
        v.skills,
        v.availability,
        v.status,
        v.createdAt.toISOString().slice(0, 10),
      ]
        .map(escapeCsv)
        .join(",") + "\n";
    }
  } else {
    const rows = await prisma.donation.findMany({ orderBy: { createdAt: "desc" } });
    csv += "Recu,Donateur,Email,Telephone,Type,Frequence,Montant_XOF,Methode,Statut,Date\n";
    for (const d of rows) {
      csv += [
        d.receiptNumber,
        d.donorName,
        d.donorEmail,
        d.donorPhone || "",
        d.type,
        d.frequency,
        d.amount,
        d.paymentMethod,
        d.status,
        d.createdAt.toISOString().slice(0, 10),
      ]
        .map(escapeCsv)
        .join(",") + "\n";
    }
  }

  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "EXPORT_CSV",
    entity: target,
    details: `Export Excel/CSV (${target})`,
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bcs-${target}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
