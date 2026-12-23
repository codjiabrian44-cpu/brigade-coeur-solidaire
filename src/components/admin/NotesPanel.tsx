"use client";

import React, { useState } from "react";
import { Plus, Trash2, FileText } from "lucide-react";
import type { OverviewData } from "./types";

const NOTE_LABELS: Record<string, string> = {
  DIRECTIVE: "Directive Présidentielle",
  COORDINATION: "Coordination Inter-pôles",
  COMPTE_RENDU: "Compte-Rendu de Réunion",
  JURIDIQUE_AG: "Préparation AG & Préfecture",
  TERRAIN: "Rapport Terrain & Logistique",
  PARTENARIAT: "Note Partenariat / Mécénat",
  AUDIT: "Observation d'Audit",
};

export function NotesPanel({
  data,
  defaultCategory,
  heading,
  subtitle,
  filterCategories,
  canWrite = true,
  onRefresh,
}: {
  data: OverviewData;
  defaultCategory: string;
  heading: string;
  subtitle: string;
  filterCategories?: string[];
  canWrite?: boolean;
  onRefresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const visibleNotes = filterCategories
    ? data.notes.filter((n) => filterCategories.includes(n.category))
    : data.notes;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, content }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        await onRefresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {canWrite && (
        <form
          onSubmit={submit}
          className="space-y-4 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
        >
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
              MÉMOIRE INTERNE DU BUREAU
            </p>
            <h3 className="mt-1 flex items-center gap-2 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> {heading}
            </h3>
            <p className="mt-1 text-xs text-neutral-500">{subtitle}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Titre / Objet *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs sm:col-span-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border hairline bg-white px-3.5 py-2.5 text-xs dark:bg-[#0C0C0E]"
            >
              {Object.entries(NOTE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={4}
            placeholder="Rédigez le contenu, les décisions ou points d'action..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#0E0E10] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            {submitting ? "Enregistrement..." : "Archiver la note"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
          <FileText className="h-4 w-4 text-[#E11D48]" /> Archives &amp; Notes ({visibleNotes.length})
        </h3>
        {visibleNotes.length === 0 ? (
          <p className="mt-4 text-xs text-neutral-500">
            Aucune note enregistrée dans cette catégorie pour l&apos;instant.
          </p>
        ) : (
          <div className="mt-4 divide-y hairline">
            {visibleNotes.map((n) => (
              <div key={n.id} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border hairline px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#E11D48]">
                        {NOTE_LABELS[n.category] || n.category}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-400">
                        {new Date(n.createdAt).toLocaleDateString("fr-FR")} · {n.authorName}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-base font-semibold">{n.title}</h4>
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {n.content}
                    </p>
                  </div>
                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => remove(n.id)}
                      className="rounded-lg border hairline p-1.5 text-neutral-400 hover:border-red-500 hover:text-red-500"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
