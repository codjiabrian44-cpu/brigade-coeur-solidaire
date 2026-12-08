"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, MapPin, Phone } from "lucide-react";
import type { ActionRecord, OverviewData } from "./types";

export function ActionsCmsPanel({
  data,
  onRefresh,
}: {
  data: OverviewData;
  onRefresh: () => Promise<void>;
}) {
  const [newAction, setNewAction] = useState({
    titleFr: "",
    summaryFr: "",
    location: "Adovié, Bénin",
    category: "ALIMENTAIRE",
    beneficiariesCount: 25,
    goodsDistributedFr: "Vivres, fournitures scolaires, produits d'hygiène",
  });
  const [editing, setEditing] = useState<ActionRecord | null>(null);
  const [notice, setNotice] = useState("");

  const createAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAction),
    });
    if (res.ok) {
      setNewAction({
        titleFr: "",
        summaryFr: "",
        location: "Adovié, Bénin",
        category: "ALIMENTAIRE",
        beneficiariesCount: 25,
        goodsDistributedFr: "Vivres, fournitures scolaires, produits d'hygiène",
      });
      setNotice("Nouvelle action communautaire publiée !");
      await onRefresh();
    }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch("/api/actions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      setNotice("Action mise à jour !");
      await onRefresh();
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/actions?id=${id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-2xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">{notice}</p>}

      {editing && (
        <form onSubmit={saveEdit} className="space-y-3 rounded-3xl border-2 border-[#E11D48] bg-white p-6 dark:bg-[#141417]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-[#E11D48]">Modifier l&apos;action</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs underline">Annuler</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={editing.titleFr} onChange={(e) => setEditing({ ...editing, titleFr: e.target.value })} placeholder="Titre" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} placeholder="Lieu" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input type="number" value={editing.beneficiariesCount} onChange={(e) => setEditing({ ...editing, beneficiariesCount: Number(e.target.value) })} placeholder="Nb bénéficiaires" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input value={editing.goodsDistributedFr} onChange={(e) => setEditing({ ...editing, goodsDistributedFr: e.target.value })} placeholder="Nature des dons" className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
          </div>
          <textarea rows={2} value={editing.summaryFr} onChange={(e) => setEditing({ ...editing, summaryFr: e.target.value })} placeholder="Résumé" className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
          <textarea rows={4} value={editing.storyFr} onChange={(e) => setEditing({ ...editing, storyFr: e.target.value })} placeholder="Récit complet" className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
          <button type="submit" className="rounded-full bg-[#E11D48] px-6 py-2 text-xs font-semibold text-white">Enregistrer</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createAction} className="space-y-3 rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
            <Plus className="h-4 w-4 text-[#E11D48]" /> Publier une nouvelle action
          </h3>
          <input required placeholder="Titre de l'action *" value={newAction.titleFr} onChange={(e) => setNewAction({ ...newAction, titleFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Lieu *" value={newAction.location} onChange={(e) => setNewAction({ ...newAction, location: e.target.value })} className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
            <input required type="number" placeholder="Enfants" value={newAction.beneficiariesCount} onChange={(e) => setNewAction({ ...newAction, beneficiariesCount: Number(e.target.value) })} className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs" />
          </div>
          <input placeholder="Nature des dons distribués" value={newAction.goodsDistributedFr} onChange={(e) => setNewAction({ ...newAction, goodsDistributedFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs" />
          <textarea required rows={3} placeholder="Résumé de l'action *" value={newAction.summaryFr} onChange={(e) => setNewAction({ ...newAction, summaryFr: e.target.value })} className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs" />
          <button type="submit" className="w-full rounded-full bg-[#0E0E10] py-2.5 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]">
            Publier sur le site
          </button>
        </form>

        <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h3 className="font-display text-lg font-semibold">Actions publiées ({data.actions.length})</h3>
          <div className="mt-4 divide-y hairline">
            {data.actions.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold">{a.titleFr}</p>
                  <p className="text-neutral-500">{a.location} · ~{a.beneficiariesCount} enfants</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => setEditing(a)} className="rounded-lg border hairline p-1.5 hover:border-[#E11D48] hover:text-[#E11D48]" title="Modifier">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => remove(a.id)} className="rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500" title="Supprimer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InKindPickupsPanel({ data }: { data: OverviewData }) {
  const inKind = data.donations.filter((d) => d.type === "IN_KIND");
  return (
    <div className="rounded-3xl border hairline bg-white p-6 dark:bg-[#141417]">
      <h2 className="font-display text-xl font-semibold">
        Dons en nature à récupérer ({inKind.length})
      </h2>
      <p className="mt-1 text-xs text-neutral-500">
        Numéros de téléphone et localisations exactes envoyés par les donateurs.
      </p>
      {inKind.length === 0 ? (
        <p className="mt-5 text-xs text-neutral-500">Aucun don en nature enregistré pour l&apos;instant.</p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {inKind.map((d) => (
            <div key={d.id} className="rounded-2xl border hairline p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#E11D48]">{d.receiptNumber}</span>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-mono text-[10px] dark:bg-white/10">
                  {d.inKindCategory}
                </span>
              </div>
              <p className="mt-2 font-semibold">{d.donorName}</p>
              <p className="mt-1 text-neutral-600 dark:text-neutral-400">{d.inKindDetails}</p>
              <div className="mt-3 space-y-1 border-t hairline pt-2.5 font-mono text-[11px]">
                <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[#E11D48]" /> {d.donorPhone || "Non renseigné"}</p>
                <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[#E11D48]" /> {d.donorLocation || "Non renseignée"}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
