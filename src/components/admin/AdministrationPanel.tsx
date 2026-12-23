"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, MapPin, Phone, CheckCircle2 } from "lucide-react";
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
    location: "Calavi-Djadjo / Adovié, Bénin",
    category: "ALIMENTAIRE",
    beneficiariesCount: 25,
    goodsDistributedFr: "Vêtements, vivres, fournitures scolaires, produits d'hygiène",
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
        location: "Calavi-Djadjo / Adovié, Bénin",
        category: "ALIMENTAIRE",
        beneficiariesCount: 25,
        goodsDistributedFr: "Vêtements, vivres, fournitures scolaires, produits d'hygiène",
      });
      setNotice("Nouvelle action communautaire publiée sur le site public !");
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
      {notice && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </p>
      )}

      {editing && (
        <form
          onSubmit={saveEdit}
          className="space-y-3 rounded-2xl border-2 border-[#E11D48] bg-white p-6 dark:bg-[#141417]"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-[#E11D48]">
              Modifier l&apos;action
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-xs underline">
              Annuler
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={editing.titleFr}
              onChange={(e) => setEditing({ ...editing, titleFr: e.target.value })}
              placeholder="Titre"
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
            <input
              value={editing.location}
              onChange={(e) => setEditing({ ...editing, location: e.target.value })}
              placeholder="Lieu"
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={editing.beneficiariesCount}
              onChange={(e) =>
                setEditing({ ...editing, beneficiariesCount: Number(e.target.value) })
              }
              placeholder="Nb bénéficiaires"
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
            <input
              value={editing.goodsDistributedFr}
              onChange={(e) =>
                setEditing({ ...editing, goodsDistributedFr: e.target.value })
              }
              placeholder="Nature des dons"
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={editing.summaryFr}
            onChange={(e) => setEditing({ ...editing, summaryFr: e.target.value })}
            placeholder="Résumé"
            className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
          />
          <textarea
            rows={4}
            value={editing.storyFr}
            onChange={(e) => setEditing({ ...editing, storyFr: e.target.value })}
            placeholder="Récit complet"
            className="w-full rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-full bg-[#E11D48] px-6 py-2 text-xs font-semibold text-white"
          >
            Enregistrer
          </button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={createAction}
          className="space-y-3 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
        >
          <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold">
            <Plus className="h-4 w-4 text-[#E11D48]" /> Publier une nouvelle action
          </h3>
          <input
            required
            placeholder="Titre de l'action *"
            value={newAction.titleFr}
            onChange={(e) => setNewAction({ ...newAction, titleFr: e.target.value })}
            className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Lieu *"
              value={newAction.location}
              onChange={(e) => setNewAction({ ...newAction, location: e.target.value })}
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
            <input
              required
              type="number"
              placeholder="Enfants"
              value={newAction.beneficiariesCount}
              onChange={(e) =>
                setNewAction({ ...newAction, beneficiariesCount: Number(e.target.value) })
              }
              className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
            />
          </div>
          <select
            value={newAction.category}
            onChange={(e) => setNewAction({ ...newAction, category: e.target.value })}
            className="w-full rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#0C0C0E]"
          >
            <option value="ALIMENTAIRE">Dons alimentaires &amp; Vivres</option>
            <option value="EDUCATION">Fournitures scolaires &amp; Éducation</option>
            <option value="SANTE">Hygiène &amp; Santé</option>
            <option value="SOCIAL">Vêtements &amp; Accompagnement social</option>
          </select>
          <input
            placeholder="Nature des dons distribués"
            value={newAction.goodsDistributedFr}
            onChange={(e) =>
              setNewAction({ ...newAction, goodsDistributedFr: e.target.value })
            }
            className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
          />
          <textarea
            required
            rows={3}
            placeholder="Résumé de l'action *"
            value={newAction.summaryFr}
            onChange={(e) => setNewAction({ ...newAction, summaryFr: e.target.value })}
            className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#0E0E10] py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
          >
            Publier sur le site
          </button>
        </form>

        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h3 className="font-display text-lg font-semibold">
            Actions publiées ({data.actions.length})
          </h3>
          <div className="mt-4 divide-y hairline">
            {data.actions.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold">{a.titleFr}</p>
                  <p className="text-neutral-500">
                    {a.location} · ~{a.beneficiariesCount} enfants
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(a)}
                    className="rounded-lg border hairline p-1.5 hover:border-[#E11D48] hover:text-[#E11D48]"
                    title="Modifier"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(a.id)}
                    className="rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500"
                    title="Supprimer"
                  >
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

export function InKindPickupsPanel({
  data,
  onRefresh,
}: {
  data: OverviewData;
  onRefresh?: () => Promise<void>;
}) {
  const inKind = data.donations.filter((d) => d.type === "IN_KIND");

  const updatePickupStatus = async (id: string, status: string) => {
    await fetch("/api/donations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (onRefresh) await onRefresh();
  };

  return (
    <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E11D48]">
            COLLECTE TERRAIN · TÉLÉPHONE &amp; LOCALISATION
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold">
            Dons en nature à récupérer ({inKind.length})
          </h2>
        </div>
      </div>

      {inKind.length === 0 ? (
        <p className="mt-5 text-xs text-neutral-500">
          Aucun don en nature déclaré pour l&apos;instant. Dès qu&apos;un donateur soumet le
          formulaire « Don en nature », son téléphone et sa localisation apparaissent ici.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {inKind.map((d) => (
            <div
              key={d.id}
              className="flex flex-col justify-between rounded-2xl border hairline bg-[#FAF9F6] p-4 text-xs dark:bg-[#0C0C0E]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#E11D48]">{d.receiptNumber}</span>
                  <span className="rounded-full border hairline bg-white px-2.5 py-0.5 font-mono text-[10px] dark:bg-[#141417]">
                    {d.inKindCategory || "EN NATURE"}
                  </span>
                </div>
                <p className="mt-2 font-semibold">{d.donorName}</p>
                <p className="mt-1 text-neutral-600 dark:text-neutral-400">
                  {d.inKindDetails || "Détails non précisés"}
                </p>
                <div className="mt-3 space-y-1.5 border-t hairline pt-2.5 font-mono text-[11px]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#E11D48]" />
                    {d.donorPhone || "Non renseigné"}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#E11D48]" />
                    {d.donorLocation || "Non renseignée"}
                  </p>
                </div>
              </div>

              {onRefresh && (
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t hairline pt-3">
                  {[
                    { code: "PENDING", label: "À récupérer" },
                    { code: "COLLECTED", label: "Collecté" },
                    { code: "DISTRIBUTED", label: "Distribué" },
                  ].map((st) => (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => updatePickupStatus(d.id, st.code)}
                      className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition ${
                        d.status === st.code
                          ? "bg-[#E11D48] text-white"
                          : "border hairline bg-white text-neutral-600 hover:border-[#0E0E10] dark:bg-[#141417] dark:text-neutral-300"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
