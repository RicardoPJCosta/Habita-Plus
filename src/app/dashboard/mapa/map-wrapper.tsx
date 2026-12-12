"use client";

import dynamic from "next/dynamic";
import type { Report } from "@/lib/types";

const MapClientDashboard = dynamic(() => import("./map-client-dashboard"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <div className="text-gray-500 text-sm">A carregar mapa...</div>
    </div>
  ),
});

interface Props {
  reports: Partial<Report>[];
  initialView?: { lat: number; lng: number; zoom: number };
}

export default function DashboardMapWrapper({ reports, initialView }: Props) {
  return <MapClientDashboard reports={reports} initialView={initialView} />;
}
