import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1B4D3E] dark:text-emerald-100">
        Politique de Confidentialité & Protection des Données
      </h1>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          1. Collecte des données
        </h2>
        <p>
          La Brigade Cœur Solidaire collecte uniquement les données strictement nécessaires à
          l&apos;émission des reçus de don, à la gestion des candidatures bénévoles, à l&apos;inscription aux
          événements et à l&apos;envoi de la lettre d&apos;information, conformément aux réglementations
          locales en vigueur (Code du Numérique du Bénin / APDP).
        </p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          2. Consentement & Mur des donateurs
        </h2>
        <p>
          Aucun nom de donateur n&apos;est affiché publiquement sans son consentement explicite coché
          lors du don. Les données ne sont jamais vendues ni cédées à des tiers commerciaux.
        </p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          3. Vos droits
        </h2>
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données
          personnelles en écrivant à <strong>contact@brigadecoeursolidaire.org</strong>.
        </p>
      </section>
    </div>
  );
}
