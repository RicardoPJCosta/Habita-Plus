"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Loader2, MapPin, AlertCircle } from "lucide-react";
import type { Parish } from "@/lib/parishes";

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  parish: Parish;
  onSelect: (lat: number, lng: number, displayName: string) => void;
  placeholder?: string;
}

export default function AddressSearch({ parish, onSelect, placeholder }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const search = useCallback(
    async (q: string) => {
      if (q.trim().length < 3) {
        setResults([]);
        setOpen(false);
        setNoResults(false);
        return;
      }
      setLoading(true);
      setNoResults(false);
      try {
        const [west, south, east, north] = parish.bbox;
        const viewbox = `${west},${north},${east},${south}`;

        function buildUrl(bounded: boolean): string {
          const url = new URL("https://nominatim.openstreetmap.org/search");
          url.searchParams.set("q", q);
          url.searchParams.set("format", "json");
          url.searchParams.set("limit", "8");
          url.searchParams.set("viewbox", viewbox);
          if (bounded) url.searchParams.set("bounded", "1");
          url.searchParams.set("countrycodes", "pt");
          url.searchParams.set("addressdetails", "1");
          return url.toString();
        }

        // Phase 1: strict search within parish bbox
        let res = await fetch(buildUrl(true), { headers: { "Accept-Language": "pt" } });
        let data: NominatimResult[] = await res.json();

        // Phase 2: if no results, retry without bounded (viewbox still hints priority)
        if (data.length === 0) {
          res = await fetch(buildUrl(false), { headers: { "Accept-Language": "pt" } });
          data = await res.json();
        }

        setResults(data);
        setOpen(data.length > 0);
        setNoResults(data.length === 0);
      } catch {
        setResults([]);
        setNoResults(false);
      } finally {
        setLoading(false);
      }
    },
    [parish]
  );

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(query), 350);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, search]);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Reset when parish changes
  useEffect(() => {
    setQuery("");
    setResults([]);
    setOpen(false);
    setNoResults(false);
  }, [parish.id]);

  function handleSelect(r: NominatimResult) {
    const shortName = r.display_name.split(",").slice(0, 2).join(",").trim();
    onSelect(parseFloat(r.lat), parseFloat(r.lon), shortName);
    setQuery(shortName);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative z-[9999]">
      <div className="relative">
        {loading ? (
          <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" />
        ) : (
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={placeholder ?? `Pesquisar em ${parish.name}…`}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-[9999] w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {results.map((r) => (
            <li key={r.place_id}>
              <button
                type="button"
                className="w-full text-left px-3 py-2.5 text-sm hover:bg-blue-50 flex items-start gap-2 border-b border-gray-50 last:border-0"
                onClick={() => handleSelect(r)}
              >
                <MapPin className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                <span className="line-clamp-2 text-gray-700">{r.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {noResults && query.trim().length >= 3 && !loading && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          Sem resultados em {parish.name}. Tenta outro nome ou coloca o pin no mapa.
        </p>
      )}
    </div>
  );
}
