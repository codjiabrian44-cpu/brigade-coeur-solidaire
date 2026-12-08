import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Resetting & seeding authentic Brigade Cœur Solidaire data...");

  // Clear previously seeded mock records so only 100% authentic data remains
  await prisma.comment.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.action.deleteMany();
  await prisma.article.deleteMany();
  await prisma.event.deleteMany();
  await prisma.auditLog.deleteMany();

  // 0. Site Settings singleton (editable from President / Innovation / Administration dashboards)
  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      childrenSupported: 25,
      actionsCompleted: 1,
      activeVolunteers: 4,
      officialDocsCount: 5,
      mtnNumber: "",
      moovNumber: "",
      celtiisNumber: "",
    },
  });

  // 1. Founding Leadership Admin Accounts (RBAC)
  const adminPassword = await bcrypt.hash("Solidarite2026!", 10);
  const users = [
    {
      email: "president@brigadecoeursolidaire.org",
      name: "AFFO Abdul-Shafik",
      role: "PRESIDENT",
      passwordHash: adminPassword,
    },
    {
      email: "innovation@brigadecoeursolidaire.org",
      name: "Brian CODJIA",
      role: "INNOVATION",
      passwordHash: adminPassword,
    },
    {
      email: "communication@brigadecoeursolidaire.org",
      name: "AWUTEY Chadia",
      role: "COMMUNICATION",
      passwordHash: adminPassword,
    },
    {
      email: "vice-presidente@brigadecoeursolidaire.org",
      name: "AWUTEY Kafuy",
      role: "TREASURER",
      passwordHash: adminPassword,
    },
    {
      email: "tresorier@brigadecoeursolidaire.org",
      name: "Trésorier — Brigade Cœur Solidaire",
      role: "TREASURER",
      passwordHash: adminPassword,
    },
    {
      email: "administration@brigadecoeursolidaire.org",
      name: "Chargé Pôle Administration",
      role: "ADMINISTRATION",
      passwordHash: adminPassword,
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role },
      create: u,
    });
  }

  // 2. Authentic First Action: Nov 22, 2026 — Orphelinat La Cité des Anges (Adovié)
  await prisma.action.create({
    data: {
      slug: "premier-don-orphelinat-cite-des-anges-22-novembre",
      titleFr: "Premier don à l'Orphelinat La Cité des Anges",
      titleEn: "First Donation at Orphelinat La Cité des Anges",
      summaryFr:
        "Première action solidaire de la Brigade Cœur Solidaire, menée conjointement avec la Brigade des Jeunes de Womey au profit d'environ 25 enfants à Adovié.",
      summaryEn:
        "Inaugural solidarity mission of Brigade Cœur Solidaire, carried out jointly with Brigade des Jeunes de Womey for around 25 children in Adovié.",
      storyFr: `Le 22 novembre 2026 marque le premier don officiel de la Brigade Cœur Solidaire.

Suite à l'attestation d'autorisation de collecte de dons délivrée le 23 octobre 2026 par Madame SOMADON Hortense, Directrice de l'Orphelinat La Cité des Anges à Adovié (valable du 12 octobre au 12 novembre 2026), la Brigade Cœur Solidaire et la Brigade des Jeunes de Womey ont mobilisé des dons en espèces et en nature.

Les contributions réunies — vivres, vêtements, fournitures scolaires et produits d'hygiène — ont été remises aux enfants accueillis au sein de l'orphelinat (environ 25 enfants), dans un esprit de respect, de proximité et de transparence.`,
      storyEn: `November 22, 2026 marks the inaugural official donation of Brigade Cœur Solidaire.

Following the official donation drive authorization issued on October 23, 2026 by Mrs. SOMADON Hortense, Director of Orphelinat La Cité des Anges in Adovié (valid October 12 to November 12, 2026), Brigade Cœur Solidaire and Brigade des Jeunes de Womey mobilized cash and in-kind donations.

Collected goods — food staples, clothing, school supplies, and hygiene products — were handed over to around 25 children sheltered at the orphanage with dignity and full transparency.`,
      category: "ALIMENTAIRE",
      date: new Date("2026-11-22T10:00:00Z"),
      location: "Adovié, Abomey-Calavi (Bénin)",
      latitude: 6.4582,
      longitude: 2.3418,
      beneficiariesCount: 25,
      amountCollected: 0,
      goodsDistributedFr:
        "Vivres, vêtements, fournitures scolaires et produits d'hygiène",
      goodsDistributedEn:
        "Food staples, clothing, school supplies, and hygiene products",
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

  // 3. Authentic Article: First Donation Recap
  await prisma.article.create({
    data: {
      slug: "premier-don-22-novembre-orphelinat-cite-des-anges",
      titleFr: "22 novembre 2026 : notre premier don à l'Orphelinat La Cité des Anges",
      titleEn: "November 22, 2026: Our First Donation at La Cité des Anges Orphanage",
      excerptFr:
        "La Brigade Cœur Solidaire et la Brigade des Jeunes de Womey ont réalisé leur première remise de vivres, vêtements, fournitures scolaires et produits d'hygiène pour environ 25 enfants à Adovié.",
      excerptEn:
        "Brigade Cœur Solidaire and Brigade des Jeunes de Womey delivered their inaugural donation of food, clothing, school supplies, and hygiene products for around 25 children in Adovié.",
      contentFr: `Ce 22 novembre 2026, la Brigade Cœur Solidaire a concrétisé sa toute première action humanitaire à l'Orphelinat La Cité des Anges à Adovié, en collaboration avec la Brigade des Jeunes de Womey.

Environ 25 enfants ont bénéficié de cette collecte autorisée officiellement par Madame SOMADON Hortense, Directrice de l'établissement, composée de vivres, de vêtements, de fournitures scolaires et de produits d'hygiène.

Les attestations officielles signées sont consultables et téléchargeables librement dans notre rubrique Transparence.`,
      contentEn: `On November 22, 2026, Brigade Cœur Solidaire completed its very first humanitarian mission at Orphelinat La Cité des Anges in Adovié, alongside Brigade des Jeunes de Womey.

Around 25 children benefited from this officially authorized drive (approved by Director Mrs. SOMADON Hortense), delivering food staples, clothing, school supplies, and hygiene products.

Official signed authorizations are openly accessible in our Transparency section.`,
      category: "SUCCESS_STORIES",
      coverImage: "",
      authorName: "AWUTEY Chadia",
      published: true,
      publishedAt: new Date("2026-11-23T10:00:00Z"),
    },
  });

  // 4. Authentic Past Event Archive (No fake upcoming event invented)
  await prisma.event.create({
    data: {
      slug: "remise-officielle-dons-22-novembre-2026",
      titleFr: "Première remise officielle des dons — Orphelinat La Cité des Anges",
      titleEn: "Inaugural Official Donation Handover — La Cité des Anges Orphanage",
      descriptionFr:
        "Cérémonie de remise des dons (vivres, vêtements, fournitures scolaires et produits d'hygiène) menée avec la Brigade des Jeunes de Womey.",
      descriptionEn:
        "Handover ceremony of food, clothing, school supplies, and hygiene products carried out with Brigade des Jeunes de Womey.",
      programFr:
        "Accueil par la Direction de l'orphelinat • Remise des dons • Temps de partage avec les enfants",
      programEn:
        "Welcome by Orphanage Management • Donation handover • Shared moments with the children",
      date: new Date("2026-11-22T10:00:00Z"),
      location: "Orphelinat La Cité des Anges, Adovié",
      registrationRequired: false,
      capacity: 40,
      isPast: true,
      recapFr:
        "Première mission réalisée au profit d'environ 25 enfants de l'Orphelinat La Cité des Anges, en collaboration avec la Brigade des Jeunes de Womey.",
      recapEn:
        "Inaugural mission completed for around 25 children at Orphelinat La Cité des Anges, in partnership with Brigade des Jeunes de Womey.",
      coverImage: "",
    },
  });

  // 5. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      userEmail: "innovation@brigadecoeursolidaire.org",
      action: "SYSTEM_INIT",
      entity: "Platform",
      details: "Initialisation avec les données vérifiées du don du 22 novembre 2026 (Adovié).",
    },
  });

  console.log("Authentic seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
