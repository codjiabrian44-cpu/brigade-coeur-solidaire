import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/member-auth";
import { generateVolunteerCertificatePdf } from "@/lib/certificate-pdf";

export async function GET() {
  const session = await getCurrentMember();
  if (!session) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member) {
    return NextResponse.json({ error: "Membre introuvable." }, { status: 404 });
  }

  const [donationsCount, eventsCount] = await Promise.all([
    prisma.donation.count({ where: { donorEmail: member.email } }),
    prisma.eventRegistration.count({ where: { email: member.email } }),
  ]);

  const pdfBytes = await generateVolunteerCertificatePdf({
    fullName: member.fullName,
    email: member.email,
    memberType: member.memberType,
    pole: member.pole,
    joinedAt: member.createdAt,
    donationsCount,
    eventsCount,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="certificat-engagement-bcs.pdf"`,
    },
  });
}
