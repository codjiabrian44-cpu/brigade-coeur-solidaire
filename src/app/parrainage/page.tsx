"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, CheckCircle2, ShieldCheck, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SPONSORSHIP_PROGRAMS } from "@/lib/site-data";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

export default function ParrainagePage() {
  const { t } = useI18n();
  const [selectedProgram, setSelectedProgram] = useState(SPONSORSHIP_PROGRAMS[0].id);
  const [monthlyAmount, setMonthlyAmount] = useState(5000);
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorEmail, setSponsorEmail] = useState("");
  const [sponsorPhone, setSponsorPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  const selectProgram = (id: string, suggested: number) => {
    setSelectedProgram(id);
    setMonthlyAmount(suggested);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/sponsorships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program: selectedProgram,
          monthlyAmount,
          sponsorName,
          sponsorEmail,
          sponsorPhone,
          notes,
          captchaAnswer,
          captchaExpected: 8,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'enregistrement.");
      } else {
        setCreatedRef(data.sponsorship.reference);
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("ENGAGEMENT DURABLE", "SUSTAINED SUPPORT")} />
      <div className="mt-5 max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          {t("Parrainer un programme solidaire.", "Sponsor a solidarity program.")}
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {t(
            "Dans le respect de la dignité et de la protection des enfants, notre parrainage finance collectivement un programme concret (éducation, nutrition ou hygiène) au bénéfice des structures partenaires comme l'Orphelinat La Cité des Anges.",
            "Respecting child dignity and protection, our sponsorship collectively funds a concrete program (education, nutrition, or hygiene) for partner structures like Orphelinat La Cité des Anges."
          )}
        </p>
      </div>

      {/* Program Cards */}
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {SPONSORSHIP_PROGRAMS.map((prog, idx) => {
          const active = selectedProgram === prog.id;
          return (
            <Reveal key={prog.id} delay={idx * 0.06}>
              <button
                type="button"
                onClick={() => selectProgram(prog.id, prog.suggestedMonthly)}
                className={`flex h-full w-full flex-col justify-between rounded-2xl border p-6 text-left transition ${
                  active
                    ? "border-[#E11D48] bg-[#FFF1F2]/70 dark:bg-[#E11D48]/10"
                    : "hairline bg-white hover:border-neutral-900/30 dark:bg-[#141417]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
                    <span className="text-[#E11D48]">0{idx + 1} · {prog.id}</span>
                    <span className="text-neutral-400">
                      {prog.suggestedMonthly.toLocaleString("fr-FR")} F / mois
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-semibold">
                    {t(prog.titleFr, prog.titleEn)}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {t(prog.descFr, prog.descEn)}
                  </p>
                </div>
                <span className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E11D48]">
                  {active ? t("✓ Programme sélectionné", "✓ Selected program") : t("Choisir ce programme →", "Select program →")}
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>

      {/* Form */}
      <div className="mt-12 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {createdRef ? (
            <div className="rounded-3xl border hairline bg-white p-8 text-center dark:bg-[#141417]">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#E11D48]" />
              <h2 className="mt-4 font-display text-2xl font-semibold">
                {t("Engagement de parrainage enregistré !", "Sponsorship pledge registered!")}
              </h2>
              <p className="mt-2 font-mono text-xs font-semibold text-[#E11D48]">
                {t("Référence :", "Reference:")} {createdRef}
              </p>
              <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {t(
                  "Merci pour votre engagement mensuel. Les numéros officiels de dépôt Mobile Money vous seront communiqués dès leur publication. Vous pouvez suivre ce parrainage depuis votre Espace Membre.",
                  "Thank you for your monthly commitment. Official Mobile Money deposit numbers will be shared once published. Track your sponsorship anytime in your Member Space."
                )}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/espace-membre"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
                >
                  {t("Ouvrir mon Espace Membre", "Open Member Space")}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#E11D48]">
                02 · {t("FORMULAIRE DE PARRAINAGE", "SPONSORSHIP FORM")}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    value={sponsorName}
                    onChange={(e) => setSponsorName(e.target.value)}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">Email *</label>
                  <input
                    required
                    type="email"
                    value={sponsorEmail}
                    onChange={(e) => setSponsorEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    {t("Téléphone / WhatsApp", "Phone / WhatsApp")}
                  </label>
                  <input
                    value={sponsorPhone}
                    onChange={(e) => setSponsorPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    {t("Contribution mensuelle (FCFA)", "Monthly pledge (XOF)")}
                  </label>
                  <input
                    required
                    type="number"
                    min={2000}
                    step={1000}
                    value={monthlyAmount}
                    onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-semibold focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {t("Note ou préférence (optionnel)", "Notes (optional)")}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {t("Anti-spam : 5 + 3 = ? *", "Anti-spam: 5 + 3 = ? *")}
                </label>
                <input
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="8"
                  className="mt-1 w-28 rounded-xl border hairline bg-transparent px-3 py-2 text-sm"
                />
              </div>
              <input type="text" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} />

              {error && <p className="text-xs font-medium text-[#E11D48]">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
              >
                <Heart className="h-3.5 w-3.5 fill-white/30" />
                {loading
                  ? "..."
                  : t(
                      `Confirmer mon parrainage (${monthlyAmount.toLocaleString("fr-FR")} FCFA / mois)`,
                      `Confirm sponsorship (${monthlyAmount.toLocaleString("fr-FR")} XOF / month)`
                    )}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-3xl bg-[#0E0E10] p-7 text-white">
            <ShieldCheck className="h-6 w-6 text-[#E11D48]" />
            <h3 className="mt-4 font-display text-xl font-semibold">
              {t("Éthique & Protection de l'Enfance", "Child Protection & Ethics")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              {t(
                "Nous ne publions jamais de profils individuels ou de photos exploitant la vulnérabilité d'un enfant. Le parrainage par programme garantit une aide équitable pour l'ensemble des enfants de la structure.",
                "We never publish individual profiles or photos exploiting a child's vulnerability. Program-based sponsorship guarantees equitable support for all children in a structure."
              )}
            </p>
          </div>
          <div className="rounded-3xl border hairline bg-white p-6 text-xs dark:bg-[#141417]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
              {t("BADGE RECONNAISSANCE", "RECOGNITION BADGE")}
            </p>
            <p className="mt-2 leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t(
                "En créant votre Espace Membre avec le même email, vous débloquez automatiquement le badge « Parrain / Marraine Engagé(e) » et suivez l'historique de vos contributions.",
                "Create a Member account with the same email to automatically unlock the Committed Sponsor badge and track your contributions."
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
