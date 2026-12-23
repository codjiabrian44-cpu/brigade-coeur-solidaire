"use client";

import React, { useState } from "react";
import {
  FileText,
  Calendar,
  MessageSquare,
  Mail,
  Plus,
  Trash2,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { useAdminWorkspace } from "@/components/admin/useAdminWorkspace";
import { RoleWorkspaceShell, WorkspaceNavItem } from "@/components/admin/RoleWorkspaceShell";

export default function CommunicationRolePage() {
  const ws = useAdminWorkspace("COMMUNICATION");
  const [section, setSection] = useState("articles");
  const [articleForm, setArticleForm] = useState({
    titleFr: "",
    excerptFr: "",
    contentFr: "",
    category: "VIE_ASSOCIATIVE",
  });
  const [eventForm, setEventForm] = useState({
    titleFr: "",
    descriptionFr: "",
    location: "Abomey-Calavi / Calavi-Djadjo",
    date: "2027-01-25",
  });

  const pendingComments = ws.data
    ? ws.data.comments.filter((c) => !c.approved).length
    : 0;

  const sections: WorkspaceNavItem[] = [
    { id: "articles", label: "Articles & Récits", icon: FileText, badge: ws.data?.articles.length },
    { id: "events", label: "Agenda Événements", icon: Calendar, badge: ws.data?.events.length },
    { id: "moderation", label: "Modération Commentaires", icon: MessageSquare, badge: pendingComments },
    { id: "inbox", label: "Presse, Contact & Réseaux", icon: Mail, badge: ws.data?.messages.length },
  ];

  const createArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(articleForm),
    });
    if (res.ok) {
      setArticleForm({ titleFr: "", excerptFr: "", contentFr: "", category: "VIE_ASSOCIATIVE" });
      await ws.refresh();
    }
  };

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventForm),
    });
    if (res.ok) {
      setEventForm({
        titleFr: "",
        descriptionFr: "",
        location: "Abomey-Calavi / Calavi-Djadjo",
        date: "2027-01-25",
      });
      await ws.refresh();
    }
  };

  const deleteItem = async (endpoint: string, id: string) => {
    await fetch(`${endpoint}?id=${id}`, { method: "DELETE" });
    await ws.refresh();
  };

  const moderateComment = async (id: string, approved: boolean) => {
    await fetch("/api/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    await ws.refresh();
  };

  return (
    <RoleWorkspaceShell
      targetRole="COMMUNICATION"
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
                label: "Articles publiés",
                value: String(ws.data.articles.length),
                accent: true,
                sub: "Visibles sur /actualites",
              },
              {
                label: "Événements créés",
                value: String(ws.data.events.length),
                sub: "Agenda /evenements",
              },
              {
                label: "Abonnés Newsletter",
                value: String(ws.data.stats.subscribersCount),
                sub: "Diffusion communautaire",
              },
              {
                label: "Messages & Commentaires",
                value: `${ws.data.messages.length} / ${pendingComments}`,
                sub: "Messages reçus / En attente",
              },
            ]
          : undefined
      }
    >
      {ws.data && section === "articles" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={createArticle}
            className="space-y-3 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
          >
            <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Publier un article
            </h2>
            <input
              required
              placeholder="Titre de l'article *"
              value={articleForm.titleFr}
              onChange={(e) => setArticleForm({ ...articleForm, titleFr: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <select
              value={articleForm.category}
              onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
              className="w-full rounded-xl border hairline bg-white px-3.5 py-2.5 text-xs dark:bg-[#0C0C0E]"
            >
              <option value="VIE_ASSOCIATIVE">Vie associative</option>
              <option value="SUCCESS_STORY">Récit d&apos;action</option>
              <option value="APPEL_DON">Appel aux dons</option>
              <option value="EVENEMENT">Annonce événement</option>
            </select>
            <input
              required
              placeholder="Résumé court *"
              value={articleForm.excerptFr}
              onChange={(e) => setArticleForm({ ...articleForm, excerptFr: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <textarea
              required
              rows={5}
              placeholder="Corps de l'article *"
              value={articleForm.contentFr}
              onChange={(e) => setArticleForm({ ...articleForm, contentFr: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#0E0E10] py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
            >
              Publier sur le blog
            </button>
          </form>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Articles en ligne ({ws.data.articles.length})
            </h3>
            <div className="mt-4 divide-y hairline text-xs">
              {ws.data.articles.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{a.titleFr}</p>
                    <p className="font-mono text-[10px] text-neutral-400">
                      {a.category} · {a.authorName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteItem("/api/articles", a.id)}
                    className="rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {ws.data && section === "events" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={createEvent}
            className="space-y-3 rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]"
          >
            <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold">
              <Plus className="h-4 w-4 text-[#E11D48]" /> Programmer un événement
            </h2>
            <input
              required
              placeholder="Titre (ex. Collecte Solidaire T1) *"
              value={eventForm.titleFr}
              onChange={(e) => setEventForm({ ...eventForm, titleFr: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Lieu *"
                value={eventForm.location}
                onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                className="rounded-xl border hairline bg-transparent px-3 py-2 text-xs"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Programme et modalités de participation *"
              value={eventForm.descriptionFr}
              onChange={(e) => setEventForm({ ...eventForm, descriptionFr: e.target.value })}
              className="w-full rounded-xl border hairline bg-transparent px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#0E0E10] py-2.5 text-xs font-semibold text-white transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
            >
              Ajouter au calendrier
            </button>
          </form>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h3 className="font-display text-xl font-semibold">
              Agenda ({ws.data.events.length})
            </h3>
            <div className="mt-4 divide-y hairline text-xs">
              {ws.data.events.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{ev.titleFr}</p>
                    <p className="font-mono text-[10px] text-neutral-400">
                      {new Date(ev.date).toLocaleDateString("fr-FR")} · {ev.location} ·{" "}
                      {ev._count.registrations} inscrits
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteItem("/api/events", ev.id)}
                    className="rounded-lg border hairline p-1.5 text-red-500 hover:border-red-500"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {ws.data && section === "moderation" && (
        <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
          <h2 className="font-display text-xl font-semibold">
            Modération des commentaires ({ws.data.comments.length})
          </h2>
          {ws.data.comments.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">Aucun commentaire reçu pour le moment.</p>
          ) : (
            <div className="mt-4 divide-y hairline text-xs">
              {ws.data.comments.map((c) => (
                <div key={c.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="max-w-xl">
                    <p className="font-semibold">
                      {c.authorName}{" "}
                      <span className="font-mono text-[10px] text-neutral-400">
                        sur « {c.article.titleFr} »
                      </span>
                    </p>
                    <p className="mt-1 text-neutral-600 dark:text-neutral-300">{c.content}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!c.approved ? (
                      <button
                        type="button"
                        onClick={() => moderateComment(c.id, true)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white"
                      >
                        <Check className="h-3 w-3" /> Approuver
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => moderateComment(c.id, false)}
                        className="inline-flex items-center gap-1 rounded-full border hairline px-3 py-1 text-[11px] font-semibold"
                      >
                        <X className="h-3 w-3" /> Masquer
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteItem("/api/comments", c.id)}
                      className="rounded-lg border hairline p-1.5 text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {ws.data && section === "inbox" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <a
              href="https://www.tiktok.com/@brigadecoeursolidaire?_r=1&_t=ZS-9BzweBA5FqL"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border hairline bg-white p-5 transition hover:border-[#E11D48] dark:bg-[#141417]"
            >
              <div>
                <p className="font-mono text-[10px] uppercase text-neutral-400">TikTok Officiel</p>
                <p className="mt-1 font-display text-base font-semibold">@brigadecoeursolidaire</p>
              </div>
              <ExternalLink className="h-4 w-4 text-[#E11D48]" />
            </a>
            <a
              href="https://www.facebook.com/share/1AXSamknXQ/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border hairline bg-white p-5 transition hover:border-[#E11D48] dark:bg-[#141417]"
            >
              <div>
                <p className="font-mono text-[10px] uppercase text-neutral-400">Facebook Officiel</p>
                <p className="mt-1 font-display text-base font-semibold">Brigade Cœur Solidaire</p>
              </div>
              <ExternalLink className="h-4 w-4 text-[#E11D48]" />
            </a>
            <div className="rounded-2xl border hairline bg-white p-5 dark:bg-[#141417]">
              <p className="font-mono text-[10px] uppercase text-neutral-400">Email Presse &amp; Contact</p>
              <p className="mt-1 truncate font-mono text-xs font-semibold text-[#E11D48]">
                {ws.data.settings.officialEmail}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border hairline bg-white p-6 dark:bg-[#141417]">
            <h2 className="font-display text-xl font-semibold">
              Boîte de réception Contact ({ws.data.messages.length})
            </h2>
            {ws.data.messages.length === 0 ? (
              <p className="mt-4 text-xs text-neutral-500">Aucun message reçu pour le moment.</p>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                {ws.data.messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border hairline bg-[#FAF9F6] p-4 dark:bg-[#0C0C0E]"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-semibold">
                        {m.subject} — {m.name}
                      </p>
                      <span className="font-mono text-[10px] text-neutral-400">{m.email}</span>
                    </div>
                    <p className="mt-1.5 text-neutral-600 dark:text-neutral-300">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </RoleWorkspaceShell>
  );
}
