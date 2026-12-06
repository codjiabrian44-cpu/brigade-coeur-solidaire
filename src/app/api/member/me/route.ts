import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/member-auth";

export async function GET() {
  const session = await getCurrentMember();
  if (!session) {
    return NextResponse.json({ member: null }, { status: 401 });
  }

  const member = await prisma.member.findUnique({
    where: { id: session.memberId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      memberType: true,
      pole: true,
      missionsCount: true,
      createdAt: true,
    },
  });

  if (!member) {
    return NextResponse.json({ member: null }, { status: 401 });
  }

  const [donations, sponsorships, eventRegs, volunteerRecord, contributions] = await Promise.all([
    prisma.donation.findMany({
      where: { donorEmail: member.email },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sponsorship.findMany({
      where: { sponsorEmail: member.email },
      orderBy: { createdAt: "desc" },
    }),
    prisma.eventRegistration.findMany({
      where: { email: member.email },
      include: { event: { select: { titleFr: true, date: true, location: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.volunteer.findFirst({
      where: { email: member.email },
      orderBy: { createdAt: "desc" },
    }),
    prisma.weeklyContribution.findMany({
      where: { memberId: member.id },
      orderBy: { paidAt: "desc" },
    }),
  ]);

  const paidContributions = contributions.filter((c) => c.status === "PAID");
  const totalWeeklyPaid = paidContributions.reduce((sum, c) => sum + c.amount, 0);

  // Dynamic authentic recognition badges
  const badges = [
    {
      id: "pionnier",
      titleFr: "Membre Pionnier",
      titleEn: "Pioneer Member",
      descFr: "Membre inscrit sur la plateforme officielle Brigade Cœur Solidaire.",
      descEn: "Registered member on the official Brigade Cœur Solidaire platform.",
      unlocked: true,
    },
    {
      id: "coeur-solidaire",
      titleFr: "Cœur Solidaire",
      titleEn: "Solidary Heart",
      descFr: "A effectué au moins un don financier ou en nature.",
      descEn: "Completed at least one financial or in-kind donation.",
      unlocked: donations.length > 0,
    },
    {
      id: "parrain",
      titleFr: "Parrain / Marraine Engagé(e)",
      titleEn: "Committed Sponsor",
      descFr: "Soutient un programme de parrainage mensuel.",
      descEn: "Supports a monthly sponsorship program.",
      unlocked: sponsorships.length > 0,
    },
    {
      id: "terrain",
      titleFr: "Force Terrain",
      titleEn: "Field Force",
      descFr: "Candidature bénévole validée ou participation à un événement.",
      descEn: "Approved volunteer or registered for an official event.",
      unlocked:
        volunteerRecord?.status === "APPROVED" ||
        volunteerRecord?.status === "ACTIVE" ||
        eventRegs.length > 0,
    },
  ];

  return NextResponse.json({
    member,
    donations,
    sponsorships,
    eventRegistrations: eventRegs,
    volunteerStatus: volunteerRecord?.status || null,
    contributions,
    totalWeeklyPaid,
    weeksPaidCount: paidContributions.length,
    badges,
  });
}
