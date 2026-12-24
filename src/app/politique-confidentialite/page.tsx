import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b hairline pb-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E11D48]">
          PROTECTION DES DONNÉES · CODE DU NUMÉRIQUE (BÉNIN)
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Politique de Confidentialité
        </h1>
      </div>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          1. Collecte strictement nécessaire
        </h2>
        <p>
          La Brigade Cœur Solidaire collecte uniquement les données nécessaires à l&apos;émission des
          attestations de don PDF, à la récupération terrain des dons en nature (numéro de téléphone
          et localisation), à l&apos;étude des candidatures bénévoles, à l&apos;inscription aux événements et
          à l&apos;envoi de la lettre d&apos;information, dans le respect du Code du Numérique en République
          du Bénin (APDP).
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          2. Consentement, confidentialité &amp; absence de compte public
        </h2>
        <p>
          Les visiteurs et donateurs n&apos;ont aucun compte à créer. Aucun nom de donateur n&apos;apparaît sur
          le Mur des donateurs sans son consentement explicite. Les numéros de téléphone et adresses
          communiqués pour un don en nature ne sont accessibles qu&apos;aux responsables habilités du
          Bureau (RBAC) et ne sont jamais vendus ni cédés à des tiers.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          3. Exercice de vos droits
        </h2>
        <p>
          Vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données
          personnelles à tout moment en écrivant à{" "}
          <a href="mailto:abdulshaf76@gmail.com" className="font-mono text-[#E11D48] hover:underline">
            abdulshaf76@gmail.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
