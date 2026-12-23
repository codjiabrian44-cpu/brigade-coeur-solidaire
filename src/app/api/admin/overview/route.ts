import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !hasPermission(session.role, "dashboard:read")) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const [
    settings,
    donations,
    volunteers,
    actions,
    articles,
    events,
    comments,
    messages,
    subscribersCount,
    auditLogs,
    users,
    sponsorships,
    members,
    expenses,
    inventory,
    partners,
    notes,
  ] = await Promise.all([
    prisma.siteSettings.upsert({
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
    }),
    hasPermission(session.role, "donations:read")
      ? prisma.donation.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    hasPermission(session.role, "volunteers:read")
      ? prisma.volunteer.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    prisma.action.findMany({ orderBy: { date: "desc" } }),
    prisma.article.findMany({ orderBy: { publishedAt: "desc" } }),
    prisma.event.findMany({
      orderBy: { date: "desc" },
      include: { _count: { select: { registrations: true } } },
    }),
    hasPermission(session.role, "comments:moderate")
      ? prisma.comment.findMany({
          orderBy: { createdAt: "desc" },
          include: { article: { select: { titleFr: true } } },
        })
      : Promise.resolve([]),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.newsletterSubscriber.count(),
    hasPermission(session.role, "audit:read")
      ? prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 80 })
      : Promise.resolve([]),
    hasPermission(session.role, "users:manage")
      ? prisma.user.findMany({
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            title: true,
            phone: true,
            active: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    hasPermission(session.role, "donations:read") || hasPermission(session.role, "partners:read")
      ? prisma.sponsorship.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    hasPermission(session.role, "contributions:read") || hasPermission(session.role, "volunteers:read")
      ? prisma.member.findMany({
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            memberType: true,
            pole: true,
            weeklyCommitment: true,
            createdAt: true,
            contributions: { orderBy: { paidAt: "desc" } },
          },
        })
      : Promise.resolve([]),
    hasPermission(session.role, "expenses:read")
      ? prisma.expense.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    hasPermission(session.role, "inventory:read")
      ? prisma.inventoryItem.findMany({ orderBy: { updatedAt: "desc" } })
      : Promise.resolve([]),
    hasPermission(session.role, "partners:read")
      ? prisma.partnerOrg.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    hasPermission(session.role, "notes:read")
      ? prisma.internalNote.findMany({ orderBy: { createdAt: "desc" }, take: 50 })
      : Promise.resolve([]),
  ]);

  const membersWithContributions = members.map((m) => {
    const paid = m.contributions.filter((c) => c.status === "PAID");
    return {
      id: m.id,
      fullName: m.fullName,
      email: m.email,
      phone: m.phone,
      memberType: m.memberType,
      pole: m.pole,
      weeklyCommitment: m.weeklyCommitment,
      totalPaid: paid.reduce((s, c) => s + c.amount, 0),
      weeksPaid: paid.length,
      pendingContributions: m.contributions.filter((c) => c.status === "PENDING"),
      contributions: m.contributions,
    };
  });

  const totalWeeklyContributions = membersWithContributions.reduce((s, m) => s + m.totalPaid, 0);
  const totalCashDonated = donations
    .filter((d) => d.type === "CASH" && d.status === "COMPLETED")
    .reduce((sum, d) => sum + d.amount, 0);
  const totalApprovedExpenses = expenses
    .filter((e) => e.status === "APPROVED")
    .reduce((sum, e) => sum + e.amount, 0);

  return NextResponse.json({
    session,
    settings,
    stats: {
      totalCashDonated,
      totalWeeklyContributions,
      totalApprovedExpenses,
      netBalance: totalCashDonated + totalWeeklyContributions - totalApprovedExpenses,
      donationsCount: donations.length,
      inKindPendingCount: donations.filter((d) => d.type === "IN_KIND" && d.status === "PENDING").length,
      volunteersCount: volunteers.length,
      membersCount: members.length,
      actionsCount: actions.length,
      articlesCount: articles.length,
      eventsCount: events.length,
      partnersCount: partners.length,
      inventoryCount: inventory.length,
      subscribersCount,
      unreadMessages: messages.filter((m) => !m.read).length,
    },
    donations,
    volunteers,
    actions,
    articles,
    events,
    comments,
    messages,
    auditLogs,
    users,
    sponsorships,
    members: membersWithContributions,
    expenses,
    inventory,
    partners,
    notes,
  });
}
