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
): Promise<number> {
  const pdf = await PDFDocument.create();
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

  const ink = rgb(0.055, 0.055, 0.063);
  const crimson = rgb(0.882, 0.114, 0.282);
  const muted = rgb(0.4, 0.4, 0.44);
  const lineGray = rgb(0.85, 0.85, 0.87);

  let page = pdf.addPage([595.28, 841.89]);
  let y = 785;

  const drawRunningHeader = () => {
    page.drawRectangle({ x: 48, y: 816, width: 499, height: 3, color: crimson });
    page.drawText("REPUBLIQUE DU BENIN — ASSOCIATION BRIGADE COEUR SOLIDAIRE (BCS)", {
      x: 48,
      y: 800,
      size: 8.5,
      font: fontBold,
      color: crimson,
    });
    page.drawLine({ start: { x: 48, y: 792 }, end: { x: 547, y: 792 }, thickness: 0.5, color: lineGray });
  };

  drawRunningHeader();
  y = 766;

  // Title banner
  for (const tLine of wrapText(ascii(title).toUpperCase(), 48)) {
    page.drawText(tLine, { x: 48, y, size: 15, font: fontBold, color: ink });
    y -= 20;
  }
  for (const sLine of wrapText(ascii(subtitle), 85)) {
    page.drawText(sLine, { x: 48, y, size: 9.2, font: fontReg, color: muted });
    y -= 13;
  }
  y -= 14;
  page.drawLine({ start: { x: 48, y: y + 6 }, end: { x: 547, y: y + 6 }, thickness: 1, color: ink });
  y -= 14;

  const ensureSpace = (needed: number) => {
    if (y - needed < 62) {
      page = pdf.addPage([595.28, 841.89]);
      drawRunningHeader();
      y = 772;
    }
  };

  for (const sec of sections) {
    ensureSpace(46);
    page.drawText(ascii(sec.heading), {
      x: 48,
      y,
      size: 11,
      font: fontBold,
      color: crimson,
    });
    y -= 16;

    const lines = wrapText(ascii(sec.body), 88);
    for (const line of lines) {
      ensureSpace(15);
      if (line === "") {
        y -= 6;
      } else {
        const isArticle = line.startsWith("Article ") || line.startsWith("Resolution ") || line.startsWith("ANNEXE ");
        page.drawText(line, {
          x: 48,
          y,
          size: isArticle ? 9.8 : 9.4,
          font: isArticle ? fontBold : fontReg,
          color: ink,
        });
        y -= 13.8;
      }
    }
    y -= 10;
  }

  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({ start: { x: 48, y: 46 }, end: { x: 547, y: 46 }, thickness: 0.5, color: lineGray });
    p.drawText(
      `Brigade Coeur Solidaire (BCS) — Dossier Officiel de Regularisation — Page ${idx + 1} / ${pages.length}`,
      { x: 48, y: 32, size: 8, font: fontReg, color: muted }
    );
  });

  const bytes = await pdf.save();
  fs.writeFileSync(outPath, bytes);
  return pages.length;
}

