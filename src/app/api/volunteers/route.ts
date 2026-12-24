import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAntiSpam } from "@/lib/spam";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/audit";
import { sendEmail } from "@/lib/mailer";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "volunteers:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const volunteers = await prisma.volunteer.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ volunteers });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) {
      return NextResponse.json({ error: spam.error }, { status: 400 });
    }

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "Abomey-Calavi / Cotonou").trim();
    const pole = String(body.pole || "TERRAIN").trim();
    const skills = String(body.skills || "").trim();
    const availability = String(body.availability || "").trim();
    const motivation = String(body.motivation || "").trim();

    if (!fullName || !email || !phone || !motivation) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 }
      );
    }

    const volunteer = await prisma.volunteer.create({
      data: {
        fullName,
        email,
        phone,
        city,
        pole,
        skills,
        availability,
        motivation,
        status: "PENDING",
      },
    });

    const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
    void sendEmail({
      to: settings?.officialEmail || "abdulshaf76@gmail.com",
      subject: `[Nouvelle candidature bénévole] ${fullName} — Pôle ${pole}`,
      html: `<p>Nouvelle candidature reçue :</p><ul><li><strong>Nom :</strong> ${fullName}</li><li><strong>Email :</strong> ${email}</li><li><strong>Téléphone :</strong> ${phone}</li><li><strong>Pôle :</strong> ${pole}</li><li><strong>Motivation :</strong> ${motivation}</li></ul>`,
    });

    return NextResponse.json({ volunteer }, { status: 201 });
  } catch (err) {
    console.error("Volunteer POST error:", err);
    return NextResponse.json({ error: "Erreur lors de l'inscription." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "volunteers:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  const { id, status } = await req.json();
  if (!id || !["PENDING", "APPROVED", "ACTIVE", "ARCHIVED"].includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  const updated = await prisma.volunteer.update({
    where: { id },
    data: { status },
  });

  await recordAuditLog({
    userId: session.userId,
    userEmail: session.email,
    action: "UPDATE_VOLUNTEER_STATUS",
    entity: "Volunteer",
    entityId: id,
    details: `${updated.fullName} -> ${status}`,
  });

  return NextResponse.json({ volunteer: updated });
}
