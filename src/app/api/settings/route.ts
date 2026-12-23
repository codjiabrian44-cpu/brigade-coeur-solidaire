import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const settings = await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      childrenSupported: 25,
      actionsCompleted: 1,
      activeVolunteers: 4,
      officialDocsCount: 5,
      mtnNumber: "01 90 63 47 71",
      moovNumber: "",
      celtiisNumber: "01 40 14 90 74",
      officialEmail: "abdulshaf76@gmail.com",
    },
  });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }
  const canEditMetrics = hasPermission(session.role, "settings:metrics");
  const canEditNumbers = hasPermission(session.role, "settings:numbers");

  if (!canEditMetrics && !canEditNumbers) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (canEditMetrics) {
      if (body.childrenSupported !== undefined) data.childrenSupported = Math.max(0, Number(body.childrenSupported));
      if (body.actionsCompleted !== undefined) data.actionsCompleted = Math.max(0, Number(body.actionsCompleted));
      if (body.activeVolunteers !== undefined) data.activeVolunteers = Math.max(0, Number(body.activeVolunteers));
      if (body.officialDocsCount !== undefined) data.officialDocsCount = Math.max(0, Number(body.officialDocsCount));
    }
    if (canEditNumbers) {
      if (body.mtnNumber !== undefined) data.mtnNumber = String(body.mtnNumber).trim();
      if (body.celtiisNumber !== undefined) data.celtiisNumber = String(body.celtiisNumber).trim();
      if (body.officialEmail !== undefined) data.officialEmail = String(body.officialEmail).trim();
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "main" },
      update: data,
      create: {
        id: "main",
        childrenSupported: Number(body.childrenSupported ?? 25),
        actionsCompleted: Number(body.actionsCompleted ?? 1),
        activeVolunteers: Number(body.activeVolunteers ?? 4),
        officialDocsCount: Number(body.officialDocsCount ?? 5),
        mtnNumber: String(body.mtnNumber ?? "01 90 63 47 71"),
        moovNumber: "",
        celtiisNumber: String(body.celtiisNumber ?? "01 40 14 90 74"),
        officialEmail: String(body.officialEmail ?? "abdulshaf76@gmail.com"),
      },
    });

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_SITE_SETTINGS",
      entity: "SiteSettings",
      entityId: "main",
      details: JSON.stringify(data),
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Erreur lors de la mise à jour." }, { status: 500 });
  }
}
