"use client";

import React, { useState } from "react";
import { Package, Boxes, MapPin, Plus, Minus, Trash2 } from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";
import { InKindPickupsPanel } from "@/components/admin/AdministrationPanel";
import { NotesPanel } from "@/components/admin/NotesPanel";

export default function TerrainLogisticsRolePage() {
  const ws = useAdminWorkspace("FIELD_LOGISTICS");
  const [section, setSection] = useState("pickups");
  const [itemForm, setItemForm] = useState({
    name: "",
    category: "VIVRES",
    quantity: 1,
    unit: "packs",
    location: "Point relais Abomey-Calavi / Womey",
  });

  const inKindCount = ws.data
    ? ws.data.donations.filter((d) => d.type === "IN_KIND").length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "pickups", label: "Collecte Dons en Nature", icon: Package, badge: inKindCount },
    { id: "inventory", label: "Inventaire & Stocks", icon: Boxes, badge: ws.data?.inventory.length },
    { id: "missions", label: "Descentes & Orphelinats", icon: MapPin },
  ];

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(itemForm),
    });
    if (res.ok) {
      setItemForm({
        name: "",
        category: "VIVRES",
        quantity: 1,
        unit: "packs",
        location: "Point relais Abomey-Calavi / Womey",
      });
      await ws.refresh();
    }
  };

  const adjustQty = async (id: string, nextQty: number) => {
    await fetch("/api/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, quantity: Math.max(0, nextQty) }),
    });
    await ws.refresh();
  };

  const deleteItem = async (id: string) => {
    await fetch(`/api/inventory?id=${id}`, { method: "DELETE" });
    await ws.refresh();
  };

  return (
    <RoleWorkspaceShell
      targetRole="FIELD_LOGISTICS"
      data={ws.data}
      loading={ws.loading}
      accessDenied={ws.accessDenied}
      canSwitchRoles={ws.canSwitchRoles}
      roleHref={ws.roleHref}
      loginHref={ws.loginHref}
      sections={sections}
      activeSection={section}
      onSelectSection={setSection}
      onLogout={ws.logout}
      kpis={
        ws.data
          ? [
              {
                label: "Collectes en attente",
                value: String(ws.data.stats.inKindPendingCount),
                accent: true,
                sub: "Téléphone + localisation reçus",
              },
              {
                label: "Dons en nature total",
                value: String(inKindCount),
                sub: "Vêtements, vivres, fournitures",
              },
              {
                label: "Références en stock",
                value: String(ws.data.inventory.length),
                sub: "Inventaire logistique actif",
              },
              {
                label: "Zone prioritaire",
                value: "Calavi",
                sub: "Djadjo / Adovié / Womey",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "pickups" && (
        <InKindPickupsPanel data={ws.data} onRefresh={ws.refresh} />
      )}

      {ws.data && section === "inventory" && (
        <div className="space-y-6">
          <form
            onSubmit={addItem}
            className="space-y-4 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
          >
            <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Ajouter un article au stock terrain
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                required
                placeholder="Article (ex. Sacs de riz 25kg) *"
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs lg:col-span-2"
              />
              <select
                value={itemForm.category}
                onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                className="rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#0C0C0E]"
              >
                <option value="VIVRES">Vivres</option>
                <option value="VETEMENTS">Vêtements</option>
                <option value="FOURNITURES">Fournitures scolaires</option>
                <option value="HYGIENE">Hygiène</option>
              </select>
              <input
                required
                type="number"
                min={0}
                value={itemForm.quantity}
                onChange={(e) => setItemForm({ ...itemForm, quantity: Number(e.target.value) })}
                className="rounded-xl border hairline bg-transparent px-3 py-2 font-mono text-xs"
              />
              <input
                placeholder="Unité (sacs, cartons...)"
                value={itemForm.unit}
                onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                placeholder="Lieu de stockage"
                value={itemForm.location}
                onChange={(e) => setItemForm({ ...itemForm, location: e.target.value })}
                className="flex-1 rounded-xl border hairline bg-transparent px-3.5 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-full bg-[#0E0E10] px-6 py-2 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
              >
                Ajouter au stock
              </button>
            </div>
          </form>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Stock disponible ({ws.data.inventory.length})
            </h3>
            {ws.data.inventory.length === 0 ? (
              <p className="mt-4 text-xs text-neutral-500">
                Aucun article en stock enregistré pour le moment.
              </p>
            ) : (
              <div className="mt-4 divide-y hairline text-xs">
                {ws.data.inventory.map((it) => (
                  <div
                    key={it.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div>
                      <p className="font-semibold">
                        {it.name}{" "}
                        <span className="ml-1 font-mono text-[10px] text-[#E11D48]">
                          {it.category}
                        </span>
                      </p>
                      <p className="text-[11px] text-neutral-500">{it.location}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustQty(it.id, it.quantity - 1)}
                        className="rounded-lg border hairline p-1.5 hover:border-[#E11D48]"
                        aria-label="Diminuer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[80px] text-center font-mono text-xs font-bold">
                        {it.quantity} {it.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(it.id, it.quantity + 1)}
                        className="rounded-lg border hairline p-1.5 hover:border-[#E11D48]"
                        aria-label="Augmenter"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(it.id)}
                        className="ml-2 rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500"
                        title="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {ws.data && section === "missions" && (
        <div className="space-y-6">
          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-xl font-semibold">
              Besoins des structures bénéficiaires ({ws.data.partners.length})
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {ws.data.partners.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border hairline bg-[#FAF9F6] p-4 text-xs dark:bg-[#0C0C0E]"
                >
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#E11D48]">{p.location}</p>
                  <p className="mt-2 text-neutral-600 dark:text-neutral-400">
                    {p.needs || "Besoins à préciser avant la prochaine descente."}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <NotesPanel
            data={ws.data}
            defaultCategory="TERRAIN"
            filterCategories={["TERRAIN"]}
            heading="Rapport de Descente / Logistique"
            subtitle="Consignez les remises effectuées, trajets, colis distribués et besoins urgents constatés sur place."
            onRefresh={ws.refresh}
          />
        </div>
      )}
    </RoleWorkspaceShell>
  );
}
