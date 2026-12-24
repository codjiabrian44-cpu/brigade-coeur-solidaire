import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding authentic Brigade Cœur Solidaire database (10 roles + real MTN/Celtiis numbers)...");

  // 0. Site Settings singleton with REAL numbers from the Oct 11 first donation poster
  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {
      mtnNumber: "01 90 63 47 71",
      celtiisNumber: "01 40 14 90 74",
      moovNumber: "",
      officialEmail: "abdulshaf76@gmail.com",
    },
    create: {
      id: "main",
      childrenSupported: 25,
      actionsCompleted: 1,
      activeVolunteers: 4,
      officialDocsCount: 5,
      mtnNumber: "01 90 63 47 71",
      moovNumber: "",
      celtiisNumber: "01 40 14 90 74",
      officialEmail: "abdulshaf76@gmail.com",
    },
  });

  // 1. All 10 Executive & Operational Role Accounts (CTO Brian CODJIA can rename & assign anytime!)
  const defaultPassword = await bcrypt.hash("Solidarite2026!", 10);
  const roleUsers = [
    {
      email: "cto@brigadecoeursolidaire.org",
      name: "Brian CODJIA",
      role: "CTO",
      title: "CTO — Chargé du Pôle Technique & Innovation",
      passwordHash: defaultPassword,
    },
    {
      email: "president@brigadecoeursolidaire.org",
      name: "AFFO Abdul-Shafik",
      role: "PRESIDENT",
      title: "Président & Initiateur",
      phone: "01 90 63 47 71",
      passwordHash: defaultPassword,
    },
    {
      email: "vice-presidente@brigadecoeursolidaire.org",
      name: "AWUTEY Kafuy",
      role: "VICE_PRESIDENT",
      title: "Vice-Présidente & Coordination",
      passwordHash: defaultPassword,
    },
    {
      email: "communication@brigadecoeursolidaire.org",
      name: "AWUTEY Chadia",
      role: "COMMUNICATION",
      title: "Porte-Parole & Pôle Communication",
      passwordHash: defaultPassword,
    },
    {
      email: "tresorier@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Trésorier",
      role: "TREASURER",
      title: "Trésorier Général",
      passwordHash: defaultPassword,
    },
    {
      email: "administration@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Administration",
      role: "ADMINISTRATION",
      title: "Secrétaire Général / Pôle Administration",
      passwordHash: defaultPassword,
    },
    {
      email: "terrain@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Terrain",
      role: "FIELD_LOGISTICS",
      title: "Responsable Terrain & Logistique",
      passwordHash: defaultPassword,
    },
    {
      email: "partenariats@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Partenariats",
      role: "PARTNERSHIPS",
      title: "Chargé Partenariats & Mécénat",
      passwordHash: defaultPassword,
    },
    {
      email: "benevoles@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Bénévoles",
      role: "VOLUNTEER_MANAGER",
      title: "Responsable Bénévoles & Communauté",
      passwordHash: defaultPassword,
    },
    {
      email: "audit@brigadecoeursolidaire.org",
      name: "Poste à attribuer — Audit",
      role: "AUDITOR",
      title: "Commissaire aux Comptes & Conformité",
      passwordHash: defaultPassword,
    },
  ];

  // Remove old innovation@ email alias if present so Brian has a single clean CTO account, OR migrate it
  await prisma.user.deleteMany({
    where: { email: "innovation@brigadecoeursolidaire.org" },
  });

  for (const u of roleUsers) {
    // Never recreate a default role account or default password if a user already holds this role
    // (protects emails & passwords changed by the CTO from his portal across future redeploys!)
    const existingRoleHolder = await prisma.user.findFirst({
      where: { role: u.role },
    });
    if (existingRoleHolder) continue;

    await prisma.user.upsert({
      where: { email: u.email },
      update: { role: u.role, title: u.title, ...(u.phone ? { phone: u.phone } : {}) },
      create: u,
    });
  }
  // Normalize legacy placeholder names if still unmodified
  await prisma.user.updateMany({
    where: { email: "tresorier@brigadecoeursolidaire.org", name: "Trésorier — Brigade Cœur Solidaire" },
    data: { name: "Poste à attribuer — Trésorier" },
  });
  await prisma.user.updateMany({
    where: { email: "administration@brigadecoeursolidaire.org", name: "Chargé Pôle Administration" },
    data: { name: "Poste à attribuer — Administration" },
  });

  // 2. Authentic Partner Organizations (ONLY verified real partners!)
  const partnerCount = await prisma.partnerOrg.count();
  if (partnerCount === 0) {
    await prisma.partnerOrg.createMany({
      data: [
        {
          name: "Orphelinat La Cité des Anges",
          type: "ORPHELINAT",
          contactName: "Madame SOMADON Hortense (Directrice)",
          location: "Calavi-Djadjo / Adovié, Abomey-Calavi (Bénin)",
          status: "ACTIVE",
          needs: "Vivres, vêtements, fournitures scolaires, produits d'hygiène (~25 enfants)",
          notes: "Structure bénéficiaire de notre premier don officiel du 22 novembre 2026. Autorisations signées le 23 octobre 2026.",
        },
        {
          name: "Brigade des Jeunes de Womey",
          type: "ASSOCIATION",
          location: "Womey, Abomey-Calavi (Bénin)",
          status: "ACTIVE",
          needs: "Co-organisation d'actions solidaires terrain",
          notes: "Association co-organisatrice de la collecte (12 oct. – 12 nov. 2026) et de la remise à Adovié.",
        },
      ],
    });
  }

  // 3. Ensure authentic Action, Article, and Past Event exist
  await prisma.action.upsert({
    where: { slug: "premier-don-orphelinat-cite-des-anges-22-novembre" },
    update: {
      location: "Calavi-Djadjo / Adovié, Abomey-Calavi (Bénin)",
    },
    create: {
      slug: "premier-don-orphelinat-cite-des-anges-22-novembre",
      titleFr: "Premier don à l'Orphelinat La Cité des Anges",
      titleEn: "First Donation at Orphelinat La Cité des Anges",
      summaryFr:
        "Première action solidaire de la Brigade Cœur Solidaire, menée conjointement avec la Brigade des Jeunes de Womey au profit d'environ 25 enfants à Calavi-Djadjo / Adovié.",
      summaryEn:
        "Inaugural solidarity mission of Brigade Cœur Solidaire, carried out jointly with Brigade des Jeunes de Womey for around 25 children in Calavi-Djadjo / Adovié.",
      storyFr: `Le 22 novembre 2026 marque le premier don officiel de la Brigade Cœur Solidaire (« Un vêtement, un sourire »).

Suite à l'attestation d'autorisation de collecte de dons délivrée le 23 octobre 2026 par Madame SOMADON Hortense, Directrice de l'Orphelinat La Cité des Anges (Calavi-Djadjo / Adovié, valable du 12 octobre au 12 novembre 2026), la Brigade Cœur Solidaire et la Brigade des Jeunes de Womey ont mobilisé des dons en espèces (MTN & Celtiis) et en nature.

Les contributions réunies — vivres, vêtements, fournitures scolaires et produits d'hygiène — ont été remises aux enfants accueillis au sein de l'orphelinat (environ 25 enfants), dans un esprit de respect, de proximité et de transparence.`,
      storyEn: `November 22, 2026 marks the inaugural official donation of Brigade Cœur Solidaire ("Un vêtement, un sourire").

Following the official donation drive authorization issued on October 23, 2026 by Mrs. SOMADON Hortense, Director of Orphelinat La Cité des Anges (Calavi-Djadjo / Adovié), Brigade Cœur Solidaire and Brigade des Jeunes de Womey mobilized financial (MTN & Celtiis) and in-kind donations.

Collected goods — food staples, clothing, school supplies, and hygiene products — were handed over to around 25 children sheltered at the orphanage.`,
      category: "ALIMENTAIRE",
      date: new Date("2026-11-22T10:00:00Z"),
      location: "Calavi-Djadjo / Adovié, Abomey-Calavi (Bénin)",
      latitude: 6.4582,
      longitude: 2.3418,
      beneficiariesCount: 25,
      amountCollected: 0,
      goodsDistributedFr: "Vivres, vêtements, fournitures scolaires et produits d'hygiène",
      goodsDistributedEn: "Food staples, clothing, school supplies, and hygiene products",
      partnersJson: JSON.stringify([
        "Orphelinat La Cité des Anges (Mme SOMADON Hortense)",
        "Brigade des Jeunes de Womey",
      ]),
      galleryJson: JSON.stringify([
        "/media/IMG-20261122-WA0194.jpg",
        "/media/IMG-20261122-WA0154.jpg",
        "/media/IMG-20261122-WA0163.jpg",
        "/media/IMG-20261122-WA0158.jpg",
        "/media/IMG-20261122-WA0161.jpg",
        "/media/IMG-20261122-WA0167.jpg",
      ]),
      documentsJson: JSON.stringify([
        {
          titleFr: "Attestation d'autorisation de collecte de dons (23 oct. 2026)",
          titleEn: "Official Donation Drive Authorization (Oct 23, 2026)",
          url: "/documents/attestation_collecte_dons_orphelinat_cite_des_anges.pdf",
        },
        {
          titleFr: "Autorisation pour la remise officielle des dons (23 oct. 2026)",
          titleEn: "Official Handover Ceremony Authorization (Oct 23, 2026)",
          url: "/documents/autorisation_remise_officielle_dons_15_novembre_2026.pdf",
        },
      ]),
      coverImage: "/media/IMG-20261122-WA0194.jpg",
      featured: true,
      published: true,
    },
  });

  await prisma.article.upsert({
    where: { slug: "premier-don-22-novembre-orphelinat-cite-des-anges" },
    update: {},
    create: {
      slug: "premier-don-22-novembre-orphelinat-cite-des-anges",
      titleFr: "22 novembre 2026 : notre premier don à l'Orphelinat La Cité des Anges",
      titleEn: "November 22, 2026: Our First Donation at La Cité des Anges Orphanage",
      excerptFr:
        "La Brigade Cœur Solidaire et la Brigade des Jeunes de Womey ont réalisé leur première remise de vivres, vêtements, fournitures scolaires et produits d'hygiène pour environ 25 enfants.",
      excerptEn:
        "Brigade Cœur Solidaire and Brigade des Jeunes de Womey delivered their inaugural donation of food, clothing, school supplies, and hygiene products for around 25 children.",
      contentFr: `Ce 22 novembre 2026, la Brigade Cœur Solidaire a concrétisé sa toute première action humanitaire à l'Orphelinat La Cité des Anges (Calavi-Djadjo / Adovié), en collaboration avec la Brigade des Jeunes de Womey.

Environ 25 enfants ont bénéficié de cette collecte autorisée officiellement par Madame SOMADON Hortense, Directrice de l'établissement, composée de vivres, de vêtements, de fournitures scolaires et de produits d'hygiène.

Les attestations officielles signées sont consultables et téléchargeables librement dans notre rubrique Transparence.`,
      contentEn: `On November 22, 2026, Brigade Cœur Solidaire completed its very first humanitarian mission at Orphelinat La Cité des Anges (Calavi-Djadjo / Adovié), alongside Brigade des Jeunes de Womey.`,
      category: "SUCCESS_STORIES",
      coverImage: "/media/IMG-20261122-WA0194.jpg",
      authorName: "AWUTEY Chadia",
      published: true,
      publishedAt: new Date("2026-11-23T10:00:00Z"),
    },
  });

  await prisma.event.upsert({
    where: { slug: "remise-officielle-dons-22-novembre-2026" },
    update: {},
    create: {
      slug: "remise-officielle-dons-22-novembre-2026",
      titleFr: "Première remise officielle des dons — Orphelinat La Cité des Anges",
      titleEn: "Inaugural Official Donation Handover — La Cité des Anges Orphanage",
      descriptionFr:
        "Cérémonie de remise des dons (vivres, vêtements, fournitures scolaires et produits d'hygiène) menée avec la Brigade des Jeunes de Womey.",
      descriptionEn:
        "Handover ceremony of food, clothing, school supplies, and hygiene products carried out with Brigade des Jeunes de Womey.",
      programFr: "Accueil par la Direction de l'orphelinat • Remise des dons • Temps de partage avec les enfants",
      programEn: "Welcome by Orphanage Management • Donation handover • Shared moments with the children",
      date: new Date("2026-11-22T10:00:00Z"),
      location: "Orphelinat La Cité des Anges, Calavi-Djadjo / Adovié",
      registrationRequired: false,
      capacity: 40,
      isPast: true,
      recapFr:
        "Première mission réalisée au profit d'environ 25 enfants de l'Orphelinat La Cité des Anges, en collaboration avec la Brigade des Jeunes de Womey.",
      recapEn:
        "Inaugural mission completed for around 25 children at Orphelinat La Cité des Anges, in partnership with Brigade des Jeunes de Womey.",
      coverImage: "/media/IMG-20261122-WA0194.jpg",
    },
  });

  console.log("10-role authentic seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
