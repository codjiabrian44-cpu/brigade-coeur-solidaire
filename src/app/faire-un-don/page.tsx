"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Smartphone,
  Package,
  Download,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Phone,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionIndex } from "@/components/MotionPrimitives";

const SUGGESTED_AMOUNTS = [
  { amount: 1000, impactFr: "Contribution libre accessible à tous", impactEn: "Accessible contribution for everyone" },
  { amount: 2500, impactFr: "Cahiers et fournitures scolaires pour un enfant", impactEn: "Notebooks & school supplies for a child" },
  { amount: 5000, impactFr: "Kits d'hygiène & produits de première nécessité", impactEn: "Hygiene & essential care kits" },
  { amount: 15000, impactFr: "Participation directe aux vivres d'un orphelinat", impactEn: "Direct contribution to orphanage food staples" },
];

export default function DonatePage() {
  const { t } = useI18n();
  const [type, setType] = useState<"CASH" | "IN_KIND">("CASH");
  const [frequency, setFrequency] = useState<"ONE_TIME" | "MONTHLY">("ONE_TIME");
  const [amount, setAmount] = useState<number>(5000);
  const [paymentMethod, setPaymentMethod] = useState<"MTN_MOMO" | "MOOV_MONEY" | "CELTIIS">("MTN_MOMO");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorLocation, setDonorLocation] = useState("");
  const [providerRef, setProviderRef] = useState("");
  const [inKindCategory, setInKindCategory] = useState("Vivres & Denrées alimentaires");
  const [inKindDetails, setInKindDetails] = useState("");
  const [showOnDonorWall, setShowOnDonorWall] = useState(true);
  const [message, setMessage] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [numbers, setNumbers] = useState({ mtnNumber: "", moovNumber: "", celtiisNumber: "" });
  const [result, setResult] = useState<{
    receiptNumber: string;
    receiptUrl: string;
    paymentMessage: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setNumbers({
            mtnNumber: d.settings.mtnNumber || "",
            moovNumber: d.settings.moovNumber || "",
            celtiisNumber: d.settings.celtiisNumber || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const currentNumber =
    paymentMethod === "MTN_MOMO"
      ? numbers.mtnNumber
      : paymentMethod === "MOOV_MONEY"
        ? numbers.moovNumber
        : numbers.celtiisNumber;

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
          providerRef,
          donorName,
          donorEmail,
          donorPhone,
          donorLocation,
          inKindCategory,
          inKindDetails,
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
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionIndex index="01" label={t("FAIRE UN DON DIRECT", "DIRECT DONATION")} />
      <div className="mt-5 max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          {t("Faire un don sans créer de compte.", "Donate directly — no account needed.")}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t(
            "Dépôt direct par MTN Mobile Money, Moov Money ou Celtiis Cash (aucune carte bancaire requise), ou don en nature avec collecte organisée sur votre localisation.",
            "Direct deposit via MTN Mobile Money, Moov Money, or Celtiis Cash (no bank card required), or in-kind donation with pickup arranged at your location."
          )}
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {result ? (
            <div className="rounded-3xl border hairline bg-white p-8 text-center dark:bg-[#141417]">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#E11D48]" />
              <h2 className="mt-4 font-display text-2xl font-semibold">
                {t("Merci infiniment pour votre geste !", "Thank you for your generosity!")}
              </h2>
              <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                {result.paymentMessage}
              </p>
              <p className="mt-4 inline-block rounded-full bg-[#FFF1F2] px-4 py-1.5 font-mono text-xs font-bold text-[#E11D48] dark:bg-[#E11D48]/15">
                {t("Référence :", "Reference:")} {result.receiptNumber}
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={result.receiptUrl}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-xs font-semibold text-white hover:bg-[#E11D48] dark:bg-white dark:text-[#0E0E10]"
                >
                  <Download className="h-4 w-4" />
                  {t("Télécharger mon attestation PDF", "Download PDF Receipt")}
                </a>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="rounded-full border hairline px-5 py-3 text-xs font-semibold"
                >
                  {t("Faire un autre don", "Make another gift")}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-3xl border hairline bg-white p-6 sm:p-8 dark:bg-[#141417]"
            >
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType("CASH")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-xs font-bold transition ${
                    type === "CASH"
                      ? "border-[#E11D48] bg-[#FFF1F2] text-[#E11D48] dark:bg-[#E11D48]/15"
                      : "hairline text-neutral-600 dark:text-neutral-300"
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  {t("Dépôt Mobile Money", "Mobile Money Deposit")}
                </button>
                <button
                  type="button"
                  onClick={() => setType("IN_KIND")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3.5 text-xs font-bold transition ${
                    type === "IN_KIND"
                      ? "border-[#E11D48] bg-[#FFF1F2] text-[#E11D48] dark:bg-[#E11D48]/15"
                      : "hairline text-neutral-600 dark:text-neutral-300"
                  }`}
                >
                  <Package className="h-4 w-4" />
                  {t("Don en nature", "In-Kind Donation")}
                </button>
              </div>

              {type === "CASH" ? (
                <>
                  {/* Operator Choice: MTN / Moov / Celtiis ONLY */}
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                      {t("1. Choisissez le réseau (MTN, Moov ou Celtiis uniquement)", "1. Select network (MTN, Moov, or Celtiis only)")}
                    </label>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {[
                        { id: "MTN_MOMO", label: "MTN Mobile Money" },
                        { id: "MOOV_MONEY", label: "Moov Money" },
                        { id: "CELTIIS", label: "Celtiis Cash" },
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id as "MTN_MOMO" | "MOOV_MONEY" | "CELTIIS")}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
                            paymentMethod === pm.id
                              ? "border-[#0E0E10] bg-[#0E0E10] text-white dark:border-white dark:bg-white dark:text-[#0E0E10]"
                              : "hairline text-neutral-700 hover:border-[#0E0E10] dark:text-neutral-200"
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          {pm.label}
                        </button>
                      ))}
                    </div>

                    {/* Deposit number box */}
                    <div className="mt-4 rounded-2xl border border-[#E11D48]/30 bg-[#FFF1F2] p-4 dark:bg-[#E11D48]/10">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#E11D48]">
                        {t("NUMÉRO OFFICIEL DE DÉPÔT", "OFFICIAL DEPOSIT NUMBER")} —{" "}
                        {paymentMethod.replace("_", " ")}
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-[#0E0E10] dark:text-white">
                        {currentNumber ||
                          t("Numéro officiel communiqué très prochainement", "Official number coming very soon")}
                      </p>
                      <p className="mt-1 text-[11px] text-neutral-600 dark:text-neutral-300">
                        {t(
                          "Effectuez votre dépôt directement sur ce numéro puis validez ce formulaire pour obtenir votre reçu officiel PDF.",
                          "Send your deposit directly to this number, then submit this form to receive your official PDF receipt."
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Frequency */}
                  <div className="flex gap-2 rounded-xl border hairline p-1">
                    <button
                      type="button"
                      onClick={() => setFrequency("ONE_TIME")}
                      className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                        frequency === "ONE_TIME"
                          ? "bg-[#0E0E10] text-white dark:bg-white dark:text-[#0E0E10]"
                          : "text-neutral-500"
                      }`}
                    >
                      {t("Don ponctuel", "One-time Gift")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency("MONTHLY")}
                      className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                        frequency === "MONTHLY"
                          ? "bg-[#0E0E10] text-white dark:bg-white dark:text-[#0E0E10]"
                          : "text-neutral-500"
                      }`}
                    >
                      {t("Don mensuel", "Monthly Gift")}
                    </button>
                  </div>

                  {/* Suggested Amounts */}
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                      {t("2. Montant du dépôt (FCFA)", "2. Deposit amount (XOF)")}
                    </label>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {SUGGESTED_AMOUNTS.map((opt) => (
                        <button
                          key={opt.amount}
                          type="button"
                          onClick={() => setAmount(opt.amount)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            amount === opt.amount
                              ? "border-[#E11D48] bg-[#FFF1F2]/70 dark:bg-[#E11D48]/10"
                              : "hairline hover:border-neutral-400"
                          }`}
                        >
                          <p className="font-display text-lg font-semibold">
                            {opt.amount.toLocaleString("fr-FR")} FCFA
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-500">
                            {t(opt.impactFr, opt.impactEn)}
                          </p>
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="font-mono text-[10px] uppercase text-neutral-500">
                          {t("Montant libre (min. 500 FCFA)", "Custom amount (min. 500 XOF)")}
                        </label>
                        <input
                          type="number"
                          min={500}
                          step={500}
                          value={amount}
                          onChange={(e) => setAmount(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm font-semibold focus:border-[#E11D48] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-mono text-[10px] uppercase text-neutral-500">
                          {t("ID / Référence de transaction (optionnel)", "Transaction ID (optional)")}
                        </label>
                        <input
                          type="text"
                          value={providerRef}
                          onChange={(e) => setProviderRef(e.target.value)}
                          placeholder="Ex: MP261208..."
                          className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E11D48]/30 bg-[#FFF1F2] p-4 text-xs dark:bg-[#E11D48]/10">
                    <p className="font-semibold text-[#E11D48]">
                      {t("Collecte de don en nature", "In-kind donation pickup")}
                    </p>
                    <p className="mt-1 text-neutral-700 dark:text-neutral-300">
                      {t(
                        "Indiquez la nature des biens, votre numéro de téléphone et votre localisation exacte. Notre équipe terrain vous contactera pour venir récupérer votre don.",
                        "Provide the item details, your phone number, and your exact location. Our field team will reach out to arrange collection."
                      )}
                    </p>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-neutral-500">
                      {t("Catégorie de biens *", "Category *")}
                    </label>
                    <select
                      value={inKindCategory}
                      onChange={(e) => setInKindCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border hairline bg-white px-4 py-2.5 text-sm dark:bg-[#0C0C0E]"
                    >
                      <option>Vivres & Denrées alimentaires</option>
                      <option>Fournitures scolaires & Livres</option>
                      <option>Vêtements & Chaussures</option>
                      <option>Produits d&apos;hygiène & Santé</option>
                      <option>Autres biens utiles</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-neutral-500">
                      {t("Description des biens *", "Item description *")}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={inKindDetails}
                      onChange={(e) => setInKindDetails(e.target.value)}
                      placeholder={t("Ex : sac de riz, cartons de cahiers, vêtements propres...", "Ex: bag of rice, notebooks, clean clothing...")}
                      className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#E11D48]">
                      <MapPin className="h-3.5 w-3.5" />
                      {t("Votre localisation exacte (Quartier, Ville, Repère) *", "Your exact location (District, City, Landmark) *")}
                    </label>
                    <input
                      required
                      type="text"
                      value={donorLocation}
                      onChange={(e) => setDonorLocation(e.target.value)}
                      placeholder={t("Ex : Abomey-Calavi, Carrefour Womey, près de la pharmacie...", "Ex: Abomey-Calavi, Womey junction...")}
                      className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Donor Identity */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] uppercase text-neutral-500">
                    {t("Nom complet *", "Full Name *")}
                  </label>
                  <input
                    required
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 font-mono text-[10px] uppercase text-neutral-500">
                    <Phone className="h-3 w-3 text-[#E11D48]" />
                    {type === "IN_KIND"
                      ? t("Téléphone / WhatsApp (obligatoire) *", "Phone / WhatsApp (required) *")
                      : t("Téléphone Mobile Money", "Mobile Money Phone")}
                  </label>
                  <input
                    required={type === "IN_KIND"}
                    type="tel"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    placeholder="+229 01 XX XX XX XX"
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] uppercase text-neutral-500">
                    {t("Email (optionnel, pour reçu)", "Email (optional)")}
                  </label>
                  <input
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-neutral-500">
                    {t("Anti-spam : 4 + 3 = ? *", "Anti-spam: 4 + 3 = ? *")}
                  </label>
                  <input
                    required
                    type="text"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    placeholder="7"
                    className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
              </div>

              <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />

              <div>
                <label className="font-mono text-[10px] uppercase text-neutral-500">
                  {t("Message d'encouragement (optionnel)", "Encouragement message (optional)")}
                </label>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border hairline bg-transparent px-4 py-2.5 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={showOnDonorWall}
                  onChange={(e) => setShowOnDonorWall(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#E11D48]"
                />
                {t("Afficher mon nom sur le Mur des Donateurs", "Display my name on the Donor Wall")}
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-[#E11D48] dark:bg-red-950/40">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#BE123C] disabled:opacity-60"
              >
                <Heart className="h-4 w-4 fill-white/30" />
                {loading
                  ? t("Enregistrement...", "Saving...")
                  : type === "CASH"
                    ? t(`Enregistrer mon dépôt (${amount.toLocaleString("fr-FR")} FCFA)`, `Record deposit (${amount.toLocaleString("fr-FR")} XOF)`)
                    : t("Envoyer ma localisation & mon don en nature", "Send my location & in-kind gift")}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="rounded-3xl bg-[#0E0E10] p-6 text-white">
            <ShieldCheck className="h-5 w-5 text-[#E11D48]" />
            <h3 className="mt-3 font-display text-lg font-semibold">
              {t("100% Mobile Money local", "100% Local Mobile Money")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              {t(
                "Dépôts directs sur nos numéros officiels MTN Mobile Money, Moov Money et Celtiis Cash. Aucune inscription requise.",
                "Direct deposits to our official MTN Mobile Money, Moov Money, and Celtiis Cash numbers. Zero account required."
              )}
            </p>
            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 font-mono text-[11px]">
              <p>MTN : <span className="text-[#E11D48]">{numbers.mtnNumber || "Bientôt publié"}</span></p>
              <p>Moov : <span className="text-[#E11D48]">{numbers.moovNumber || "Bientôt publié"}</span></p>
              <p>Celtiis : <span className="text-[#E11D48]">{numbers.celtiisNumber || "Bientôt publié"}</span></p>
            </div>
            <Link href="/transparence" className="mt-5 inline-block font-mono text-[11px] text-[#E11D48] underline">
              {t("Consulter nos documents officiels →", "View official documents →")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
