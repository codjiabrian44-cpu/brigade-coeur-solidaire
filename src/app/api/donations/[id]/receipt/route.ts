import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateDonationReceiptPdf } from "@/lib/receipt-pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const donation = await prisma.donation.findUnique({ where: { id } });
    if (!donation) {
      return NextResponse.json({ error: "Reçu introuvable." }, { status: 404 });
    }

    const pdfBytes = await generateDonationReceiptPdf(donation);
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="recu-${donation.receiptNumber}.pdf"`,
      },
    });
  } catch (err) {
    console.error("Receipt PDF error:", err);
    return NextResponse.json({ error: "Impossible de générer le reçu PDF." }, { status: 500 });
  }
}
