import React from "react";
import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, actions, articles, donations, volunteersCount] = await Promise.all([
    prisma.siteSettings.upsert({
      where: { id: "main" },
      update: {},
      create: { id: "main", childrenSupported: 25, actionsCompleted: 1, activeVolunteers: 4, officialDocsCount: 5 },
    }),
    prisma.action.findMany({ where: { published: true }, orderBy: { date: "desc" } }),
    prisma.article.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.donation.findMany({
      where: { status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.volunteer.count(),
  ]);

  const featuredAction = actions.find((a) => a.featured) || actions[0] || null;
  const totalActions = Math.max(settings.actionsCompleted, actions.length);
  const totalBeneficiaries = settings.childrenSupported;
  const totalVolunteers = Math.max(settings.activeVolunteers, 4 + volunteersCount);

  const donorWall = donations
    .filter((d) => d.showOnDonorWall)
    .slice(0, 6)
    .map((d) => ({
      id: d.id,
      donorName: d.donorName,
      amount: d.amount,
      type: d.type,
      inKindCategory: d.inKindCategory,
      message: d.message,
    }));

  return (
    <HomeClient
      stats={{
        actions: totalActions,
        beneficiaries: totalBeneficiaries,
        volunteers: totalVolunteers,
        documentsCount: settings.officialDocsCount,
      }}
      featuredAction={
        featuredAction
          ? {
              slug: featuredAction.slug,
              titleFr: featuredAction.titleFr,
              titleEn: featuredAction.titleEn,
              summaryFr: featuredAction.summaryFr,
              summaryEn: featuredAction.summaryEn,
              goodsDistributedFr: featuredAction.goodsDistributedFr,
              goodsDistributedEn: featuredAction.goodsDistributedEn,
              location: featuredAction.location,
              date: featuredAction.date.toISOString(),
              beneficiariesCount: featuredAction.beneficiariesCount,
            }
          : null
      }
      articles={articles.map((a) => ({
        slug: a.slug,
        titleFr: a.titleFr,
        titleEn: a.titleEn,
        excerptFr: a.excerptFr,
        excerptEn: a.excerptEn,
        category: a.category,
        publishedAt: a.publishedAt.toISOString(),
      }))}
      donorWall={donorWall}
    />
  );
}
