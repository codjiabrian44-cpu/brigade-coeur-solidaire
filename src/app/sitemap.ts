import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://brigade-coeur-solidaire.vercel.app"
  ).replace(/\/$/, "");

  const routes = [
    "",
    "/qui-sommes-nous",
    "/actions",
    "/faire-un-don",
    "/parrainage",
    "/benevolat",
    "/actualites",
    "/evenements",
    "/partenaires",
    "/transparence",
    "/galerie",
    "/contact",
    "/faq",
    "/mentions-legales",
    "/politique-confidentialite",
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/actualites" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/faire-un-don" ? 0.9 : 0.7,
  }));
}
