"use client";

import React, { useState } from "react";
import { Search, Calendar, User, MessageSquare, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ShareButtons } from "@/components/ShareButtons";
import { SectionIndex, Reveal } from "@/components/MotionPrimitives";

interface ArticleItem {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  excerptFr: string;
  excerptEn: string;
  contentFr: string;
  contentEn: string;
  category: string;
  coverImage: string;
  authorName: string;
  publishedAt: string;
  comments: { id: string; authorName: string; content: string; createdAt: string }[];
}

export function NewsClient({ articles }: { articles: ArticleItem[] }) {
  const { locale, t } = useI18n();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [commentForm, setCommentForm] = useState<
    Record<string, { name: string; email: string; content: string; sent?: boolean }>
  >({});

  const categories = [
    { key: "ALL", label: t("Tout", "All") },
    { key: "SUCCESS_STORIES", label: t("Récits", "Stories") },
    { key: "APPELS_DONS", label: t("Appels aux dons", "Donation Calls") },
    { key: "EVENEMENTS", label: t("Événements", "Events") },
    { key: "VIE_ASSOCIATIVE", label: t("Vie associative", "Community") },
  ];

  const filtered = articles.filter((a) => {
    const matchCat = category === "ALL" || a.category === category;
    const text = `${a.titleFr} ${a.titleEn} ${a.excerptFr} ${a.contentFr}`.toLowerCase();
    const matchSearch = !search.trim() || text.includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const sendComment = async (articleId: string, e: React.FormEvent) => {
    e.preventDefault();
    const state = commentForm[articleId];
    if (!state?.name || !state?.email || !state?.content) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        articleId,
        authorName: state.name,
        authorEmail: state.email,
        content: state.content,
      }),
    });
    if (res.ok) {
      setCommentForm((prev) => ({
        ...prev,
        [articleId]: { name: "", email: "", content: "", sent: true },
      }));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("JOURNAL SOLIDAIRE", "SOLIDARITY JOURNAL")} />
      <h1 className="mt-5 font-display text-4xl font-semibold sm:text-5xl">
        {t("Actualités & Récits", "News & Field Stories")}
      </h1>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider transition ${
                category === c.key
                  ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
                  : "border hairline bg-white text-neutral-600 dark:bg-[#121214] dark:text-neutral-300"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Rechercher...", "Search...")}
            className="w-full rounded-full border hairline bg-white py-2 pl-9 pr-4 text-xs focus:outline-none dark:bg-[#121214]"
          />
        </div>
      </div>

      <div className="mt-10 space-y-8">
        {filtered.map((art, i) => {
          const cf = commentForm[art.id] || { name: "", email: "", content: "" };
          return (
            <Reveal key={art.id} delay={i * 0.05}>
              <article
                id={art.slug}
                className="rounded-3xl border hairline bg-white p-7 sm:p-9 dark:bg-[#121214]"
              >
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                  <span className="text-[#E11D48]">{art.category.replace("_", " ")}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                      dateStyle: "long",
                    }).format(new Date(art.publishedAt))}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {art.authorName}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
                  {t(art.titleFr, art.titleEn)}
                </h2>

                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {t(art.contentFr, art.contentEn)}
                </div>

                <div className="mt-6 border-t hairline pt-4">
                  <ShareButtons title={t(art.titleFr, art.titleEn)} path={`/actualites#${art.slug}`} />
                </div>

                {/* Moderated Comments */}
                <div className="mt-6 rounded-2xl border hairline bg-[#F7F7F8] p-4 dark:bg-[#0B0B0C]">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {t("Commentaires", "Comments")} ({art.comments.length})
                  </p>
                  {art.comments.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {art.comments.map((c) => (
                        <div key={c.id} className="rounded-xl border hairline bg-white p-3 text-xs dark:bg-[#121214]">
                          <p className="font-semibold">{c.authorName}</p>
                          <p className="mt-1 text-neutral-600 dark:text-neutral-300">{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {cf.sent ? (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {t("Commentaire enregistré (en attente de modération).", "Comment submitted (pending moderation).")}
                    </p>
                  ) : (
                    <form onSubmit={(e) => sendComment(art.id, e)} className="mt-3 space-y-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          required
                          placeholder={t("Votre nom", "Your name")}
                          value={cf.name}
                          onChange={(e) =>
                            setCommentForm((prev) => ({ ...prev, [art.id]: { ...cf, name: e.target.value } }))
                          }
                          className="rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#121214]"
                        />
                        <input
                          required
                          type="email"
                          placeholder="Email"
                          value={cf.email}
                          onChange={(e) =>
                            setCommentForm((prev) => ({ ...prev, [art.id]: { ...cf, email: e.target.value } }))
                          }
                          className="rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#121214]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          required
                          placeholder={t("Votre message...", "Your comment...")}
                          value={cf.content}
                          onChange={(e) =>
                            setCommentForm((prev) => ({ ...prev, [art.id]: { ...cf, content: e.target.value } }))
                          }
                          className="flex-1 rounded-xl border hairline bg-white px-3 py-2 text-xs dark:bg-[#121214]"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-[#111111] px-4 py-2 font-mono text-[11px] font-semibold uppercase text-white dark:bg-white dark:text-[#111111]"
                        >
                          {t("Publier", "Post")}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
