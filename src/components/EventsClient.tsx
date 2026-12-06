"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Users, CheckCircle2, Clock } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ShareButtons } from "@/components/ShareButtons";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

interface EventItem {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  programFr: string;
  programEn: string;
  date: string;
  location: string;
  registrationRequired: boolean;
  capacity: number;
  registrationsCount: number;
  isPast: boolean;
  recapFr: string | null;
  recapEn: string | null;
  coverImage: string;
}

export function EventsClient({ events }: { events: EventItem[] }) {
  const { locale, t } = useI18n();
  const [openEventId, setOpenEventId] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", notes: "" });
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const upcoming = events.filter((e) => !e.isPast);
  const past = events.filter((e) => e.isPast);

  const register = async (eventId: string, e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, ...form }),
      });
      if (res.ok) {
        setRegisteredIds((prev) => [...prev, eventId]);
        setOpenEventId(null);
        setForm({ fullName: "", email: "", phone: "", notes: "" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("AGENDA SOLIDAIRE", "SOLIDARITY CALENDAR")} />
      <h1 className="mt-5 font-display text-4xl font-semibold sm:text-5xl">
        {t("Événements à venir & Archives", "Upcoming Events & Archive")}
      </h1>

      {upcoming.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed hairline bg-white p-10 text-center dark:bg-[#141417]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#E11D48]">
            {t("AUCUN ÉVÉNEMENT ANNONCÉ POUR LE MOMENT", "NO UPCOMING EVENTS SCHEDULED YET")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs text-neutral-600 dark:text-neutral-400">
            {t(
              "La prochaine action de la Brigade Cœur Solidaire est en préparation. Inscrivez-vous à la newsletter en bas de page pour être prévenu(e) en priorité.",
              "Brigade Cœur Solidaire's next mission is in preparation. Subscribe to our newsletter below to be notified first."
            )}
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {upcoming.map((ev, idx) => {
          const isRegistered = registeredIds.includes(ev.id);
          return (
            <Reveal key={ev.id} delay={idx * 0.08}>
              <div className="flex h-full flex-col justify-between rounded-3xl border hairline bg-white p-7 dark:bg-[#121214]">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 text-[#E11D48]">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                        dateStyle: "long",
                      }).format(new Date(ev.date))}
                    </span>
                    <span className="inline-flex items-center gap-1 text-neutral-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {ev.location}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-semibold leading-snug">
                    {t(ev.titleFr, ev.titleEn)}
                  </h2>
                  <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {t(ev.descriptionFr, ev.descriptionEn)}
                  </p>

                  <div className="rounded-2xl border hairline bg-[#F7F7F8] p-4 text-xs dark:bg-[#0B0B0C]">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                      <Clock className="h-3.5 w-3.5" /> {t("Programme", "Schedule")}
                    </p>
                    <p className="mt-1.5 leading-relaxed text-neutral-700 dark:text-neutral-300">
                      {t(ev.programFr, ev.programEn)}
                    </p>
                  </div>

                  <ShareButtons title={t(ev.titleFr, ev.titleEn)} path="/evenements" />
                </div>

                <div className="mt-6 border-t hairline pt-4">
                  {isRegistered ? (
                    <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {t("Inscription confirmée !", "Registration confirmed!")}
                    </p>
                  ) : openEventId === ev.id ? (
                    <form onSubmit={(e) => register(ev.id, e)} className="space-y-2.5">
                      <input
                        required
                        placeholder={t("Nom complet *", "Full name *")}
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          required
                          type="email"
                          placeholder="Email *"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
                        />
                        <input
                          required
                          placeholder={t("Téléphone *", "Phone *")}
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 rounded-full bg-[#E11D48] py-2 text-xs font-semibold text-white"
                        >
                          {submitting ? "..." : t("Confirmer", "Confirm")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenEventId(null)}
                          className="rounded-full border hairline px-4 py-2 text-xs"
                        >
                          {t("Annuler", "Cancel")}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
                        <Users className="h-3.5 w-3.5" />
                        {ev.registrationsCount} / {ev.capacity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenEventId(ev.id)}
                        className="rounded-full bg-[#111111] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#111111]"
                      >
                        {t("S'inscrire", "Register")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
        </div>
      )}

      {past.length > 0 && (
        <section className="mt-20 border-t hairline pt-12">
          <SectionIndex index="02" label={t("ARCHIVES", "ARCHIVE")} />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {past.map((ev) => (
              <div key={ev.id} className="rounded-2xl border hairline bg-white p-6 dark:bg-[#121214]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  {t("TERMINÉ", "COMPLETED")} ·{" "}
                  {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                    dateStyle: "medium",
                  }).format(new Date(ev.date))}
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold">
                  {t(ev.titleFr, ev.titleEn)}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {t(ev.recapFr || ev.descriptionFr, ev.recapEn || ev.descriptionEn)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
