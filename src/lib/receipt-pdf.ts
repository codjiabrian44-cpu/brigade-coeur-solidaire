import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface ReceiptData {
  receiptNumber: string;
  donorName: string;
  donorEmail?: string | null;
  donorPhone?: string | null;
  donorLocation?: string | null;
  type: string;
  frequency: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  inKindCategory?: string | null;
  inKindDetails?: string | null;
  createdAt: Date;
}

function sanitizeAscii(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/[^\x20-\x7E]/g, " ");
}

export async function generateDonationReceiptPdf(data: ReceiptData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const forest = rgb(0.106, 0.302, 0.243); // #1B4D3E
  const coral = rgb(0.851, 0.325, 0.22); // #D95338
  const dark = rgb(0.12, 0.14, 0.16);
  const muted = rgb(0.42, 0.45, 0.48);

  // Header band
  page.drawRectangle({ x: 0, y: 740, width: 595.28, height: 102, color: forest });
  page.drawRectangle({ x: 0, y: 734, width: 595.28, height: 6, color: coral });

  page.drawText("BRIGADE COEUR SOLIDAIRE", {
    x: 48,
    y: 792,
    size: 20,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("Association Humanitaire & Solidaire — Abomey-Calavi / Cotonou, Benin", {
    x: 48,
    y: 768,
    size: 10,
    font: fontRegular,
    color: rgb(0.88, 0.94, 0.91),
  });

  // Title
  page.drawText("RECU / ATTESTATION DE DON", {
    x: 48,
    y: 685,
    size: 18,
    font: fontBold,
    color: forest,
  });
  page.drawText(`Reference officielle : ${sanitizeAscii(data.receiptNumber)}`, {
    x: 48,
    y: 662,
    size: 11,
    font: fontBold,
    color: coral,
  });

  const dateStr = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
  }).format(data.createdAt);
  page.drawText(`Date d'emission : ${sanitizeAscii(dateStr)}`, {
    x: 48,
    y: 644,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  // Box with donor details
  page.drawRectangle({
    x: 48,
    y: 455,
    width: 499,
    height: 165,
    borderColor: rgb(0.85, 0.87, 0.86),
    borderWidth: 1,
    color: rgb(0.985, 0.976, 0.96),
  });

  const rows: [string, string][] = [
    ["Donateur / Bienfaiteur :", sanitizeAscii(data.donorName)],
    ["Email :", sanitizeAscii(data.donorEmail || "Non renseigne")],
    ["Telephone :", sanitizeAscii(data.donorPhone || "Non renseigne")],
    [
      "Nature du don :",
      data.type === "CASH"
        ? `Don financier (${data.frequency === "MONTHLY" ? "Mensuel" : "Ponctuel"})`
        : `Don en nature (${sanitizeAscii(data.inKindCategory || "Biens solidaires")})`,
    ],
    [
      "Montant / Details :",
      data.type === "CASH"
        ? `${data.amount.toLocaleString("fr-FR").replace(/\s/g, " ")} ${data.currency}`
        : sanitizeAscii(data.inKindDetails || "Enregistre au point de collecte"),
    ],
    ["Moyen de paiement :", sanitizeAscii(data.paymentMethod.replace("_", " "))],
  ];

  let y = 595;
  for (const [label, value] of rows) {
    page.drawText(label, { x: 64, y, size: 10, font: fontBold, color: muted });
    page.drawText(value.slice(0, 62), { x: 215, y, size: 10.5, font: fontRegular, color: dark });
    y -= 24;
  }

  // Gratitude paragraph
  const thanks = [
    "La Brigade Coeur Solidaire certifie avoir recu votre genereuse contribution et vous",
    "remercie chaleureusement pour votre confiance. Conformement a notre charte de",
    "transparence, 100% des dons collectes sont dedies aux actions sur le terrain en faveur",
    "des enfants et des structures partenaires (dont l'Orphelinat La Cite des Anges).",
  ];
  let ty = 408;
  for (const line of thanks) {
    page.drawText(line, { x: 48, y: ty, size: 10.5, font: fontRegular, color: dark });
    ty -= 18;
  }

  // Signature block
  page.drawText("Pour le Bureau Dirigeant,", { x: 340, y: 290, size: 10, font: fontRegular, color: muted });
  page.drawText("AFFO Abdul-Shafik", { x: 340, y: 270, size: 12, font: fontBold, color: forest });
  page.drawText("President & Initiateur — Brigade Coeur Solidaire", {
    x: 340,
    y: 254,
    size: 9.5,
    font: fontRegular,
    color: dark,
  });

  // Footer
  page.drawLine({
    start: { x: 48, y: 80 },
    end: { x: 547, y: 80 },
    thickness: 0.75,
    color: rgb(0.82, 0.85, 0.84),
  });
  page.drawText(
    "Brigade Coeur Solidaire • contact@brigadecoeursolidaire.org • Transparence & Solidarite",
    { x: 48, y: 58, size: 9, font: fontRegular, color: muted }
  );

  return pdfDoc.save();
}
