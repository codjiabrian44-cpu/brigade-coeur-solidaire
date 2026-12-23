"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageSquare, X, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface ChatMsg {
  from: "bot" | "user";
  text: string;
  link?: { href: string; label: string };
}

export function ChatAssistant() {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: "bot",
      text:
        locale === "fr"
          ? "Bonjour. Comment puis-je vous orienter sur les dons, le bénévolat ou nos attestations officielles ?"
          : "Hello. How can I help regarding donations, volunteering, or official documents?",
    },
  ]);

  const replyFor = (query: string): ChatMsg => {
    const q = query.toLowerCase();
    if (q.includes("don") || q.includes("momo") || q.includes("celtiis") || q.includes("pay")) {
      return {
        from: "bot",
        text: t(
          "Dépôt direct sans compte sur MTN Mobile Money (+229 01 90 63 47 71) ou Celtiis Cash (+229 01 40 14 90 74), ou don en nature avec collecte sur votre localisation.",
          "Direct deposit (no account needed) via MTN Mobile Money (+229 01 90 63 47 71) or Celtiis Cash (+229 01 40 14 90 74), or in-kind donation with pickup at your location."
        ),
        link: { href: "/faire-un-don", label: t("Aller sur Faire un don →", "Go to Donate →") },
      };
    }
    if (q.includes("bénévol") || q.includes("benevol") || q.includes("volunteer")) {
      return {
        from: "bot",
        text: t(
          "Nos pôles Terrain, Communication, Finances et Innovation sont ouverts aux candidatures.",
          "Our Field, Communication, Finance, and Innovation hubs are open for volunteers."
        ),
        link: { href: "/benevolat", label: t("Devenir bénévole →", "Volunteer →") },
      };
    }
    return {
      from: "bot",
      text: t(
        "Nos attestations officielles signées par l'Orphelinat La Cité des Anges (Adovié) sont librement téléchargeables.",
        "Official certificates signed by Orphelinat La Cité des Anges (Adovié) are freely downloadable."
      ),
      link: { href: "/transparence", label: t("Voir Transparence →", "View Transparency →") },
    };
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }, replyFor(clean)]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[420px] w-[330px] max-w-[90vw] flex-col overflow-hidden rounded-2xl border hairline bg-white shadow-2xl dark:bg-[#141417]">
          <div className="flex items-center justify-between border-b hairline px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                {t("Assistant FAQ", "FAQ Assistant")}
              </span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="rounded-lg p-1 hover:bg-neutral-100 dark:hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.from === "user"
                      ? "bg-[#E11D48] text-white"
                      : "bg-neutral-100 text-neutral-800 dark:bg-white/10 dark:text-neutral-100"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.link && (
                    <Link href={m.link.href} onClick={() => setOpen(false)} className="mt-2 inline-block font-mono text-[11px] font-semibold text-[#E11D48] underline">
                      {m.link.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t hairline p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("Votre question...", "Your question...")}
              className="flex-1 bg-transparent px-2 text-xs focus:outline-none"
            />
            <button type="submit" aria-label="Envoyer" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E11D48] text-white hover:bg-[#BE123C]">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t("Ouvrir l'assistant", "Open assistant")}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0E0E10] text-white shadow-lg transition hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10] dark:hover:bg-[#E11D48] dark:hover:text-white"
        >
          <MessageSquare className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
