import React from "react";

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b hairline pb-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E11D48]">
          INFORMATIONS LÉGALES · BRIGADE CŒUR SOLIDAIRE
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Mentions Légales
        </h1>
      </div>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          1. Éditeur du site
        </h2>
        <p>
          Le présent site est édité par l&apos;association humanitaire naissante{" "}
          <strong>Brigade Cœur Solidaire</strong> (en phase préparatoire de son Assemblée Générale
          Constitutive et de déclaration en Préfecture selon la Loi du 1er juillet 1901 au Bénin),
          représentée par son Président et Initiateur <strong>AFFO Abdul-Shafik</strong>, avec la
          direction technique assurée par <strong>Brian CODJIA</strong> (CTO — Pôle Technique &amp;
          Innovation).
        </p>
        <p>Zone de coordination : Abomey-Calavi / Calavi-Djadjo / Adovié, République du Bénin.</p>
        <p>
          Email officiel :{" "}
          <a href="mailto:abdulshaf76@gmail.com" className="font-mono text-[#E11D48] hover:underline">
            abdulshaf76@gmail.com
          </a>
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          2. Vocation humanitaire &amp; Propriété intellectuelle
        </h2>
        <p>
          Si notre première action officielle du 22 novembre 2026 a accompagné environ 25 enfants de
          l&apos;Orphelinat La Cité des Anges à Adovié, la Brigade Cœur Solidaire a vocation à soutenir
          toutes les couches sociales vulnérables (orphelins, familles en précarité, personnes âgées,
          veuves et mères isolées, personnes en situation de handicap ou de détresse sanitaire).
        </p>
        <p>
          Les contenus éditoriaux, rapports, photographies et vidéos publiés sur ce site sont la
          propriété de la Brigade Cœur Solidaire ou diffusés avec l&apos;autorisation écrite préalable
          des structures partenaires concernées.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        <h2 className="font-display text-xl font-semibold text-[#0E0E10] dark:text-white">
          3. Canaux officiels de dons &amp; Sécurité
        </h2>
        <p>
          Les dons financiers sont reçus exclusivement via les numéros officiels publiés sur le site
          (MTN Mobile Money : <strong className="font-mono">+229 01 90 63 47 71</strong> et Celtiis
          Cash : <strong className="font-mono">+229 01 40 14 90 74</strong>). Les échanges sont
          protégés par HTTPS/SSL en production et les formulaires intègrent une protection anti-spam.
        </p>
      </section>
    </div>
  );
}
