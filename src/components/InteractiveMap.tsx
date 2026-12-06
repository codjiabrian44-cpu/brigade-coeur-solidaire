"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export interface MapMarker {
  id: string;
  title: string;
  location: string;
  lat: number;
  lng: number;
  beneficiaries?: number;
}

export function InteractiveMap({ markers }: { markers: MapMarker[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapInstance: import("leaflet").Map | null = null;
    let mounted = true;

    async function init() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current) return;

      const center: [number, number] =
        markers.length > 0 ? [markers[0].lat, markers[0].lng] : [6.4582, 2.3418];

      mapInstance = L.map(containerRef.current, {
        center,
        zoom: 12,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapInstance);

      markers.forEach((m) => {
        const marker = L.circleMarker([m.lat, m.lng], {
          radius: 10,
          fillColor: "#D95338",
          color: "#1B4D3E",
          weight: 3,
          opacity: 1,
          fillOpacity: 0.9,
        }).addTo(mapInstance!);

        marker.bindPopup(
          `<div style="font-family:sans-serif;min-width:180px">
            <strong style="color:#1B4D3E">${m.title}</strong><br/>
            <span style="font-size:12px;color:#555">${m.location}</span>
            ${m.beneficiaries ? `<br/><span style="font-size:12px;font-weight:600;color:#D95338">${m.beneficiaries} bénéficiaires</span>` : ""}
          </div>`
        );
      });
    }

    init();

    return () => {
      mounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [markers]);

  return (
    <div
      ref={containerRef}
      className="h-[360px] w-full rounded-2xl border border-stone-200 dark:border-emerald-900/60"
      aria-label="Carte interactive des zones d'intervention"
    />
  );
}
