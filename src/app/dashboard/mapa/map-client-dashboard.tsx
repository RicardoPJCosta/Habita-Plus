"use client";

import { useEffect, useRef } from "react";
import type { Report } from "@/lib/types";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const SEVERITY_COLORS = ["", "#22c55e", "#f97316", "#ef4444"];

interface Props {
  reports: Partial<Report>[];
  initialView?: { lat: number; lng: number; zoom: number };
}

export default function MapClientDashboard({ reports, initialView }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    (async () => {
      const leafletModule = await import("leaflet");
      const L = leafletModule.default;
      // leaflet.markercluster requires L to be a global before it loads
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).L = L;
      await import("leaflet.markercluster");
      if (cancelled || !containerRef.current || mapRef.current) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const defaultCenter: [number, number] = initialView
        ? [initialView.lat, initialView.lng]
        : [38.7223, -9.1393];
      const defaultZoom = initialView?.zoom ?? 12;
      const map = L.map(containerRef.current!).setView(defaultCenter, defaultZoom);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cluster = (L as any).markerClusterGroup({ maxClusterRadius: 40 });

      reports.forEach((r) => {
        if (!r.lat || !r.lng) return;
        const color = SEVERITY_COLORS[r.severity_level ?? 2];
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:20px;height:20px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const popup = L.popup({ maxWidth: 220 }).setContent(`
          <div style="font-family:sans-serif;padding:4px">
            <div style="font-weight:700;font-size:13px;margin-bottom:4px">${r.reference_id ?? r.id?.slice(0, 8)}</div>
            <div style="font-size:11px;color:#666">${r.category ?? ""}</div>
            <div style="font-size:11px;color:#666;margin-top:2px">Gravidade: ${["", "Baixa", "Média", "Alta"][r.severity_level ?? 2]}</div>
            <div style="font-size:11px;color:#666;margin-top:2px">Estado: ${r.status ?? ""}</div>
          </div>
        `);

        cluster.addLayer(L.marker([r.lat, r.lng], { icon }).bindPopup(popup));
      });

      map.addLayer(cluster);

      // Fit bounds if we have markers and no initialView was provided
      const withCoords = reports.filter((r) => r.lat && r.lng);
      if (!initialView && withCoords.length > 1) {
        const bounds = L.latLngBounds(withCoords.map((r) => [r.lat!, r.lng!]));
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
