import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "expenses:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const expenses = await prisma.expense.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ expenses });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "expenses:create")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const body = await req.json();
  const title = String(body.title || "").trim();
  const amount = Math.max(100, Math.round(Number(body.amount || 0)));
  if (!title || amount <= 0) {
    return NextResponse.json({ error: "Libellé et montant requis." }, { status: 400 });
  }
  const expense = await prisma.expense.create({
    data: {
      title,
      category: String(body.category || "VIVRES"),
      amount,
      beneficiary: body.beneficiary ? String(body.beneficiary).trim() : null,
      receiptRef: body.receiptRef ? String(body.receiptRef).trim() : null,
      notes: body.notes ? String(body.notes).trim() : null,
      recordedBy: session.email,
      status: amount <= 10000 && hasPermission(session.role, "expenses:approve") ? "APPROVED" : "PENDING",
      approvedBy: amount <= 10000 && hasPermission(session.role, "expenses:approve") ? session.email : null,
    },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "CREATE_EXPENSE",
    entity: "Expense",
    entityId: expense.id,
    details: `${expense.title} — ${expense.amount} FCFA`,
  });
  return NextResponse.json({ expense }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "expenses:approve")) {
    return NextResponse.json({ error: "Double signature requise (Président / Vice-Président / CTO)." }, { status: 403 });
  }
  const { id, status } = await req.json();
  if (!id || !["APPROVED", "REJECTED", "PENDING"].includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }
  const updated = await prisma.expense.update({
    where: { id },
    data: { status, approvedBy: session.email },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: `EXPENSE_${status}`,
    entity: "Expense",
    entityId: id,
    details: `${updated.title} (${updated.amount} FCFA)`,
  });
  return NextResponse.json({ expense: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "expenses:approve")) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });
  await prisma.expense.delete({ where: { id } });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "DELETE_EXPENSE",
    entity: "Expense",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
