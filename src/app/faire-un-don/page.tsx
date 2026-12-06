"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  Smartphone,
  CreditCard,
  Package,
  Download,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DROP_OFF_POINTS } from "@/lib/site-data";

const SUGGESTED_AMOUNTS = [
  { amount: 2000, impactFr: "1 kit scolaire complet pour un enfant", impactEn: "1 complete school kit for a child" },
  { amount: 5000, impactFr: "2 kits d'hygiène & produits de première nécessité", impactEn: "2 hygiene & essential care kits" },
  { amount: 15000, impactFr: "Repas nutritifs pour 10 enfants d'orphelinat", impactEn: "Nutritious meals for 10 orphanage children" },
  { amount: 50000, impactFr: "1 sac de riz (50kg) + huile pour un orphelinat", impactEn: "1 sack of rice (50kg) + oil for an orphanage" },
];

export default function DonatePage() {
  const { t } = useI18n();
  const [type, setType] = useState<"CASH" | "IN_KIND">("CASH");
  const [frequency, setFrequency] = useState<"ONE_TIME" | "MONTHLY">("ONE_TIME");
  const [amount, setAmount] = useState<number>(5000);
  const [paymentMethod, setPaymentMethod] = useState<"MTN_MOMO" | "MOOV_MONEY" | "CARD">("MTN_MOMO");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [inKindCategory, setInKindCategory] = useState("Vivres & Denrées alimentaires");
  const [inKindDetails, setInKindDetails] = useState("");
  const [dropOffPoint, setDropOffPoint] = useState(DROP_OFF_POINTS[0].name);
  const [showOnDonorWall, setShowOnDonorWall] = useState(true);
  const [message, setMessage] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    receiptNumber: string;
    receiptUrl: string;
    paymentMessage: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          frequency,
          amount,
          paymentMethod: type === "CASH" ? paymentMethod : "IN_KIND",
          donorName,
          donorEmail,
          donorPhone,
          inKindCategory,
          inKindDetails,
          dropOffPoint,
          showOnDonorWall,
          message,
          website,
          captchaAnswer,
          captchaExpected: 7,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
      } else {
        setResult({
          receiptNumber: data.donation.receiptNumber,
          receiptUrl: data.receiptUrl,
          paymentMessage: data.payment.message,
        });
      }
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[#E11D48]">
          {t("Soutenir nos actions", "Support Our Missions")}
        </span>
        <h1 className="font-display text-4xl font-bold text-[#0E0E10] sm:text-5xl dark:text-emerald-100">
          {t("Faire un don en toute confiance", "Donate with Total Confidence")}
        </h1>
        <p className="text-base text-stone-600 dark:text-stone-300">
          {t(
            "Don en espèces (MTN Mobile Money, Moov Money, Carte) ou don en nature : chaque contribution génère immédiatement une attestation officielle PDF.",
            "Financial gift (MTN Mobile Money, Moov Money, Card) or in-kind donation: every contribution immediately generates an official PDF receipt."
          )}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Main Donation Form */}
        <div className="lg:col-span-2">
          {result ? (
            <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center card-editorial dark:border-emerald-800 dark:bg-[#13201C]">
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h2 className="mt-4 font-display text-3xl font-bold text-[#0E0E10] dark:text-emerald-100">
                {t("Merci infiniment pour votre générosité !", "Thank You for Your Generosity!")}
              </h2>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
                {result.paymentMessage}
              </p>
              <p className="mt-4 inline-block rounded-full bg-[#FAF7F2] px-4 py-1.5 text-sm font-bold text-[#E11D48] dark:bg-emerald-950">
                {t("Référence officielle :", "Official Reference:")} {result.receiptNumber}
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={result.receiptUrl}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-sm font-bold text-white hover:bg-[#222226]"
                >
                  <Download className="h-4 w-4" />
                  {t("Télécharger mon reçu PDF", "Download PDF Receipt")}
                </a>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100 dark:border-emerald-800 dark:text-stone-200"
                >
                  {t("Faire un autre don", "Make another donation")}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]"
            >
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType("CASH")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-sm font-bold transition ${
                    type === "CASH"
                      ? "border-[#E11D48] bg-[#E11D48]/10 text-[#E11D48]"
                      : "border-stone-200 text-stone-600 dark:border-emerald-900 dark:text-stone-300"
                  }`}
                >
                  <Heart className="h-4 w-4" />
                  {t("Don financier", "Financial Donation")}
                </button>
                <button
                  type="button"
                  onClick={() => setType("IN_KIND")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-sm font-bold transition ${
                    type === "IN_KIND"
                      ? "border-[#0E0E10] bg-[#0E0E10]/10 text-[#0E0E10] dark:text-emerald-300"
                      : "border-stone-200 text-stone-600 dark:border-emerald-900 dark:text-stone-300"
                  }`}
                >
                  <Package className="h-4 w-4" />
                  {t("Don en nature", "In-Kind Donation")}
                </button>
              </div>

              {type === "CASH" ? (
                <>
                  {/* Frequency */}
                  <div className="flex gap-2 rounded-xl bg-stone-100 p-1 dark:bg-emerald-950/60">
                    <button
                      type="button"
                      onClick={() => setFrequency("ONE_TIME")}
                      className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                        frequency === "ONE_TIME"
                          ? "bg-white text-[#0E0E10] shadow-sm dark:bg-[#0E0E10] dark:text-white"
                          : "text-stone-600 dark:text-stone-300"
                      }`}
                    >
                      {t("Don ponctuel", "One-time Gift")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency("MONTHLY")}
                      className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                        frequency === "MONTHLY"
                          ? "bg-white text-[#0E0E10] shadow-sm dark:bg-[#0E0E10] dark:text-white"
                          : "text-stone-600 dark:text-stone-300"
                      }`}
                    >
                      {t("Don mensuel récurrent", "Monthly Recurring")}
                    </button>
                  </div>

                  {/* Suggested Amounts */}
                  <div>
                    <label className="block text-sm font-bold text-stone-800 dark:text-stone-100">
                      {t("Choisissez un montant (FCFA)", "Choose an amount (XOF)")}
                    </label>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {SUGGESTED_AMOUNTS.map((opt) => (
                        <button
                          key={opt.amount}
                          type="button"
                          onClick={() => setAmount(opt.amount)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            amount === opt.amount
                              ? "border-[#E11D48] bg-[#E11D48]/5 ring-2 ring-[#E11D48]/20"
                              : "border-stone-200 hover:border-stone-300 dark:border-emerald-900"
                          }`}
                        >
                          <p className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-200">
                            {opt.amount.toLocaleString("fr-FR")} FCFA
                          </p>
                          <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                            {t(opt.impactFr, opt.impactEn)}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="mt-3">
                      <label className="text-xs font-medium text-stone-500">
                        {t("Ou saisissez un montant libre (min. 500 FCFA) :", "Or enter a custom amount (min. 500 XOF):")}
                      </label>
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm font-semibold focus:border-[#0E0E10] focus:outline-none dark:border-emerald-800"
                      />
                    </div>
                  </div>

                  {/* Local Payment Methods */}
                  <div>
                    <label className="block text-sm font-bold text-stone-800 dark:text-stone-100">
                      {t("Moyen de paiement local (Mode Simulation / FedaPay & Kkiapay prêt)", "Local Payment Method (Simulation / FedaPay & Kkiapay Ready)")}
                    </label>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {[
                        { id: "MTN_MOMO", label: "MTN Mobile Money", icon: Smartphone },
                        { id: "MOOV_MONEY", label: "Moov Money", icon: Smartphone },
                        { id: "CARD", label: t("Carte Bancaire", "Bank Card"), icon: CreditCard },
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id as "MTN_MOMO" | "MOOV_MONEY" | "CARD")}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
                            paymentMethod === pm.id
                              ? "border-[#0E0E10] bg-[#0E0E10] text-white"
                              : "border-stone-200 text-stone-700 hover:bg-stone-50 dark:border-emerald-900 dark:text-stone-200"
                          }`}
                        >
                          <pm.icon className="h-4 w-4" />
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold">
                      {t("Catégorie de biens", "Category of Goods")}
                    </label>
                    <select
                      value={inKindCategory}
                      onChange={(e) => setInKindCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm dark:border-emerald-800 dark:bg-[#0D1613]"
                    >
                      <option>Vivres & Denrées alimentaires</option>
                      <option>Fournitures scolaires & Livres</option>
                      <option>Vêtements & Chaussures</option>
                      <option>Produits d&apos;hygiène & Santé</option>
                      <option>Jouets éducatifs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold">
                      {t("Description des biens à déposer", "Description of items")}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={inKindDetails}
                      onChange={(e) => setInKindDetails(e.target.value)}
                      placeholder={t("Ex : 2 cartons de cahiers, 1 sac de riz 25kg...", "Ex: 2 boxes of notebooks, 1 bag of rice...")}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold">
                      {t("Point de collecte souhaité", "Preferred Drop-off Point")}
                    </label>
                    <select
                      value={dropOffPoint}
                      onChange={(e) => setDropOffPoint(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm dark:border-emerald-800 dark:bg-[#0D1613]"
                    >
                      {DROP_OFF_POINTS.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Donor Identity */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Ex: Kossi Mensah"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500">
                    {t("Email (pour le reçu) *", "Email (for receipt) *")}
                  </label>
                  <input
                    required
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500">
                    {t("Téléphone / Mobile Money", "Phone / Mobile Money")}
                  </label>
                  <input
                    type="tel"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    placeholder="+229 01 97 XX XX XX"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-500">
                    {t("Vérification anti-spam : 4 + 3 = ? *", "Anti-spam check: 4 + 3 = ? *")}
                  </label>
                  <input
                    required
                    type="text"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    placeholder="7"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                  />
                </div>
              </div>

              {/* Hidden Honeypot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-stone-500">
                  {t("Message d'encouragement (optionnel)", "Encouragement message (optional)")}
                </label>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("Un mot doux pour les enfants et bénévoles...", "A kind word for the children and volunteers...")}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-transparent px-4 py-2.5 text-sm dark:border-emerald-800"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={showOnDonorWall}
                  onChange={(e) => setShowOnDonorWall(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0E0E10]"
                />
                {t(
                  "J'accepte d'apparaître sur le Mur des Donateurs Solidaires",
                  "I agree to appear on the Wall of Solidarity Donors"
                )}
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-4 text-base font-bold text-white shadow-lg transition hover:bg-[#BE123C] disabled:opacity-60"
              >
                <Heart className="h-5 w-5 fill-white/30" />
                {loading
                  ? t("Validation en cours...", "Processing...")
                  : type === "CASH"
                    ? t(`Valider mon don (${amount.toLocaleString("fr-FR")} FCFA)`, `Complete Donation (${amount.toLocaleString("fr-FR")} XOF)`)
                    : t("Enregistrer mon don en nature", "Register My In-Kind Donation")}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar: Transparency & Drop-off points */}
        <div className="space-y-6">
          <div className="rounded-3xl bg-[#0E0E10] p-6 text-white dark:bg-[#0B1C16]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#E8A838]" />
              <h3 className="font-display text-lg font-bold">
                {t("Utilisation des fonds", "How Funds Are Used")}
              </h3>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <span>{t("Aide directe (vivres, kits, santé)", "Direct Aid (food, kits, health)")}</span>
                  <span>92%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/20">
                  <div className="h-2 w-[92%] rounded-full bg-[#E8A838]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <span>{t("Logistique terrain & transport", "Field Logistics & Transport")}</span>
                  <span>8%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/20">
                  <div className="h-2 w-[8%] rounded-full bg-[#E11D48]" />
                </div>
              </div>
            </div>
            <Link
              href="/transparence"
              className="mt-5 inline-block text-xs font-bold text-[#E8A838] underline"
            >
              {t("Consulter nos rapports financiers →", "View our financial reports →")}
            </Link>
          </div>

          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 card-editorial dark:border-emerald-900/60 dark:bg-[#13201C]">
            <h3 className="font-display text-lg font-bold text-[#0E0E10] dark:text-emerald-100">
              {t("Points de collecte (Dons en nature)", "In-Kind Drop-off Points")}
            </h3>
            <div className="mt-4 space-y-4">
              {DROP_OFF_POINTS.map((pt) => (
                <div key={pt.name} className="rounded-xl bg-[#FAF7F2] p-4 text-xs dark:bg-emerald-950/40">
                  <p className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-white">
                    <MapPin className="h-3.5 w-3.5 text-[#E11D48]" />
                    {pt.name}
                  </p>
                  <p className="mt-1 text-stone-600 dark:text-stone-300">{pt.address}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                    {t(pt.hoursFr, pt.hoursEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
