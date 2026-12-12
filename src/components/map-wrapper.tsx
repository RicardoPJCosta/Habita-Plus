"use client";

import dynamic from "next/dynamic";
import type { SupportLocation } from "@/lib/types";

const MapClient = dynamic(() => import("./map-client"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <div className="text-gray-500 text-sm">A carregar mapa...</div>
    </div>
  ),
});

interface Props {
  locations: SupportLocation[];
  center: [number, number];
}

export default function MapWrapper({ locations, center }: Props) {
  return <MapClient locations={locations} center={center} />;
}
