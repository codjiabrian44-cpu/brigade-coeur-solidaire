import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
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
      mtnNumber: "",
      moovNumber: "",
      celtiisNumber: "",
    },
  });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (
    !session ||
    !["PRESIDENT", "INNOVATION", "ADMINISTRATION", "TREASURER", "FINANCE"].includes(session.role)
  ) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const canEditNumbers = ["PRESIDENT", "INNOVATION", "TREASURER", "FINANCE"].includes(session.role);
    const canEditStats = ["PRESIDENT", "INNOVATION", "ADMINISTRATION"].includes(session.role);

    const data: Record<string, unknown> = {};
    if (canEditStats) {
      if (body.childrenSupported !== undefined) data.childrenSupported = Math.max(0, Number(body.childrenSupported));
      if (body.actionsCompleted !== undefined) data.actionsCompleted = Math.max(0, Number(body.actionsCompleted));
      if (body.activeVolunteers !== undefined) data.activeVolunteers = Math.max(0, Number(body.activeVolunteers));
      if (body.officialDocsCount !== undefined) data.officialDocsCount = Math.max(0, Number(body.officialDocsCount));
    }
    if (canEditNumbers) {
      if (body.mtnNumber !== undefined) data.mtnNumber = String(body.mtnNumber).trim();
      if (body.moovNumber !== undefined) data.moovNumber = String(body.moovNumber).trim();
      if (body.celtiisNumber !== undefined) data.celtiisNumber = String(body.celtiisNumber).trim();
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
        mtnNumber: String(body.mtnNumber ?? ""),
        moovNumber: String(body.moovNumber ?? ""),
        celtiisNumber: String(body.celtiisNumber ?? ""),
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
