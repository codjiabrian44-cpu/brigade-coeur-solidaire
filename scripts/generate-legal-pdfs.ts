import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

function ascii(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/’/g, "'")
    .replace(/«|»/g, '"')
    .replace(/–|—/g, "-")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

function wrapText(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  for (const rawParagraph of text.split("\n")) {
    const p = rawParagraph.trim();
    if (!p) {
      lines.push("");
      continue;
    }
    const words = p.split(/\s+/);
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length <= maxChars) {
        current = (current + " " + w).trim();
      } else {
        if (current) lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

async function renderPdf(
  outPath: string,
  title: string,
  subtitle: string,
  sections: { heading: string; body: string }[]
) {
  const pdf = await PDFDocument.create();
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.055, 0.055, 0.063);
  const crimson = rgb(0.882, 0.114, 0.282);
  const muted = rgb(0.42, 0.42, 0.45);

  let page = pdf.addPage([595.28, 841.89]);
  let y = 785;

  const drawHeader = () => {
    page.drawRectangle({ x: 48, y: 814, width: 499, height: 3, color: crimson });
    page.drawText("BRIGADE COEUR SOLIDAIRE (BCS) — REPUBLIQUE DU BENIN", {
      x: 48,
      y: 798,
      size: 9,
      font: fontBold,
      color: crimson,
    });
  };

  drawHeader();
  y = 768;

  page.drawText(ascii(title).toUpperCase(), {
    x: 48,
    y,
    size: 16,
    font: fontBold,
    color: ink,
  });
  y -= 18;
  page.drawText(ascii(subtitle), {
    x: 48,
    y,
    size: 9.5,
    font: fontReg,
    color: muted,
  });
  y -= 26;

  const ensureSpace = (needed: number) => {
    if (y - needed < 65) {
      page = pdf.addPage([595.28, 841.89]);
      drawHeader();
      y = 772;
    }
  };

  for (const sec of sections) {
    ensureSpace(40);
    page.drawText(ascii(sec.heading), {
      x: 48,
      y,
      size: 11.5,
      font: fontBold,
      color: ink,
    });
    y -= 16;

    const lines = wrapText(ascii(sec.body), 88);
    for (const line of lines) {
      ensureSpace(15);
      if (line === "") {
        y -= 7;
      } else {
        page.drawText(line, { x: 48, y, size: 9.8, font: fontReg, color: ink });
        y -= 14;
      }
    }
    y -= 10;
  }

  // Footer page numbers
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    p.drawText(
      `Brigade Coeur Solidaire — Document officiel associatif — Page ${idx + 1}/${pages.length}`,
      { x: 48, y: 32, size: 8, font: fontReg, color: muted }
    );
  });

  const bytes = await pdf.save();
  fs.writeFileSync(outPath, bytes);
}

