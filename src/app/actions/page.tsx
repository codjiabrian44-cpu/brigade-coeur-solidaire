import React from "react";
import { prisma } from "@/lib/prisma";
import { ActionsClient } from "@/components/ActionsClient";

export const dynamic = "force-dynamic";

export default async function ActionsPage() {
  const actions = await prisma.action.findMany({
    where: { published: true },
    orderBy: { date: "desc" },
  });

  return (
    <ActionsClient
      actions={actions.map((a) => ({
        id: a.id,
        slug: a.slug,
        titleFr: a.titleFr,
        titleEn: a.titleEn,
        summaryFr: a.summaryFr,
        summaryEn: a.summaryEn,
        category: a.category,
        date: a.date.toISOString(),
        location: a.location,
        latitude: a.latitude,
        longitude: a.longitude,
        beneficiariesCount: a.beneficiariesCount,
        amountCollected: a.amountCollected,
        goodsDistributedFr: a.goodsDistributedFr,
        goodsDistributedEn: a.goodsDistributedEn,
        coverImage: a.coverImage,
      }))}
    />
  );
}
