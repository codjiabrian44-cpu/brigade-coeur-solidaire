import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

function ascii(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/[^\x20-\x7E]/g, " ");
}

export async function generateVolunteerCertificatePdf(data: {
  fullName: string;
  email: string;
  memberType: string;
  pole?: string | null;
  joinedAt: Date;
  donationsCount: number;
  eventsCount: number;
}): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([841.89, 595.28]); // A4 Landscape
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.055, 0.055, 0.063);
  const crimson = rgb(0.882, 0.114, 0.282); // #E11D48
  const muted = rgb(0.42, 0.42, 0.45);
  const ivory = rgb(0.98, 0.976, 0.965);

  // Ivory background + architectural double border
  page.drawRectangle({ x: 0, y: 0, width: 841.89, height: 595.28, color: ivory });
  page.drawRectangle({
    x: 28,
    y: 28,
    width: 785.89,
    height: 539.28,
    borderColor: ink,
    borderWidth: 1.2,
  });
  page.drawRectangle({ x: 28, y: 561, width: 785.89, height: 6, color: crimson });

  // Header
  page.drawText("BRIGADE COEUR SOLIDAIRE", {
    x: 64,
    y: 510,
    size: 13,
    font: fontBold,
    color: crimson,
  });
  page.drawText("ASSOCIATION HUMANITAIRE — REPUBLIQUE DU BENIN", {
    x: 64,
    y: 492,
    size: 9,
    font: fontReg,
    color: muted,
  });

  // Main Title
  page.drawText("CERTIFICAT D'ENGAGEMENT SOLIDAIRE", {
    x: 64,
    y: 420,
    size: 30,
    font: fontBold,
    color: ink,
  });
  page.drawLine({
    start: { x: 64, y: 404 },
    end: { x: 220, y: 404 },
    thickness: 2.5,
    color: crimson,
  });

  // Recipient
  page.drawText("Decerne officiellement a :", {
    x: 64,
    y: 362,
    size: 12,
    font: fontReg,
    color: muted,
  });
  page.drawText(ascii(data.fullName).toUpperCase(), {
    x: 64,
    y: 325,
    size: 26,
    font: fontBold,
    color: ink,
  });

  const roleText =
    data.memberType === "DONOR"
      ? "Membre Donateur Solidaire"
      : data.pole
        ? `Benevole Engage — Pole ${ascii(data.pole)}`
        : "Membre Benevole de la Brigade Coeur Solidaire";

  page.drawText(roleText, {
    x: 64,
    y: 298,
    size: 12,
    font: fontBold,
    color: crimson,
  });

  const bodyLines = [
    "En reconnaissance de son engagement citoyen, de son esprit d'entraide et de sa contribution",
    "aux missions humanitaires et solidaires de la Brigade Coeur Solidaire en faveur des enfants",
    "et des structures partenaires au Benin.",
  ];
  let y = 250;
  for (const line of bodyLines) {
    page.drawText(line, { x: 64, y, size: 11.5, font: fontReg, color: ink });
    y -= 20;
  }

  // Stats & Issue Date
  const dateStr = ascii(
    new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date())
  );
  const joinStr = ascii(
    new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(data.joinedAt)
  );
  page.drawText(
    `Membre depuis le ${joinStr}  |  Contributions enregistrees : ${data.donationsCount}  |  Evenements : ${data.eventsCount}`,
    { x: 64, y: 165, size: 9.5, font: fontReg, color: muted }
  );

  // Signatures
  page.drawText(`Fait au Benin, le ${dateStr}`, {
    x: 64,
    y: 96,
    size: 10,
    font: fontReg,
    color: muted,
  });
  page.drawText("AFFO Abdul-Shafik", { x: 560, y: 108, size: 13, font: fontBold, color: ink });
  page.drawText("President & Initiateur — Brigade Coeur Solidaire", {
    x: 560,
    y: 90,
    size: 9.5,
    font: fontReg,
    color: muted,
  });

  return pdf.save();
}