async function main() {
  const pubDir = path.join(process.cwd(), "public/documents");
  const mdDir = path.join(process.cwd(), "docs/juridique");
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(mdDir, { recursive: true });

  // 1. STATUTS
  const statutsSections = [
    {
      heading: "TITRE I : DENOMINATION - OBJET - SIEGE - DUREE",
      body: `Article 1 - Denomination : Il est fonde entre les adherents aux presents statuts une association humanitaire a but non lucratif, apolitique et non confessionnelle, regie par la loi du 1er juillet 1901 applicable en Republique du Benin, ayant pour denomination : "BRIGADE COEUR SOLIDAIRE" (sigle : BCS).

Article 2 - Objet : L'association a pour objet d'oeuvrer pour la solidarite citoyenne, la protection et l'epanouissement des enfants vulnerables, des orphelinats et des communautes en difficulte au Benin, notamment par la collecte transparente et la remise de vivres, vetements, fournitures scolaires, produits d'hygiene et l'organisation d'actions educatives et sociales.

Article 3 - Siege social : Le siege social est fixe a Abomey-Calavi / [Adresse exacte a completer], Republique du Benin. Il pourra etre transfere par simple decision du Bureau Executif ratifiee par l'Assemblee Generale.

Article 4 - Duree : La duree de l'association est illimitee.`,
    },
    {
      heading: "TITRE II : COMPOSITION - ADHESION - COTISATIONS",
      body: `Article 5 - Membres : L'association se compose de membres fondateurs, de membres actifs (benevoles), de membres bienfaiteurs (donateurs et parrains) et de membres d'honneur.

Article 6 - Cotisation hebdomadaire obligatoire : Tout membre actif benevole s'engage expressement a s'acquitter d'une cotisation solidaire hebdomadaire fixe a cinq cents (500) francs CFA par semaine. Ces cotisations sont tracees individuellement par le Tresorier et affectees prioritairement aux actions de terrain et au fonctionnement essentiel de la Brigade.

Article 7 - Perte de la qualite de membre : La qualite de membre se perd par demission ecrite, deces, non-respect grave de la charte ethique ou radiation prononcee par le Bureau Executif pour motif grave.`,
    },
    {
      heading: "TITRE III : ADMINISTRATION ET FONCTIONNEMENT",
      body: `Article 8 - Assemblee Generale (AG) : L'AG reunit tous les membres a jour de leurs obligations au moins une fois par an. Elle approuve les rapports moral et financier, definit les orientations et elit le Bureau Executif.

Article 9 - Bureau Executif : L'association est dirigee par un Bureau Executif elu pour un mandat de deux (2) ans renouvelable, compose notamment :
- d'un President & Initiateur (AFFO Abdul-Shafik) ;
- d'une Vice-Presidente (AWUTEY Kafuy) ;
- d'une Porte-Parole / Chargee de Communication (AWUTEY Chadia) ;
- d'un Charge du Pole Innovation (Brian CODJIA) ;
- d'un Tresorier General (et adjoint) ;
- d'un Charge du Pole Administration (Secretaire General) ;
- d'un Charge du Pole Terrain & Logistique.`,
    },
    {
      heading: "TITRE IV : RESSOURCES - TRANSPARENCE - DISSOLUTION",
      body: `Article 10 - Ressources : Les ressources de l'association proviennent des cotisations hebdomadaires (500 FCFA/semaine), des dons manuels et en nature, des campagnes de parrainage, des subventions publiques ou privees conformes aux lois en vigueur, et de toute ressource autorisee par la loi.

Article 11 - Transparence financiere & Tresor Public : Une comptabilite reguliere et transparente est tenue par le Tresorier. Tout don donne lieu a l'emission d'un recu numerote. Les comptes sont ouverts sur un compte bancaire ou au Tresor Public au nom de l'association, fonctionnant sous double signature (President et Tresorier).

Article 12 - Dissolution : En cas de dissolution prononcee par les deux tiers au moins des membres presents en AG Extraordinaire, l'actif net disponible est devolu a une structure humanitaire ou un orphelinat partenaire (notamment l'Orphelinat La Cite des Anges) poursuivant un but similaire.

Fait a Abomey-Calavi, le [Date a completer] 2026.
Le President : AFFO Abdul-Shafik                    La Vice-Presidente : AWUTEY Kafuy`,
    },
  ];

  // 2. PROCES-VERBAL DU BUREAU EXECUTIF / AG CONSTITUTIVE
  const pvSections = [
    {
      heading: "PROCES-VERBAL DE L'ASSEMBLEE GENERALE CONSTITUTIVE ET DU BUREAU EXECUTIF",
      body: `L'an deux mille vingt-six, le [Jour et Mois a completer], a [Heure] heures, les membres fondateurs de l'association denommmee "BRIGADE COEUR SOLIDAIRE" (BCS) se sont reunis en Assemblee Generale Constitutive a Abomey-Calavi (Republique du Benin).

Sont presents les membres fondateurs suivants :
1. AFFO Abdul-Shafik (Initiateur)
2. AWUTEY Kafuy
3. AWUTEY Chadia
4. Brian CODJIA
5. [Autres membres presents a completer sur la feuille de presence annexee]`,
    },
    {
      heading: "ORDRE DU JOUR",
      body: `1. Constatation de la creation officielle de l'association "Brigade Coeur Solidaire" ;
2. Examen et adoption des Statuts et du Reglement Interieur (incluant la cotisation hebdomadaire de 500 FCFA) ;
3. Election et installation officielle du premier Bureau Executif ;
4. Validation du bilan de la premiere action humanitaire realisee le 22 novembre 2026 a l'Orphelinat La Cite des Anges (Adovie) ;
5. Mandat donne au Bureau pour les formalites administratives (Prefecture / Ministere de l'Interieur, Journal Officiel, IFU et ouverture de compte bancaire / Tresor Public).`,
    },
    {
      heading: "DELIBERATIONS ET RESOLUTIONS ADOPTEES A L'UNANIMITE",
      body: `Resolution 1 : Les membres fondateurs decident a l'unanimite la constitution officielle de l'association humanitaire "Brigade Coeur Solidaire" (BCS).

Resolution 2 : Apres lecture article par article, les Statuts et le Reglement Interieur sont adoptes a l'unanimite, consacrant l'engagement de cotisation hebdomadaire de 500 FCFA pour chaque membre actif benevole.

Resolution 3 : Le Bureau Executif est compose et elu comme suit :
- President & Initiateur : AFFO Abdul-Shafik
- Vice-Presidente : AWUTEY Kafuy
- Porte-Parole & Communication : AWUTEY Chadia
- Charge du Pole Innovation : Brian CODJIA
- Tresorier General : [Nom complet a confirmer / AWUTEY Kafuy par interim]
- Charge du Pole Administration (Secretaire General) : [Nom complet a confirmer]

Resolution 4 : Le President (AFFO Abdul-Shafik) et le Tresorier sont expressement mandates pour effectuer toutes les demarches legales d'enregistrement aupres de la Prefecture / Ministere de l'Interieur, d'immatriculation fiscale (IFU) et d'ouverture de compte sous double signature aupres du Tresor Public ou d'un etablissement bancaire agree.

L'ordre du jour etant epuise, la seance est levee a [Heure] heures.

Signatures :
Le President : AFFO Abdul-Shafik      La Vice-Presidente : AWUTEY Kafuy      Le Secretaire de seance : [Nom]`,
    },
  ];

  // 3. REGLEMENT INTERIEUR
  const reglementSections = [
    {
      heading: "CHAPITRE I : DISPOSITIONS GENERALES & ETHIQUE",
      body: `Article 1 - Objet : Le present Reglement Interieur complete les Statuts de la Brigade Coeur Solidaire (BCS) et precise les regles pratiques de fonctionnement, de discipline et de gestion financiere.

Article 2 - Charte ethique et protection de l'enfance : Chaque membre s'engage a agir avec integrite, respect absolu de la dignite des beneficiaires et protection de l'image des enfants. Aucune photo ou collecte ne peut etre menee sans autorisation ecrite prealable des responsables des structures partenaires.`,
    },
    {
      heading: "CHAPITRE II : COTISATION HEBDOMADAIRE (500 FCFA) & SUIVI FINANCIER",
      body: `Article 3 - Cotisation hebdomadaire obligatoire : Chaque membre benevole actif verse 500 FCFA chaque semaine (par Mobile Money officiel de la Brigade ou en especes contre validation numerique).

Article 4 - Suivi et transparence : Le Tresorier enregistre chaque paiement hebdomadaire dans le tableau de bord de tresorerie de la plateforme officielle. Chaque membre peut consulter son cumul personnel en temps reel depuis son Espace Membre. Un retard injustifie de plus de quatre (4) semaines consecutives donne lieu a un rappel fraternel du Tresorier.

Article 5 - Gestion des dons : Tous les dons financiers et en nature font l'objet d'un enregistrement immediat, d'un recu numerote PDF et d'un bilan public sur la plateforme.`,
    },
    {
      heading: "CHAPITRE III : ORGANISATION DES POLES OPERATIONNELS",
      body: `Article 6 - Les Poles : La Brigade est organisee en poles coordonnes par le Bureau Executif :
- Pole Administration : gestion administrative, proces-verbaux, mise a jour des actions communautaires sur la plateforme et suivi des dossiers juridiques ;
- Pole Tresorerie & Finances : encaissement des cotisations 500 FCFA/semaine, suivi des dons, justificatifs et rapports financiers ;
- Pole Innovation : gestion technique de la plateforme web, securite des donnees, outils numeriques de transparence ;
- Pole Communication : gestion des comptes officiels TikTok, Facebook, LinkedIn et relations presse ;
- Pole Terrain & Logistique : reperage des besoins, collectes en nature et organisation des remises officielles.`,
    },
    {
      heading: "CHAPITRE IV : REUNIONS, DISCIPLINE ET SANCTIONS",
      body: `Article 7 - Reunions : Le Bureau Executif se reunit au moins une fois par mois (en presentiel ou en ligne). Chaque reunion fait l'objet d'un compte-rendu archive par le Pole Administration.

Article 8 - Discipline : Tout detournement de fonds, comportement portant atteinte a l'image de la Brigade ou violation repetee de la charte ethique entraine un avertissement ecrit, une suspension temporaire ou la radiation prononcee par le Bureau Executif apres audition du membre concerne.

Adopte en Assemblee Generale Constitutive a Abomey-Calavi, le [Date a completer] 2026.
Le President : AFFO Abdul-Shafik                    Le Tresorier : [Nom]`,
    },
  ];

  await renderPdf(
    path.join(pubDir, "statuts_brigade_coeur_solidaire.pdf"),
    "Statuts de l'Association Brigade Coeur Solidaire",
    "Regis par la Loi du 1er juillet 1901 applicable en Republique du Benin — Version prete a signature",
    statutsSections
  );
  await renderPdf(
    path.join(pubDir, "pv_bureau_executif_brigade_coeur_solidaire.pdf"),
    "Proces-Verbal du Bureau Executif & AG Constitutive",
    "Creation officielle, adoption des statuts et election du Bureau Executif — Brigade Coeur Solidaire",
    pvSections
  );
  await renderPdf(
    path.join(pubDir, "reglement_interieur_brigade_coeur_solidaire.pdf"),
    "Reglement Interieur — Brigade Coeur Solidaire",
    "Ethique, cotisation hebdomadaire de 500 FCFA, organisation des poles et discipline associative",
    reglementSections
  );

  // Also save clean editable Markdown versions in docs/juridique/
  const toMd = (title: string, secs: { heading: string; body: string }[]) =>
    `# ${title}\n\n` + secs.map((s) => `## ${s.heading}\n\n${s.body}\n`).join("\n");

  fs.writeFileSync(
    path.join(mdDir, "statuts_brigade_coeur_solidaire.md"),
    toMd("Statuts de l'Association Brigade Cœur Solidaire", statutsSections)
  );
  fs.writeFileSync(
    path.join(mdDir, "pv_bureau_executif_brigade_coeur_solidaire.md"),
    toMd("Procès-Verbal du Bureau Exécutif & AG Constitutive", pvSections)
  );
  fs.writeFileSync(
    path.join(mdDir, "reglement_interieur_brigade_coeur_solidaire.md"),
    toMd("Règlement Intérieur — Brigade Cœur Solidaire", reglementSections)
  );

  console.log("Generated 3 official legal PDFs + 3 editable Markdown documents.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
