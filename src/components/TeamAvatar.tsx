"use client";

import React, { useEffect, useState } from "react";

let cachedPhotos: Record<string, string> | null = null;
let inflight: Promise<Record<string, string>> | null = null;

function loadTeamPhotos(): Promise<Record<string, string>> {
  if (cachedPhotos) return Promise.resolve(cachedPhotos);
  if (!inflight) {
    inflight = fetch("/api/team-photos")
      .then((r) => (r.ok ? r.json() : { photos: {} }))
      .then((j) => {
        cachedPhotos = j.photos || {};
        return cachedPhotos!;
      })
      .catch(() => {
        cachedPhotos = {};
        return {};
      });
  }
  return inflight;
}

export function TeamAvatar({
  slug,
  name,
  initials,
  size = "md",
}: {
  slug: string;
  name: string;
  initials: string;
  size?: "sm" | "md";
}) {
  const [src, setSrc] = useState<string | null>(cachedPhotos?.[slug] || null);

  useEffect(() => {
    let mounted = true;
    loadTeamPhotos().then((map) => {
      if (mounted && map[slug]) setSrc(map[slug]);
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const dim = size === "sm" ? "h-11 w-11 text-xs" : "h-14 w-14 text-sm";

  if (src) {
    return (
      <img
        src={src}
        alt={`Portrait de ${name} — Brigade Cœur Solidaire`}
        className={`${dim} rounded-full border hairline object-cover object-top`}
      />
    );
  }

  return (
    <div
      className={`${dim} flex items-center justify-center rounded-full bg-[#0E0E10] font-display font-semibold text-white dark:bg-white dark:text-[#0E0E10]`}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
