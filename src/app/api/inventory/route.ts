import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "inventory:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const items = await prisma.inventoryItem.findMany({ orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "inventory:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "Nom de l'article requis." }, { status: 400 });

  const item = await prisma.inventoryItem.create({
    data: {
      name,
      category: String(body.category || "VIVRES"),
      quantity: Math.max(0, Number(body.quantity || 0)),
      unit: String(body.unit || "unités"),
      location: String(body.location || "Stock Abomey-Calavi / Womey"),
      updatedBy: session.email,
    },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "ADD_INVENTORY",
    entity: "InventoryItem",
    entityId: item.id,
    details: `${item.name} (${item.quantity} ${item.unit})`,
  });
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "inventory:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, quantity } = await req.json();
  const item = await prisma.inventoryItem.update({
    where: { id },
    data: { quantity: Math.max(0, Number(quantity)), updatedBy: session.email },
  });
  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_INVENTORY",
    entity: "InventoryItem",
    entityId: id,
    details: `${item.name} -> ${item.quantity} ${item.unit}`,
  });
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "inventory:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });
  await prisma.inventoryItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