async function main() {
  const pubDir = path.join(process.cwd(), "public/documents");
  const mdDir = path.join(process.cwd(), "docs/juridique");
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(mdDir, { recursive: true });

  // =========================================================================
  // 1. STATUTS COMPLETS (7 TITRES, 29 ARTICLES)
  // =========================================================================
  const statutsSections = [
    {
      heading: "TITRE I : CREATION - DENOMINATION - SIGLE - DEVISE - SIEGE - DUREE",
      body: `Article 1 - Constitution et cadre juridique : Il est cree, entre les personnes physiques adherents aux presents Statuts et toutes celles qui y adhereront ulterieurement, une association humanitaire a but non lucratif, apolitique, non syndicale et non confessionnelle, regie par les dispositions de la Loi du 1er juillet 1901 relative au contrat d'association, telle qu'applicable en Republique du Benin, ainsi que par les presents Statuts et le Reglement Interieur qui les complete.

Article 2 - Denomination et sigle : L'association prend la denomination officielle de : "BRIGADE COEUR SOLIDAIRE", ayant pour sigle "BCS".

Article 3 - Devise et embleme : La devise de l'association est : "Un vetement, un sourire — Un coeur, un geste, un sourire". Son embleme officiel est constitue d'un coeur geometrique carmin traverse d'un ruban d'unite ivoire sur fond encre.

Article 4 - Siege social : Le siege social de l'association est fixe a Abomey-Calavi, Quartier [Quartier / Rue / Carre a completer], Departement de l'Atlantique, Republique du Benin. Il peut etre transfere en tout autre lieu du territoire national sur decision du Bureau Executif, soumise a la ratification de la plus prochaine Assemblee Generale.

Article 5 - Duree et champ territorial : L'association est constituee pour une duree illimitee. Son champ d'intervention s'etend sur toute l'etendue du territoire de la Republique du Benin, avec possibilite d'etablir des partenariats avec des organisations humanitaires nationales ou internationales poursuivant des objectifs similaires.`,
    },
    {
      heading: "TITRE II : OBJET SOCIAL - MISSIONS - MOYENS D'ACTION",
      body: `Article 6 - Objet humanitaire et public beneficiaire : La Brigade Coeur Solidaire a pour objet principal de promouvoir la solidarite citoyenne active et d'apporter une assistance concrete, reguliere et transparente a l'ensemble des couches sociales vulnerables au Benin. Si son action inaugurale du 22 novembre 2026 a beneficie aux enfants d'un orphelinat, l'association n'entend pas limiter son action aux seuls orphelins : elle aspire a soutenir les enfants vulnerables et orphelins, les familles et foyers en situation de precarite, les veuves et meres isolees, les personnes agees en detresse, les personnes en situation de handicap, les malades demunis ainsi que les jeunes et eleves defavorises.

Article 7 - Missions specifiques : Pour atteindre son objet, l'association se donne notamment pour missions :
1. D'organiser des collectes transparentes de dons financiers (exclusivement par MTN Mobile Money au 01 90 63 47 71 et Celtiis Cash au 01 40 14 90 74, puis compte bancaire / Tresor Public) et de dons en nature (vivres, vetements, fournitures scolaires, produits d'hygiene) au profit de toutes les couches vulnerables ;
2. D'accompagner durablement des structures et communautes beneficiaires partenaires (orphelinats, centres sociaux, associations de quartiers, foyers demunis, maisons d'accueil), a l'instar de l'Orphelinat La Cite des Anges sis a Adovie (Abomey-Calavi), beneficiaire de la premiere action officielle du 22 novembre 2026 ;
3. De developper des programmes collectifs de parrainage et d'entraide (education, nutrition, hygiene, soutien social) dans le strict respect de la dignite humaine ;
4. De sensibiliser la jeunesse a l'engagement citoyen, au benevolat responsable et a la culture de la redevabilite.

Article 8 - Moyens d'action : L'association met en oeuvre ses missions par des campagnes de mobilisation communautaire et numerique (site officiel, TikTok, Facebook), des conventions et autorisations ecrites prealables avec chaque structure partenaire, l'organisation de journees solidaires, ainsi que la publication ouverte de ses justificatifs et bilans d'activites.`,
    },
    {
      heading: "TITRE III : COMPOSITION - ADHESION - DROITS, OBLIGATIONS ET RADIATION",
      body: `Article 9 - Categories de membres : L'association comprend quatre (4) categories de membres :
1. Les Membres Fondateurs : les personnes ayant initie la creation de la Brigade et participe a l'Assemblee Generale Constitutive ;
2. Les Membres Actifs (Benevoles) : toute personne physique majeure (ou mineure avec autorisation parentale) adherant aux Statuts et au Reglement Interieur, participant aux activites d'un pole et s'acquittant regulierement de sa cotisation hebdomadaire ;
3. Les Membres Bienfaiteurs (Donateurs et Parrains) : toute personne physique ou morale soutenant financierement ou materiellement les actions de la Brigade ;
4. Les Membres d'Honneur : personnalites ou structures partenaires distinguees par l'Assemblee Generale pour services eminents rendus a la cause.

Article 10 - Conditions d'adhesion : L'adhesion en qualite de membre actif est volontaire et soumise a l'acceptation sans reserve des presents Statuts, du Reglement Interieur, de la Charte Ethique de protection de l'enfance, ainsi qu'a la validation du Bureau Executif.

Article 11 - Cotisation hebdomadaire obligatoire : Afin de garantir l'autonomie financiere et la continuite des actions de terrain, tout membre actif benevole s'engage obligatoirement a verser une cotisation solidaire hebdomadaire fixee a cinq cents (500) francs CFA par semaine. Ce montant ne peut etre modifie que par decision de l'Assemblee Generale Ordinaire. Le suivi nominatif et cumulatif des paiements est assure par le Tresorier.

Article 12 - Droits et devoirs des membres : Les membres actifs a jour de leurs cotisations disposent du droit de vote en Assemblee Generale, sont eligibles aux organes dirigeants et recoivent une information reguliere sur l'utilisation des fonds. Ils ont le devoir de respecter la neutralite politique et religieuse de l'association, de proteger l'image des enfants beneficiaires et de ne jamais engager l'association sans mandat ecrit.

Article 13 - Perte de la qualite de membre : La qualite de membre se perd par :
a) La demission volontaire adressee par ecrit au President ;
b) Le deces ;
c) Le non-paiement prolonge et injustifie de la cotisation hebdomadaire dans les conditions prevues au Reglement Interieur ;
d) La radiation prononcee par le Bureau Executif pour motif grave (detournement, atteinte grave a l'image de la Brigade, violation de la charte de protection de l'enfance), apres que l'interesse ait ete invite a presenter ses explications.`,
    },
    {
      heading: "TITRE IV : ORGANES DE GOUVERNANCE ET ADMINISTRATION",
      body: `Article 14 - Les organes de l'association : Les organes dirigeants et de controle de la Brigade Coeur Solidaire sont :
1. L'Assemblee Generale (AG), organe supreme ;
2. Le Bureau Executif (BE), organe de direction et d'execution ;
3. Le Commissariat aux Comptes (CC), organe interne de controle financier.

Article 15 - Assemblee Generale Ordinaire (AGO) : L'AGO regroupe l'ensemble des membres actifs a jour de leurs cotisations. Elle se reunit au moins une (1) fois par an sur convocation du President adressee au moins quinze (15) jours a l'avance avec ordre du jour precis. Elle entend et approuve les rapports moral et financier, vote le budget previsionnel, fixe les orientations strategiques et elit le Bureau Executif. Elle delibere valablement si au moins la moitie (1/2) des membres actifs est presente ou representee. A defaut de quorum, une seconde AG est convoquee sous huitaine et delibere quel que soit le nombre de presents. Les decisions sont prises a la majorite simple des voix exprimees.

Article 16 - Assemblee Generale Extraordinaire (AGE) : L'AGE peut etre convoquee a tout moment par le President, a la majorite des deux tiers (2/3) du Bureau Executif, ou a la demande ecrite d'au moins un tiers (1/3) des membres actifs. Elle est seule competente pour modifier les Statuts, prononcer la dissolution ou decider la fusion de l'association, a la majorite qualifiee des deux tiers (2/3) des membres presents.

Article 17 - Composition et mandat du Bureau Executif (10 roles structurels) : Le Bureau Executif et les responsables de poles sont elus par l'Assemblee Generale pour un mandat de deux (2) ans renouvelable. L'organisation comprend dix (10) roles distincts :
1. President & Initiateur (AFFO Abdul-Shafik) ;
2. Vice-President(e) & Coordination (AWUTEY Kafuy) ;
3. CTO — Directeur Technique & Innovation (Brian CODJIA) ;
4. Tresorier General ;
5. Secretaire General / Charge du Pole Administration ;
6. Porte-Parole & Charge de Communication (AWUTEY Chadia) ;
7. Responsable Terrain & Logistique ;
8. Charge Partenariats & Mecenat ;
9. Responsable Benevoles & Communaute ;
10. Commissaire aux Comptes & Conformite (organe de controle independant).

Article 18 - Attributions principales du Bureau Executif :
- Le President (AFFO Abdul-Shafik) : represente l'association dans tous les actes de la vie civile et juridique, ordonnance les depenses, preside les reunions et signe les conventions officielles ;
- La Vice-Presidente (AWUTEY Kafuy) : assiste le President, coordonne les poles, supervise le suivi financier et remplace le President en cas d'empechement ;
- Le Charge du Pole Administration : redige les proces-verbaux, tient les registres legaux, conserve les archives et assure la mise a jour des actions communautaires ;
- Le Tresorier General : encaisse les cotisations hebdomadaires (500 FCFA) et les dons, tient une comptabilite reguliere, co-signe tout retrait bancaire ou au Tresor Public avec le President, et presente le bilan financier annuel ;
- La Porte-Parole (AWUTEY Chadia) : porte la communication officielle, gere les relations presse et l'image publique ;
- Le Charge du Pole Innovation (Brian CODJIA) : administre la plateforme numerique officielle, garantit la securite informatique, les outils de tracabilite et l'audit des acces ;
- Le Charge du Pole Terrain : organise la logistique des collectes en nature, evalue les besoins des structures et communautes vulnerables (orphelinats, familles, centres sociaux) et supervise les remises.

Article 19 - Gratuité des fonctions : Les fonctions des membres du Bureau Executif sont strictement benevoles. Seuls les frais de mission dument justifies et prealablement approuves peuvent donner lieu a remboursement sur pieces comptables.

Article 20 - Commissariat aux Comptes : L'Assemblee Generale designe un (1) ou deux (2) Commissaires aux Comptes choisis en dehors du Bureau Executif pour un mandat de deux (2) ans. Ils verifient la regularite des comptes, la caisse, les justificatifs de dons et presentent un rapport independant a l'AGO.`,
    },
    {
      heading: "TITRE V : RESSOURCES FINANCIERES - COMPTABILITE - TRESOR PUBLIC",
      body: `Article 21 - Origine des ressources : Les ressources de la Brigade Coeur Solidaire proviennent :
1. Des cotisations hebdomadaires obligatoires des membres actifs (500 FCFA par semaine) ;
2. Des dons manuels, dons financiers par Mobile Money (MTN Mobile Money : 01 90 63 47 71 et Celtiis Cash : 01 40 14 90 74 uniquement pour le moment) et dons en nature ;
3. Des contributions issues des programmes de parrainage collectif ;
4. Des subventions publiques, appuis d'ONG ou partenariats d'entreprises conformes aux lois de la Republique du Benin ;
5. Des recettes issues d'activites de mobilisation solidaires autorisees par la loi.

Article 22 - Compte associatif et regle de la double signature : Les fonds de l'association sont deposes sur un compte officiel ouvert au nom de "BRIGADE COEUR SOLIDAIRE" aupres d'un etablissement bancaire agree en Republique du Benin ou d'un compte de depot au Tresor Public. Tout mouvement de retrait, cheque ou virement requiert obligatoirement la double signature conjointe du President et du Tresorier General (ou de la Vice-Presidente en cas d'empechement dument constate).

Article 23 - Exercice social et transparence : L'exercice social commence le 1er janvier et se termine le 31 decembre de chaque annee. Chaque don donne lieu a la delivrance d'un recu numerote. Les rapports d'activites et bilans simplifies sont publies dans la rubrique Transparence du site officiel et tenus a la disposition des autorites competentes (Prefecture, MISP, DGI, Tresor Public).`,
    },
    {
      heading: "TITRE VI : MODIFICATION DES STATUTS ET DISSOLUTION",
      body: `Article 24 - Modification des Statuts : Les presents Statuts ne peuvent etre modifies que par une Assemblee Generale Extraordinaire reunissant au moins les deux tiers (2/3) des membres actifs et statuant a la majorite des deux tiers (2/3) des suffrages exprimes. Toute modification est declaree dans les trente (30) jours aux autorites administratives competentes.

Article 25 - Dissolution : La dissolution anticipee de l'association ne peut etre prononcee que par une Assemblee Generale Extraordinaire specialement convoquee a cet effet, statuant a la majorite des deux tiers (2/3) des membres actifs presents ou representes.

Article 26 - Liquidation et devolution des biens : En cas de dissolution, l'Assemblee Generale designe un ou plusieurs liquidateurs charges de solder les engagements. En aucun cas l'actif net ne peut etre partage entre les membres. Conformement a la loi du 1er juillet 1901, l'actif net restant est integralement devolu a une structure humanitaire reconnue ou a un orphelinat partenaire (notamment l'Orphelinat La Cite des Anges d'Adovie) poursuivant un objet similaire.`,
    },
    {
      heading: "TITRE VII : DISPOSITIONS FINALES",
      body: `Article 27 - Reglement Interieur : Un Reglement Interieur elabore par le Bureau Executif et adopte par l'Assemblee Generale precise les modalites pratiques d'application des presents Statuts.

Article 28 - Formalites legales : Tous pouvoirs sont donnes au President et aux membres mandates du Bureau Executif pour accomplir les formalites de declaration a la Prefecture / Ministere de l'Interieur, d'insertion au Journal Officiel et d'immatriculation fiscale (IFU).

Article 29 - Entree en vigueur : Les presents Statuts prennent effet a compter de leur adoption par l'Assemblee Generale Constitutive.

Fait et adopte a Abomey-Calavi (Republique du Benin), le [Jour / Mois / Annee a completer].

Le President & Initiateur :                         La Vice-Presidente :
AFFO Abdul-Shafik                                   AWUTEY Kafuy
(Signature precedee de "Lu et approuve")            (Signature precedee de "Lu et approuve")`,
    },
  ];

  // =========================================================================
  // 2. PROCES-VERBAL COMPLET DE L'AG CONSTITUTIVE & BUREAU EXECUTIF
  // =========================================================================
  const pvSections = [
    {
      heading: "NOTE PREALABLE IMPORTANTE — MODELE PREPARATOIRE (AUCUNE AG TENUE A CE JOUR)",
      body: `ATTENTION : Le present document constitue un MODELE PREPARATOIRE OFFICIEL etabli en amont de l'Assemblee Generale Constitutive de la Brigade Coeur Solidaire. Aucune Assemblee Generale n'ayant encore ete tenue a ce jour, les champs entre crochets [ ... ] devront etre completes, votes et signes le jour effectif de la reunion constitutive afin de constituer le dossier de depot a la Prefecture / MISP et au Tresor Public.`,
    },
    {
      heading: "PROCES-VERBAL DE L'ASSEMBLEE GENERALE CONSTITUTIVE (TRAME A COMPLETER LE JOUR DE L'AG)",
      body: `L'an deux mille vingt-six (2026), le [Jour et Mois a completer], a [Heure de debut] heures precises, les membres fondateurs et sympathisants engages de l'association humanitaire en constitution denommee "BRIGADE COEUR SOLIDAIRE" (sigle : BCS) se sont reunis en Assemblee Generale Constitutive a Abomey-Calavi, Quartier [Adresse exacte a completer], Departement de l'Atlantique, Republique du Benin.

Il a ete etabli une feuille de presence emargee par chaque participant entrant en seance et annexee au present proces-verbal.

Apres verification de la feuille de presence, l'Assemblee constate que les membres fondateurs reunis atteignent le quorum requis pour deliberer valablement.

D'un commun accord, l'Assemblee designe :
- En qualite de President de seance : Monsieur AFFO Abdul-Shafik ;
- En qualite de Secretaire de seance : Madame / Monsieur [Nom complet du Secretaire de seance].`,
    },
    {
      heading: "ORDRE DU JOUR OFFICIEL",
      body: `Le President de seance ouvre la reunion, remercie les participants pour leur mobilisation citoyenne et donne lecture de l'ordre du jour suivant, adopte a l'unanimite :

1. Expose des motifs et decision officielle de creation de l'association "Brigade Coeur Solidaire" (BCS) ;
2. Lecture, discussion et adoption article par article des Statuts de l'association ;
3. Lecture, discussion et adoption du Reglement Interieur (incluant la cotisation hebdomadaire de 500 FCFA) ;
4. Election et installation officielle des membres du premier Bureau Executif ;
5. Validation officielle du bilan de l'action inaugurale realisee le 22 novembre 2026 a l'Orphelinat La Cite des Anges (Adovie) ;
6. Mandat officiel pour les formalites administratives, fiscales (IFU), bancaires et aupres du Tresor Public.`,
    },
    {
      heading: "COMPTE-RENDU DES DELIBERATIONS ET RESOLUTIONS ADOPTEES",
      body: `Resolution 1 - Creation officielle de l'association :
Apres expose de la vision fondatrice par Monsieur AFFO Abdul-Shafik visant a structurer une jeunesse solidaire, transparente et active sur le terrain au profit des enfants vulnerables, l'Assemblee decide a l'unanimite la creation officielle de l'association humanitaire a but non lucratif denommee "BRIGADE COEUR SOLIDAIRE" (BCS), regie par la loi du 1er juillet 1901 applicable en Republique du Benin.
Vote : Adoptee a l'unanimite des membres presents.

Resolution 2 - Adoption des Statuts :
Le Secretaire de seance donne lecture integrale des vingt-neuf (29) articles composant les sept (7) titres du projet de Statuts. Apres echanges et precisions, notamment sur le siege social, la regle de double signature financiere et la devolution des biens en cas de dissolution, les Statuts sont adoptes sans reserve.
Vote : Adoptee a l'unanimite.

Resolution 3 - Adoption du Reglement Interieur et de la cotisation hebdomadaire :
L'Assemblee examine le Reglement Interieur en huit (8) chapitres et vingt-huit (28) articles. Elle consacre notamment l'obligation pour chaque membre actif benevole de verser une cotisation hebdomadaire de cinq cents (500) francs CFA, tracee nominativement par le Tresorier sur la plateforme numerique de la Brigade, ainsi que le strict respect de la protection de l'enfance.
Vote : Adoptee a l'unanimite.

Resolution 4 - Election du premier Bureau Executif (mandat de 2 ans) :
A l'issue de l'appel a candidatures et du scrutin, sont elus membres du premier Bureau Executif de la Brigade Coeur Solidaire :
- President & Initiateur : Monsieur AFFO Abdul-Shafik
- Vice-Presidente : Madame AWUTEY Kafuy
- Porte-Parole & Chargee de Communication : Madame AWUTEY Chadia
- Charge du Pole Innovation & Digital : Monsieur Brian CODJIA
- Tresorier General : [Nom complet a completer / ou AWUTEY Kafuy par interim]
- Charge du Pole Administration (Secretaire General) : [Nom complet a completer]
- Charge du Pole Terrain & Logistique : [Nom complet a completer]
Tous les membres elus declarent accepter leurs fonctions et s'engagent a les exercer a titre strictement benevole et dans le respect des Statuts.
Vote : Adoptee a l'unanimite.

Resolution 5 - Validation de l'action fondatrice du 22 novembre 2026 :
L'Assemblee prend acte et approuve le compte-rendu de la premiere remise officielle de dons (vivres, vetements, fournitures scolaires et produits d'hygiene) effectuee le 22 novembre 2026 au profit d'environ vingt-cinq (25) enfants de l'Orphelinat La Cite des Anges a Adovie, en partenariat avec la Brigade des Jeunes de Womey et sous autorisations ecrites de Madame SOMADON Hortense.
Vote : Adoptee a l'unanimite.

Resolution 6 - Pouvoirs et mandat pour les formalites legales et le Tresor Public :
L'Assemblee Generale confere expressément tous pouvoirs au President (AFFO Abdul-Shafik), a la Vice-Presidente (AWUTEY Kafuy) et au Tresorier General pour :
- Deposer le dossier complet de declaration aupres de la Prefecture / Ministere de l'Interieur et de la Securite Publique (MISP) ;
- Proceder a la publication au Journal Officiel de la Republique du Benin et acquitter les droits correspondants sur quittance du Tresor Public ;
- Solliciter l'Identifiant Fiscal Unique (IFU) aupres de la Direction Generale des Impots (DGI) ;
- Ouvrir tout compte bancaire ou compte au Tresor Public au nom de la Brigade Coeur Solidaire fonctionnant sous double signature (President + Tresorier).
Vote : Adoptee a l'unanimite.`,
    },
    {
      heading: "CLOTURE DE LA SEANCE ET SIGNATURES",
      body: `L'ordre du jour etant integralement epuise et plus personne ne demandant la parole, le President de seance leve la seance a [Heure de fin] heures.

De tout ce qui precede, il a ete dresse le present proces-verbal en quatre (4) exemplaires originaux pour servir et valoir ce que de droit.

Fait a Abomey-Calavi, le [Date a completer] 2026.

Le President de seance :                            Le Secretaire de seance :
AFFO Abdul-Shafik                                   [Nom complet et Signature]`,
    },
    {
      heading: "ANNEXE 1 : LISTE NOMINATIVE DU BUREAU EXECUTIF (A COMPLETER POUR LA PREFECTURE)",
      body: `1. AFFO Abdul-Shafik | President & Initiateur | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
2. AWUTEY Kafuy | Vice-Presidente | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
3. AWUTEY Chadia | Porte-Parole & Communication | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
4. Brian CODJIA | Charge du Pole Innovation | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
5. [Nom complet] | Tresorier General | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
6. [Nom complet] | Charge du Pole Administration (SG) | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]
7. [Nom complet] | Charge du Pole Terrain | Profession : [A completer] | Domicile : [A completer] | Tel : [A completer]

ANNEXE 2 : FEUILLE DE PRESENCE DE L'ASSEMBLEE CONSTITUTIVE
Nom et Prenoms ................................. | Contact .................. | Signature .................
1. AFFO Abdul-Shafik ........................... | .......................... | ...........................
2. AWUTEY Kafuy ................................ | .......................... | ...........................
3. AWUTEY Chadia ............................... | .......................... | ...........................
4. Brian CODJIA ................................ | .......................... | ...........................
5. ............................................. | .......................... | ...........................
6. ............................................. | .......................... | ...........................`,
    },
  ];

  // =========================================================================
  // 3. REGLEMENT INTERIEUR EXHAUSTIF (8 CHAPITRES, 28 ARTICLES)
  // =========================================================================
  const reglementSections = [
    {
      heading: "CHAPITRE I : DISPOSITIONS GENERALES ET VALEURS",
      body: `Article 1 - Objet : Le present Reglement Interieur a pour objet de preciser et de completer les Statuts de l'association "BRIGADE COEUR SOLIDAIRE" (BCS). Il s'impose a tous les membres fondateurs, actifs, benevoles et dirigeants des leur adhesion.

Article 2 - Valeurs fondamentales : Chaque membre s'engage a incarner au quotidien les cinq (5) valeurs cardinales de la Brigade : Humanite, Transparence absolue, Dignité des beneficiaires, Neutralite (politique et religieuse) et Esprit de solidarite.

Article 3 - Utilisation du nom et du logo : Le nom, le logo officiel et les supports de communication de la Brigade Coeur Solidaire ne peuvent etre utilises qu'a des fins strictement conformes a son objet social et apres validation du Bureau Executif.`,
    },
    {
      heading: "CHAPITRE II : CHARTE ETHIQUE, PROTECTION DE L'ENFANCE ET DROIT A L'IMAGE",
      body: `Article 4 - Protection de l'enfance : La protection physique, morale et psychologique des enfants rencontres lors des missions est une priorite absolue. Tout geste, propos ou comportement inapproprie envers un mineur entraine une radiation immediate et, le cas echeant, un signalement aux autorites competentes.

Article 5 - Autorisations ecrites prealables : Aucune collecte au nom d'un orphelinat ou d'une structure beneficiaire ne peut etre lancee sans l'obtention prealable d'une attestation ecrite d'autorisation signee par la Direction de la structure concernee (a l'exemple des attestations delivrees le 23 octobre 2026 par Madame SOMADON Hortense pour l'Orphelinat La Cite des Anges).

Article 6 - Droit a l'image et dignite : Les photographies et videos realisees sur le terrain doivent toujours presenter les enfants et les familles dans la dignite, sans misererabilisme ni exposition de leur vulnerabilite. Aucune image individuelle ne peut etre publiee sans l'accord des responsables legaux de la structure. Les programmes de parrainage sont strictement collectifs (par programme : education, nutrition, hygiene) et non centres sur l'exploitation de profils individuels d'enfants.`,
    },
    {
      heading: "CHAPITRE III : ADHESION, INTEGRATION ET STATUT DU BENEVOLE",
      body: `Article 7 - Procedure d'integration : Toute personne souhaitant devenir membre benevole remplit le formulaire officiel de candidature, prend connaissance des Statuts et du present Reglement Interieur, et passe un entretien d'accueil avec le Pole Administration ou le responsable du pole vise.

Article 8 - Periode d'observation : Tout nouveau membre benevole observe une periode d'integration d'un (1) mois au cours de laquelle il participe aux reunions de son pole et s'acquitte de sa cotisation hebdomadaire de 500 FCFA avant sa confirmation definitive.

Article 9 - Confidentialite : Les membres ayant acces aux donnees personnelles des donateurs, des benevoles ou des structures partenaires (numeros de telephone, localisations pour les dons en nature, adresses) sont tenus a une stricte obligation de confidentialite conformement au Code du Numerique de la Republique du Benin.`,
    },
    {
      heading: "CHAPITRE IV : COTISATION HEBDOMADAIRE OBLIGATOIRE (500 FCFA / SEMAINE)",
      body: `Article 10 - Principe et montant : Tout membre actif benevole de la Brigade Coeur Solidaire s'engage personnellement a verser chaque semaine une cotisation solidaire de cinq cents (500) francs CFA (soit environ 2 000 FCFA par mois).

Article 11 - Moyens de reglement : Les cotisations sont versees exclusivement sur les numeros officiels Mobile Money de l'association (MTN Mobile Money : 01 90 63 47 71 ou Celtiis Cash : 01 40 14 90 74) ou remises en main propre au Tresorier contre enregistrement immediat dans le tableau de bord de tresorerie.

Article 12 - Suivi nominatif et transparence : Le Tresorier tient a jour le registre numerique des cotisations indiquant pour chaque membre : son nom, son pole, le nombre de semaines reglees et le montant cumule verse. Un recapitulatif global des cotisations encaissees est communique mensuellement au Bureau Executif.

Article 13 - Retards et solidarite interne : Tout membre rencontrant une difficulte financiere ponctuelle en informe discretement le Tresorier ou le President afin d'amenager un echelonnement. En revanche, un defaut injustifie de cotisation pendant plus de six (6) semaines consecutives suspend temporairement le droit de vote en Assemblee Generale jusqu'a regularisation.`,
    },
    {
      heading: "CHAPITRE V : GESTION DES DONS FINANCIERS ET DES DONS EN NATURE",
      body: `Article 14 - Dons financiers : Tous les dons financiers sont collectes exclusivement via les numeros officiels MTN Mobile Money (01 90 63 47 71) et Celtiis Cash (01 40 14 90 74) ou sur le futur compte bancaire / Tresor Public de l'association. Aucun membre n'est autorise a recevoir un don sur un compte personnel sans mandat ecrit prealable du President et du Tresorier.

Article 15 - Delivrance de recus : Chaque don enregistre sur la plateforme genere un recu numerote officiel au format PDF (reference BCS-AAAA-XXXX). Les justificatifs d'achats (factures de vivres, fournitures scolaires, kits d'hygiene) sont obligatoirement conserves et archives par le Tresorier.

Article 16 - Protocole des dons en nature : Pour tout don en nature (vivres, vetements, cahiers, produits d'hygiene), le donateur renseigne la nature des biens, son numero de telephone et sa localisation exacte. Le Pole Administration et le Pole Terrain coordonnent la recuperation, etablissent un bordereau d'inventaire et veillent a la remise integrale aux beneficiaires.

Article 17 - Validation des depenses : Toute depense superieure a dix mille (10 000) francs CFA necessite l'approbation prealable conjointe du President et du Tresorier. Les achats sont effectues de preference par un binome de membres afin d'assurer la transparence des prix.`,
    },
    {
      heading: "CHAPITRE VI : ORGANISATION ET ATTRIBUTIONS DES POLES OPERATIONNELS",
      body: `Article 18 - Pole Administration : Dirige par le Charge d'Administration (Secretaire General), il assure la tenue des proces-verbaux, le suivi du dossier de regularisation administrative, la mise a jour reguliere des actions communautaires et des chiffres officiels sur la plateforme, ainsi que la coordination des candidatures benevoles et des collectes de dons en nature.

Article 19 - Pole Tresorerie & Finances : Dirige par le Tresorier General, il encaisse et suit les cotisations hebdomadaires de 500 FCFA, enregistre les depots Mobile Money (MTN, Moov, Celtiis), suit les parrainages, produit les exports comptables CSV/Excel et prepare les bilans financiers soumis au Commissariat aux Comptes et a l'Assemblee Generale.

Article 20 - Pole Innovation & Digital : Dirige par le Charge du Pole Innovation (Brian CODJIA), il developpe et maintient la plateforme web officielle, securise l'acces prive du portail du Bureau Executif, gere les droits d'acces par role (RBAC), veille a la sauvegarde des donnees et supervise le journal d'audit technique.

Article 21 - Pole Communication & Medias : Dirige par la Porte-Parole (AWUTEY Chadia), il anime les comptes officiels TikTok, Facebook et futurs reseaux (LinkedIn), redige les articles d'actualites, modere les commentaires publics et assure les relations avec la presse locale.

Article 22 - Pole Terrain & Logistique : Il identifie les besoins prioritaires des structures et couches vulnerables accompagnees (orphelinats, familles en precarite, personnes agees, centres communautaires), organise le tri et le conditionnement des dons en nature, planifie les deplacements et encadre le bon deroulement des remises officielles.`,
    },
    {
      heading: "CHAPITRE VII : REUNIONS, DECISIONS ET REPRESENTATION",
      body: `Article 23 - Reunions du Bureau Executif : Le Bureau Executif se reunit au moins une (1) fois par mois en presentiel ou en visioconference. Les decisions sont prises par consensus ou, a defaut, a la majorite simple ; en cas de partage des voix, celle du President est preponderante.

Article 24 - Reunions generales des membres : Une reunion de coordination ouverte a tous les membres benevoles est organisee avant et apres chaque grande action terrain pour preparer la logistique puis dresser un bilan transparent.

Article 25 - Prise de parole publique : Seuls le President, la Vice-Presidente et la Porte-Parole (ou tout membre expressement mandate) sont habilites a s'exprimer officiellement au nom de la Brigade Coeur Solidaire dans les medias ou aupres des autorites.`,
    },
    {
      heading: "CHAPITRE VIII : REGIME DISCIPLINAIRE ET REVISION",
      body: `Article 26 - Fautes disciplinaires : Constituent notamment des fautes graves : tout detournement ou mauvaise gestion de fonds ou de biens collectes, le manquement a la protection de l'enfance, la diffamation ou le denigrement public de l'association, et l'usage abusif du nom de la Brigade a des fins personnelles ou politiques.

Article 27 - Echelle des sanctions et droits de la defense : Selon la gravite des faits, le Bureau Executif peut prononcer : (1) un rappel a l'ordre fraternel, (2) un avertissement ecrit, (3) une suspension temporaire de 1 a 6 mois, ou (4) la radiation definitive. Aucune sanction grave (suspension ou radiation) ne peut etre prononcee sans que le membre concerne ait ete entendu et mis en mesure de presenter sa defense.

Article 28 - Adoption et revision : Le present Reglement Interieur entre en vigueur des son adoption par l'Assemblee Generale Constitutive. Il peut etre modifie par l'Assemblee Generale Ordinaire sur proposition du Bureau Executif.

Adopte a Abomey-Calavi (Republique du Benin), le [Date a completer] 2026.

Le President & Initiateur :                         Le Tresorier General :
AFFO Abdul-Shafik                                   [Nom complet et Signature]`,
    },
  ];

  const p1 = await renderPdf(
    path.join(pubDir, "statuts_brigade_coeur_solidaire.pdf"),
    "PROJET DE STATUTS — Association Brigade Coeur Solidaire",
    "Loi du 1er juillet 1901 (Benin) — 7 Titres, 29 Articles — Pret a adoption lors de la future AG Constitutive",
    statutsSections
  );
  const p2 = await renderPdf(
    path.join(pubDir, "pv_bureau_executif_brigade_coeur_solidaire.pdf"),
    "MODELE DE PROCES-VERBAL D'AG CONSTITUTIVE (A REMPLIR LE JOUR DE L'AG)",
    "Document preparatoire (aucune AG tenue a ce jour) — 6 Resolutions & Annexes Prefecture / Tresor Public",
    pvSections
  );
  const p3 = await renderPdf(
    path.join(pubDir, "reglement_interieur_brigade_coeur_solidaire.pdf"),
    "PROJET DE REGLEMENT INTERIEUR — Brigade Coeur Solidaire",
    "8 Chapitres, 28 Articles — Pret a adoption en AG — 10 Roles, Cotisation 500 FCFA/sem., MTN & Celtiis",
    reglementSections
  );

  const toMd = (title: string, secs: { heading: string; body: string }[]) =>
    `# ${title}\n\n` + secs.map((s) => `## ${s.heading}\n\n${s.body}\n`).join("\n");

  fs.writeFileSync(
    path.join(mdDir, "statuts_brigade_coeur_solidaire.md"),
    toMd("Statuts Officiels de l'Association Brigade Cœur Solidaire (29 Articles)", statutsSections)
  );
  fs.writeFileSync(
    path.join(mdDir, "pv_bureau_executif_brigade_coeur_solidaire.md"),
    toMd("Procès-Verbal de l'Assemblée Générale Constitutive & du Bureau Exécutif", pvSections)
  );
  fs.writeFileSync(
    path.join(mdDir, "reglement_interieur_brigade_coeur_solidaire.md"),
    toMd("Règlement Intérieur Complet — Brigade Cœur Solidaire (28 Articles)", reglementSections)
  );

  console.log(`Generated exhaustive legal PDFs: Statuts (${p1} pages), PV (${p2} pages), Reglement Interieur (${p3} pages).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
