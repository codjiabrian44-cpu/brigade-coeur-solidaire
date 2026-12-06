import React from "react";
import { prisma } from "@/lib/prisma";
import { EventsClient } from "@/components/EventsClient";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
    include: { _count: { select: { registrations: true } } },
  });

  return (
    <EventsClient
      events={events.map((e) => ({
        id: e.id,
        slug: e.slug,
        titleFr: e.titleFr,
        titleEn: e.titleEn,
        descriptionFr: e.descriptionFr,
        descriptionEn: e.descriptionEn,
        programFr: e.programFr,
        programEn: e.programEn,
        date: e.date.toISOString(),
        location: e.location,
        registrationRequired: e.registrationRequired,
        capacity: e.capacity,
        registrationsCount: e._count.registrations,
        isPast: e.isPast,
        recapFr: e.recapFr,
        recapEn: e.recapEn,
        coverImage: e.coverImage,
      }))}
    />
  );
}
