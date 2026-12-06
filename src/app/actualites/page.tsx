import React from "react";
import { prisma } from "@/lib/prisma";
import { NewsClient } from "@/components/NewsClient";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const articles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: {
      comments: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return (
    <NewsClient
      articles={articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        titleFr: a.titleFr,
        titleEn: a.titleEn,
        excerptFr: a.excerptFr,
        excerptEn: a.excerptEn,
        contentFr: a.contentFr,
        contentEn: a.contentEn,
        category: a.category,
        coverImage: a.coverImage,
        authorName: a.authorName,
        publishedAt: a.publishedAt.toISOString(),
        comments: a.comments.map((c) => ({
          id: c.id,
          authorName: c.authorName,
          content: c.content,
          createdAt: c.createdAt.toISOString(),
        })),
      }))}
    />
  );
}
