import React from "react";

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1B4D3E] dark:text-emerald-100">
        Mentions Légales
      </h1>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          1. Éditeur du site
        </h2>
        <p>
          Le présent site est édité par l&apos;association humanitaire{" "}
          <strong>Brigade Cœur Solidaire</strong>, représentée par son Président et Initiateur{" "}
          <strong>AFFO Abdul-Shafik</strong>, avec le support technique du Pôle Innovation (Brian CODJIA).
        </p>
        <p>Siège de coordination : Abomey-Calavi / Womey & Cotonou, République du Bénin.</p>
        <p>Email officiel : contact@brigadecoeursolidaire.org</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          2. Propriété intellectuelle & Droit à l&apos;image
        </h2>
        <p>
          Les contenus éditoriaux, rapports et photographies publiés sur ce site sont la propriété
          de la Brigade Cœur Solidaire ou publiés avec l&apos;accord des structures partenaires
          concernées (notamment l&apos;Orphelinat La Cité des Anges).
        </p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-white">
          3. Transparence & Sécurité
        </h2>
        <p>
          Les échanges sur ce site sont protégés par chiffrement HTTPS/SSL en production. Les
          formulaires disposent d&apos;une protection anti-spam intégrée.
        </p>
      </section>
    </div>
  );
}
