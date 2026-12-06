"use client";

import React, { useState } from "react";
import { Users, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { POLES } from "@/lib/site-data";

export default function VolunteerPage() {
  const { t } = useI18n();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "Abomey-Calavi / Cotonou",
    pole: "TERRAIN",
    skills: "",
    availability: "Week-ends",
    motivation: "",
    captchaAnswer: "",
    website: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, captchaExpected: 5 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: "01", title: t("Candidature en ligne", "Online Application"), desc: t("Remplissez le formulaire en 2 minutes.", "Complete the 2-minute form.") },
    { num: "02", title: t("Échange de bienvenue", "Welcome Call"), desc: t("Notre équipe vous contacte sous 72h.", "Our team reaches out within 72h.") },
    { num: "03", title: t("Intégration & Charte", "Onboarding & Charter"), desc: t("Découverte des pôles et de la charte éthique.", "Meet the hubs and sign our ethics charter.") },
    { num: "04", title: t("Première mission !", "First Field Mission!"), desc: t("Agissez sur le terrain ou à distance.", "Start making impact on site or remotely.") },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[#E11D48]">
          {t("Rejoindre la Brigade", "Join the Brigade")}
        </span>
        <h1 className="font-display text-4xl font-bold text-[#0E0E10] sm:text-5xl dark:text-emerald-100">
          {t("Devenir bénévole engagé", "Become a Committed Volunteer")}
        </h1>
        <p className="text-base text-stone-600 dark:text-stone-300">
          {t(
            "Que vous soyez étudiant, créatif, technicien ou passionné d'action sociale, votre énergie a un impact immédiat au sein de la Brigade Cœur Solidaire.",
            "Whether you are a student, creative, technologist, or social impact enthusiast, your energy makes an immediate difference at Brigade Cœur Solidaire."
          )}
        </p>
      </div>

      {/* Onboarding Steps */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div
            key={s.num}
            className="rounded-2xl border border-stone-200/80 bg-white p-5 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
          >
            <span className="font-display text-2xl font-bold text-[#E11D48]">{s.num}</span>
            <h2 className="mt-2 font-display text-base font-bold text-[#0E0E10] dark:text-emerald-100">
              {s.title}
            </h2>
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-300">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-5">
        {/* Application Form */}
        <div className="lg:col-span-3">
          {submitted ? (
            <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center card-editorial dark:border-emerald-800 dark:bg-[#13201C]">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[#0E0E10] dark:text-emerald-100">
                {t("Bienvenue dans l'aventure !", "Welcome to the Brigade!")}
              </h2>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
                {t(
                  "Votre candidature de bénévole a bien été enregistrée. Un responsable de pôle vous contactera très prochainement.",
                  "Your volunteer application has been recorded. A hub coordinator will contact you shortly."
                )}
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
            >
              <h2 className="font-display text-2xl font-bold text-[#0E0E10] dark:text-emerald-100">
                {t("Formulaire d'adhésion bénévole", "Volunteer Application Form")}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">
                    {t("Téléphone / WhatsApp *", "Phone / WhatsApp *")}
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+229 01 XX XX XX XX"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">
                    {t("Ville / Quartier", "City / Area")}
                  </label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">
                    {t("Pôle souhaité", "Preferred Hub")}
                  </label>
                  <select
                    value={form.pole}
                    onChange={(e) => setForm({ ...form, pole: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm dark:border-emerald-800 dark:bg-[#0D1613]"
                  >
                    <option value="TERRAIN">Pôle Terrain & Logistique</option>
                    <option value="COMMUNICATION">Pôle Communication & Médias</option>
                    <option value="INNOVATION">Pôle Innovation & Digital</option>
                    <option value="FINANCES">Pôle Finances & Transparence</option>
                    <option value="LOGISTIQUE">Logistique & Collectes</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-stone-500">
                    {t("Disponibilité", "Availability")}
                  </label>
                  <input
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    placeholder={t("Ex : Samedis, soirs...", "Ex: Saturdays, evenings...")}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-stone-500">
                  {t("Vos compétences / talents", "Your skills / talents")}
                </label>
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder={t("Ex : Photo/vidéo, logistique, comptabilité, dev web...", "Ex: Photo/video, logistics, accounting, web dev...")}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-stone-500">
                  {t("Votre motivation *", "Your motivation *")}
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.motivation}
                  onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                  placeholder={t("Pourquoi souhaitez-vous rejoindre la Brigade Cœur Solidaire ?", "Why would you like to join Brigade Cœur Solidaire?")}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] p-3.5 text-xs text-neutral-800 dark:bg-[#E11D48]/10 dark:text-neutral-200">
                <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-[#E11D48]" />
                <span>
                  {t(
                    "Je m'engage, en tant que membre bénévole de la Brigade Cœur Solidaire, à verser la cotisation hebdomadaire de 500 FCFA chaque semaine pour soutenir les actions de la communauté.",
                    "I commit, as a volunteer member of Brigade Cœur Solidaire, to contributing 500 XOF every week to support community actions."
                  )}
                </span>
              </label>

              <div>
                <label className="text-xs font-bold uppercase text-stone-500">
                  {t("Anti-spam : 2 + 3 = ? *", "Anti-spam: 2 + 3 = ? *")}
                </label>
                <input
                  required
                  value={form.captchaAnswer}
                  onChange={(e) => setForm({ ...form, captchaAnswer: e.target.value })}
                  placeholder="5"
                  className="mt-1 w-32 rounded-xl border border-stone-300 bg-transparent px-4 py-2 text-sm dark:border-emerald-800"
                />
              </div>

              <input
                type="text"
                className="hidden"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                tabIndex={-1}
              />

              {error && <p className="text-sm font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#222226] disabled:opacity-60"
              >
                <Users className="h-4 w-4" />
                {loading ? t("Envoi...", "Submitting...") : t("Envoyer ma candidature", "Submit Application")}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

        {/* Poles overview */}
        <div className="space-y-4 lg:col-span-2">
          <h3 className="font-display text-xl font-bold text-[#0E0E10] dark:text-emerald-100">
            {t("Postes & Pôles ouverts", "Open Roles & Hubs")}
          </h3>
          {POLES.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-stone-200/80 bg-white p-5 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
            >
              <p className="flex items-center gap-1.5 font-display text-base font-bold text-stone-900 dark:text-white">
                <Sparkles className="h-4 w-4 text-[#E11D48]" />
                {t(p.titleFr, p.titleEn)}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                {t(p.descFr, p.descEn)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
