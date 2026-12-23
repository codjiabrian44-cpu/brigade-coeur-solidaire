"use client";

import React, { useState, useEffect } from "react";
import { Save, CheckCircle2 } from "lucide-react";
import type { SiteSettingsData } from "./types";

export function SiteSettingsEditor({
  settings,
  canEditMetrics,
  canEditNumbers,
  onSaved,
}: {
  settings: SiteSettingsData;
  canEditMetrics: boolean;
  canEditNumbers: boolean;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettingsData>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");
    try {
      const payload: Record<string, unknown> = {};
      if (canEditMetrics) {
        payload.childrenSupported = form.childrenSupported;
        payload.actionsCompleted = form.actionsCompleted;
        payload.activeVolunteers = form.activeVolunteers;
        payload.officialDocsCount = form.officialDocsCount;
      }
      if (canEditNumbers) {
        payload.mtnNumber = form.mtnNumber;
        payload.celtiisNumber = form.celtiisNumber;
        payload.officialEmail = form.officialEmail;
      }
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSavedMsg("Paramètres publiés en direct sur le site public.");
        await onSaved();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || "Erreur lors de l'enregistrement.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-2xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
            SYNCHRONISATION EN DIRECT
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold sm:text-2xl">
            {canEditMetrics && canEditNumbers
              ? "Chiffres officiels & Canaux MTN / Celtiis"
              : canEditMetrics
                ? "Chiffres officiels affichés sur le site public"
                : "Numéros officiels MTN MoMo, Celtiis Cash & Email"}
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          MTN &amp; Celtiis uniquement
        </span>
      </div>

      {canEditMetrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { key: "childrenSupported", label: "Enfants accompagnés" },
            { key: "actionsCompleted", label: "Actions réalisées" },
            { key: "activeVolunteers", label: "Équipe & Bénévoles" },
            { key: "officialDocsCount", label: "Documents PDF" },
          ].map((field) => (
            <div key={field.key} className="rounded-xl border hairline bg-[#FAF9F6] p-3.5 dark:bg-[#0C0C0E]">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                {field.label}
              </label>
              <input
                type="number"
                min={0}
                value={form[field.key as keyof SiteSettingsData] as number}
                onChange={(e) =>
                  setForm({ ...form, [field.key]: Math.max(0, Number(e.target.value)) })
                }
                className="mt-2 w-full border-b hairline bg-transparent pb-1 font-display text-2xl font-semibold focus:border-[#E11D48] focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}

      {canEditNumbers && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              MTN Mobile Money (Bénin)
            </label>
            <input
              type="text"
              value={form.mtnNumber}
              onChange={(e) => setForm({ ...form, mtnNumber: e.target.value })}
              placeholder="01 90 63 47 71"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 font-mono text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Celtiis Cash (Bénin)
            </label>
            <input
              type="text"
              value={form.celtiisNumber}
              onChange={(e) => setForm({ ...form, celtiisNumber: e.target.value })}
              placeholder="01 40 14 90 74"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 font-mono text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Email officiel public
            </label>
            <input
              type="email"
              value={form.officialEmail || ""}
              onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
              placeholder="abdulshaf76@gmail.com"
              className="mt-1.5 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>
      )}

      {savedMsg && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </p>
      )}
      {errorMsg && <p className="text-xs font-semibold text-[#E11D48]">{errorMsg}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] disabled:opacity-50 dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
      >
        <Save className="h-3.5 w-3.5" />
        {saving ? "Publication..." : "Enregistrer & Publier"}
      </button>
    </form>
  );
}
