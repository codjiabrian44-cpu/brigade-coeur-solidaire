"use client";

import React, { useState } from "react";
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("Paramètres mis à jour en direct sur le site public !");
        await onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 rounded-3xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]">
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E11D48]">
          MISE À JOUR EN DIRECT DU SITE PUBLIC
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold">
          {canEditMetrics && canEditNumbers
            ? "Chiffres officiels & Numéros Mobile Money"
            : canEditMetrics
              ? "Chiffres officiels affichés sur l'accueil"
              : "Numéros officiels de dépôt (MTN, Moov, Celtiis)"}
        </h2>
      </div>

      {canEditMetrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Enfants accompagnés
            </label>
            <input
              type="number"
              min={0}
              value={form.childrenSupported}
              onChange={(e) => setForm({ ...form, childrenSupported: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-bold focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Actions réalisées
            </label>
            <input
              type="number"
              min={0}
              value={form.actionsCompleted}
              onChange={(e) => setForm({ ...form, actionsCompleted: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-bold focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Équipe & Bénévoles
            </label>
            <input
              type="number"
              min={0}
              value={form.activeVolunteers}
              onChange={(e) => setForm({ ...form, activeVolunteers: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-bold focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Documents PDF
            </label>
            <input
              type="number"
              min={0}
              value={form.officialDocsCount}
              onChange={(e) => setForm({ ...form, officialDocsCount: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-bold focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>
      )}

      {canEditNumbers && (
        <div className="grid gap-4 border-t hairline pt-5 sm:grid-cols-3">
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Numéro MTN Mobile Money
            </label>
            <input
              type="text"
              value={form.mtnNumber}
              onChange={(e) => setForm({ ...form, mtnNumber: e.target.value })}
              placeholder="+229 01 ..."
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Numéro Moov Money
            </label>
            <input
              type="text"
              value={form.moovNumber}
              onChange={(e) => setForm({ ...form, moovNumber: e.target.value })}
              placeholder="+229 01 ..."
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase text-neutral-500">
              Numéro Celtiis Cash
            </label>
            <input
              type="text"
              value={form.celtiisNumber}
              onChange={(e) => setForm({ ...form, celtiisNumber: e.target.value })}
              placeholder="+229 01 ..."
              className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>
        </div>
      )}

      {savedMsg && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
      >
        <Save className="h-3.5 w-3.5" />
        {saving ? "Enregistrement..." : "Publier les modifications"}
      </button>
    </form>
  );
}
