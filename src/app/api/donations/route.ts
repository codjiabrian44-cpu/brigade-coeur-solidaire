import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processDonationPayment, PaymentMethod } from "@/lib/payments";
import { verifyAntiSpam } from "@/lib/spam";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { sendEmail, getPublicBaseUrl } from "@/lib/mailer";

export async function GET(req: NextRequest) {
  const wallOnly = req.nextUrl.searchParams.get("wall") === "true";

  if (wallOnly) {
    const donors = await prisma.donation.findMany({
      where: { showOnDonorWall: true },
      orderBy: { createdAt: "desc" },
      take: 24,
      select: {
        id: true,
        donorName: true,
        type: true,
        amount: true,
        currency: true,
        inKindCategory: true,
        message: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ donors });
  }

  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "donations:read")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  const donations = await prisma.donation.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ donations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) {
      return NextResponse.json({ error: spam.error }, { status: 400 });
    }

    const donorName = String(body.donorName || "").trim();
    const donorEmail = body.donorEmail ? String(body.donorEmail).trim() : null;
    const donorPhone = body.donorPhone ? String(body.donorPhone).trim() : null;
    const donorLocation = body.donorLocation ? String(body.donorLocation).trim() : null;
    const type = body.type === "IN_KIND" ? "IN_KIND" : "CASH";
    const frequency = body.frequency === "MONTHLY" ? "MONTHLY" : "ONE_TIME";
    const amount = type === "CASH" ? Math.max(0, Math.round(Number(body.amount || 0))) : 0;
    const paymentMethod: PaymentMethod =
      type === "IN_KIND"
        ? "IN_KIND"
        : body.paymentMethod === "CELTIIS"
          ? "CELTIIS"
          : "MTN_MOMO";

    if (!donorName) {
      return NextResponse.json({ error: "Votre nom complet est requis." }, { status: 400 });
    }

    if (type === "CASH" && amount < 500) {
      return NextResponse.json(
        { error: "Le montant minimum pour un don Mobile Money est de 500 FCFA." },
        { status: 400 }
      );
    }

    if (type === "IN_KIND" && (!donorPhone || !donorLocation)) {
      return NextResponse.json(
        {
          error:
            "Pour un don en nature, votre numéro de téléphone et votre localisation exacte sont obligatoires afin d'organiser la récupération.",
        },
        { status: 400 }
      );
    }

    const payment = await processDonationPayment({
      amount,
      currency: "XOF",
      method: paymentMethod,
      donorName,
      donorEmail: donorEmail || undefined,
      donorPhone: donorPhone || undefined,
      providerRef: body.providerRef ? String(body.providerRef) : undefined,
    });

    const count = await prisma.donation.count();
    const receiptNumber = `BCS-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const donation = await prisma.donation.create({
      data: {
        receiptNumber,
        donorName,
        donorEmail,
        donorPhone,
        donorLocation,
        type,
        frequency,
        amount,
        currency: "XOF",
        paymentMethod,
        providerRef: payment.providerRef,
        status: payment.status,
        inKindCategory: body.inKindCategory ? String(body.inKindCategory) : null,
        inKindDetails: body.inKindDetails ? String(body.inKindDetails) : null,
        dropOffPoint: donorLocation,
        showOnDonorWall: Boolean(body.showOnDonorWall),
        message: body.message ? String(body.message).slice(0, 300) : null,
      },
    });

    const receiptUrl = `/api/donations/${donation.id}/receipt`;
    const baseUrl = getPublicBaseUrl();

    // Non-blocking optional email notifications (only active when RESEND_API_KEY is configured)
    if (donorEmail) {
      void sendEmail({
        to: donorEmail,
        subject: `Reçu officiel ${receiptNumber} — Brigade Cœur Solidaire`,
        html: `<p>Bonjour ${donorName},</p><p>Merci infiniment pour votre don (${type === "CASH" ? `${amount.toLocaleString("fr-FR")} FCFA via ${paymentMethod}` : `Don en nature — ${donation.inKindCategory || "Biens"}`}).</p><p>Référence : <strong>${receiptNumber}</strong></p><p><a href="${baseUrl}${receiptUrl}">Télécharger votre attestation PDF officielle</a></p><p>— Brigade Cœur Solidaire</p>`,
      });
    }
    if (type === "IN_KIND") {
      const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
      const adminEmail = settings?.officialEmail || "abdulshaf76@gmail.com";
      void sendEmail({
        to: adminEmail,
        subject: `[Don en nature à collecter] ${receiptNumber} — ${donorName}`,
        html: `<p>Nouveau don en nature déclaré :</p><ul><li><strong>Donateur :</strong> ${donorName}</li><li><strong>Téléphone :</strong> ${donorPhone || "—"}</li><li><strong>Localisation :</strong> ${donorLocation || "—"}</li><li><strong>Catégorie :</strong> ${donation.inKindCategory || "—"}</li><li><strong>Détails :</strong> ${donation.inKindDetails || "—"}</li></ul>`,
      });
    }

    return NextResponse.json(
      {
        donation,
        payment,
        receiptUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Donation error:", err);
    return NextResponse.json({ error: "Erreur lors de l'enregistrement du don." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "donations:write")) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }
  const { id, status } = await req.json();
  if (!id || !["PENDING", "COMPLETED", "COLLECTED", "DISTRIBUTED"].includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }
  const updated = await prisma.donation.update({ where: { id }, data: { status } });
  return NextResponse.json({ donation: updated });
}
