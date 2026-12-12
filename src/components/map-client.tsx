"use client";

import { useEffect, useRef } from "react";
import type { SupportLocation } from "@/lib/types";
import "leaflet/dist/leaflet.css";

const LOCATION_COLORS: Record<string, string> = {
  refeitorio: "#f97316",
  abrigo: "#3b82f6",
  associacao: "#22c55e",
  gabinete: "#a855f7",
  saude: "#ef4444",
  outro: "#6b7280",
};

const LOCATION_LABELS: Record<string, string> = {
  refeitorio: "Refeitório",
  abrigo: "Abrigo",
  associacao: "Associação",
  gabinete: "Gabinete Social",
  saude: "Saúde",
  outro: "Outro",
};

interface Props {
  locations: SupportLocation[];
  center: [number, number];
}

export default function MapClient({ locations, center }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    // Leaflet must only run in the browser
    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      // Fix default icon paths broken by webpack
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current!).setView(center, 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Add location markers
      locations.forEach((loc) => {
        const color = LOCATION_COLORS[loc.type] ?? "#6b7280";
        const icon = L.divIcon({
          className: "",
          html: `<div style="
            width:32px;height:32px;border-radius:50% 50% 50% 0;
            background:${color};border:3px solid white;
            box-shadow:0 2px 8px rgba(0,0,0,0.3);
            transform:rotate(-45deg)
          "></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });

        const popup = L.popup({ maxWidth: 280 }).setContent(`
          <div style="font-family:sans-serif;padding:4px">
            <div style="font-weight:700;font-size:14px;margin-bottom:4px">${loc.name}</div>
            <div style="display:inline-block;background:${color}22;color:${color};border-radius:999px;padding:2px 8px;font-size:11px;font-weight:600;margin-bottom:8px">
              ${LOCATION_LABELS[loc.type] ?? "Outro"}
            </div>
            ${loc.address ? `<div style="font-size:12px;color:#666;margin-bottom:4px">📍 ${loc.address}</div>` : ""}
            ${loc.phone ? `<div style="font-size:12px;color:#666;margin-bottom:4px">📞 <a href="tel:${loc.phone}" style="color:#ea580c">${loc.phone}</a></div>` : ""}
            ${loc.email ? `<div style="font-size:12px;color:#666;margin-bottom:4px">✉️ <a href="mailto:${loc.email}" style="color:#ea580c">${loc.email}</a></div>` : ""}
            ${loc.website ? `<div style="font-size:12px;margin-top:6px"><a href="${loc.website}" target="_blank" style="color:#ea580c;text-decoration:underline">Ver website</a></div>` : ""}
            ${loc.services_pt?.length ? `<div style="font-size:11px;color:#888;margin-top:6px">${loc.services_pt.join(" · ")}</div>` : ""}
          </div>
        `);

        L.marker([loc.lat, loc.lng], { icon }).bindPopup(popup).addTo(map);
      });

      // Try to geolocate the user
      map.locate({ setView: false, maxZoom: 14 });
      map.on("locationfound", (e) => {
        L.circle(e.latlng, { radius: e.accuracy / 2, color: "#f97316", fillOpacity: 0.1 }).addTo(map);
        L.marker(e.latlng, {
          icon: L.divIcon({
            className: "",
            html: `<div style="width:14px;height:14px;border-radius:50%;background:#f97316;border:3px solid white;box-shadow:0 0 0 3px #f9731640"></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          }),
        }).addTo(map).bindPopup("A tua localização").openPopup();
        map.setView(e.latlng, 14);
      });
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
