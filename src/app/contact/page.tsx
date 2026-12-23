"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Send, CheckCircle2, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SOCIAL_LINKS } from "@/lib/site-data";
import { SectionIndex } from "@/components/MotionPrimitives";

const InteractiveMap = dynamic(
  () => import("@/components/InteractiveMap").then((m) => m.InteractiveMap),
  { ssr: false }
);

export default function ContactPage() {
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    captchaAnswer: "",
    website: "",
  });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, captchaExpected: 6 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("CONTACT", "CONTACT")} />
      <div className="mt-5 max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          {t("Écrire à la Brigade.", "Write to the Brigade.")}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t(
            "Partenariat, don en nature, bénévolat ou demande presse : envoyez-nous un message directement ici.",
            "Partnership, in-kind donation, volunteering, or press inquiry: message us directly here."
          )}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {sent ? (
            <div className="rounded-3xl border hairline bg-white p-8 text-center dark:bg-[#141417]">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#E11D48]" />
              <h2 className="mt-4 font-display text-2xl font-semibold">
                {t("Message enregistré.", "Message received.")}
              </h2>
              <p className="mt-2 text-xs text-neutral-500">
                {t("Merci. Notre équipe consultera votre message depuis le back-office.", "Thank you. Our team will review your message shortly.")}
              </p>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="space-y-4 rounded-3xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {t("Sujet *", "Subject *")}
                </label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {t("Message *", "Message *")}
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  {t("Anti-spam : 4 + 2 = ? *", "Anti-spam: 4 + 2 = ? *")}
                </label>
                <input
                  required
                  value={form.captchaAnswer}
                  onChange={(e) => setForm({ ...form, captchaAnswer: e.target.value })}
                  placeholder="6"
                  className="mt-1 w-28 rounded-xl border hairline bg-transparent px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                className="hidden"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                tabIndex={-1}
              />
              {error && <p className="text-xs font-medium text-[#E11D48]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
              >
                <Send className="h-3.5 w-3.5" />
                {loading ? "..." : t("Envoyer le message", "Send Message")}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3 rounded-3xl bg-[#0E0E10] p-6 text-white">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#E11D48]">
              {t("COORDONNÉES", "DETAILS")}
            </p>
            <p className="flex items-start gap-2.5 text-xs text-neutral-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
              Calavi-Djadjo / Adovié, Abomey-Calavi, République du Bénin
            </p>
            <div className="space-y-1.5 border-t border-white/10 pt-3 font-mono text-[11px] text-neutral-300">
              <p>MTN MoMo : <span className="text-white">+229 01 90 63 47 71</span></p>
              <p>Celtiis Cash : <span className="text-white">+229 01 40 14 90 74</span></p>
              <p>Email : <span className="text-white">abdulshaf76@gmail.com</span></p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-white hover:bg-[#E11D48]"
              >
                TikTok <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-white hover:bg-[#E11D48]"
              >
                Facebook <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border hairline">
            <InteractiveMap
              markers={[
                {
                  id: "orp",
                  title: "Orphelinat La Cité des Anges (Premier Don 22 Nov. 2026)",
                  location: "Adovié, Abomey-Calavi (Bénin)",
                  lat: 6.4582,
                  lng: 2.3418,
                  beneficiaries: 25,
                },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
