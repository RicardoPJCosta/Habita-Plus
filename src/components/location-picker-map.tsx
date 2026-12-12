"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

interface FocusArea {
  lat: number;
  lng: number;
  zoom: number;
}

interface Props {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  onAddress?: (address: string) => void;
  onParish?: (parish: string, municipality: string) => void;
  focusArea?: FocusArea | null;
}

const DEFAULT_CENTER: [number, number] = [38.716, -9.139]; // Lisboa
const DEFAULT_ZOOM = 13;

export default function LocationPickerMap({ lat, lng, onChange, onAddress, onParish, focusArea }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  // Keep a ref so the map init useEffect (empty deps) can read the latest focusArea
  const focusAreaRef = useRef(focusArea);
  focusAreaRef.current = focusArea;

  async function reverseGeocode(rlat: number, rlng: number) {
    if (!onAddress && !onParish) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${rlat}&lon=${rlng}&format=json&addressdetails=1`,
        { headers: { "Accept-Language": "pt" } }
      );
      if (!res.ok) return;
      const data = await res.json();
      const a = data.address ?? {};
      if (onAddress) {
        // Build a human-readable address from Nominatim parts
        const parts = [
          a.road && a.house_number ? `${a.road} ${a.house_number}` : a.road,
          a.suburb ?? a.neighbourhood ?? a.quarter,
          a.city ?? a.town ?? a.village ?? a.municipality,
          a.postcode,
        ].filter(Boolean);
        if (parts.length) onAddress(parts.join(", "));
      }
      if (onParish) {
        const parish = a.city_district ?? a.suburb ?? a.quarter ?? a.neighbourhood ?? "";
        const municipality = a.city ?? a.town ?? a.village ?? a.county ?? "";
        if (parish || municipality) onParish(parish, municipality);
      }
    } catch {
      // silently ignore — user can still type manually
    }
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    import("leaflet").then((L) => {
      // Guard against Strict Mode double-invocation: Leaflet leaves _leaflet_id on the DOM
      // even after map.remove(), so we must clear it before re-initialising.
      if ((containerRef.current as HTMLElement & { _leaflet_id?: number })._leaflet_id) {
        return;
      }

      // Fix default icon paths broken by webpack
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;

      const pinIcon = L.divIcon({
        className: "",
        html: `<div style="
          width:32px;height:32px;border-radius:50% 50% 50% 0;
          background:#2563eb;border:3px solid white;
          box-shadow:0 2px 8px rgba(0,0,0,0.35);
          transform:rotate(-45deg)
        "></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const initialCenter: [number, number] =
        lat != null && lng != null ? [lat, lng] :
        focusAreaRef.current != null ? [focusAreaRef.current.lat, focusAreaRef.current.lng] :
        DEFAULT_CENTER;
      const initialZoom = lat != null ? 16 : focusAreaRef.current != null ? focusAreaRef.current.zoom : DEFAULT_ZOOM;

      const map = L.map(containerRef.current!).setView(initialCenter, initialZoom);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Place existing marker if coords already known
      if (lat != null && lng != null) {
        markerRef.current = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);
        markerRef.current.on("dragend", () => {
          const pos = markerRef.current!.getLatLng();
          onChange(pos.lat, pos.lng);
          reverseGeocode(pos.lat, pos.lng);
        });
      }

      // Click to place / move marker
      map.on("click", (e) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([clickLat, clickLng]);
        } else {
          markerRef.current = L.marker([clickLat, clickLng], {
            icon: pinIcon,
            draggable: true,
          }).addTo(map);
          markerRef.current.on("dragend", () => {
            const pos = markerRef.current!.getLatLng();
            onChange(pos.lat, pos.lng);
            reverseGeocode(pos.lat, pos.lng);
          });
        }
        onChange(clickLat, clickLng);
        reverseGeocode(clickLat, clickLng);
      });

      // Auto-center on user location if no pin yet
      if (lat == null) {
        map.locate({ setView: true, maxZoom: 15 });
        map.on("locationfound", (e) => {
          map.setView(e.latlng, 15);
        });
      }
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to area whenever focusArea changes (user picks a different freguesia)
  useEffect(() => {
    if (!focusArea || !mapRef.current) return;
    mapRef.current.flyTo([focusArea.lat, focusArea.lng], focusArea.zoom, { duration: 1.2 });
  }, [focusArea]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl overflow-hidden border border-gray-200"
      style={{ height: 320 }}
    />
  );
}
