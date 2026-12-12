import { db } from "@/lib/db";
import { reports as reportsTable, profiles } from "@/lib/db/schema";
import { isNotNull, eq, and, notInArray } from "drizzle-orm";
import type { Report } from "@/lib/types";
import DashboardMapWrapper from "./map-wrapper";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { PARISHES } from "@/lib/parishes";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

// Demo reports with coordinates near Lisbon
const DEMO_REPORTS: Partial<Report>[] = [
  { id: "1", reference_id: "HAB-2024-0001", lat: 38.7169, lng: -9.1399, severity_level: 3, status: "pendente", category: "risco_estrutural" },
  { id: "2", reference_id: "HAB-2024-0002", lat: 38.7250, lng: -9.1500, severity_level: 2, status: "em_analise", category: "condicoes_precarias" },
  { id: "3", reference_id: "HAB-2024-0003", lat: 38.7100, lng: -9.1300, severity_level: 1, status: "resolvido", category: "outro" },
  { id: "4", reference_id: "HAB-2024-0004", lat: 38.7300, lng: -9.1200, severity_level: 3, status: "pendente", category: "alojamento_ilegal" },
  { id: "5", reference_id: "HAB-2024-0005", lat: 38.7050, lng: -9.1600, severity_level: 2, status: "em_analise", category: "condicoes_precarias" },
];

export default async function DashboardMapPage() {
  let reports: Partial<Report>[] = DEMO_REPORTS;
  const isDemo = !isDbConfigured;

  // Determine initial map view based on user's parish
  let initialView: { lat: number; lng: number; zoom: number } | undefined;
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user?.id && isDbConfigured) {
    const profile = await db
      .select({ role: profiles.role, parish: profiles.parish, municipality: profiles.municipality })
      .from(profiles)
      .where(eq(profiles.id, session.user.id))
      .limit(1)
      .then((r) => r[0] ?? null);
    if (profile?.parish && profile?.municipality) {
      const parishData = PARISHES.find(
        (p) => p.name === profile.parish && p.municipality === profile.municipality
      );
      if (parishData) {
        initialView = { lat: parishData.lat, lng: parishData.lng, zoom: parishData.zoom };
      }
    }
  }

  if (isDbConfigured) {
    try {
      const data = await db
        .select({
          id: reportsTable.id,
          referenceId: reportsTable.referenceId,
          lat: reportsTable.lat,
          lng: reportsTable.lng,
          severityLevel: reportsTable.severityLevel,
          status: reportsTable.status,
          category: reportsTable.category,
        })
        .from(reportsTable)
        .where(and(
          isNotNull(reportsTable.lat),
          notInArray(reportsTable.status, ["resolvido", "encerrado"])
        ))
        .limit(500);

      reports = data.map((r) => ({
        id: r.id,
        reference_id: r.referenceId,
        lat: r.lat ?? undefined,
        lng: r.lng ?? undefined,
        severity_level: r.severityLevel as 1 | 2 | 3,
        status: r.status as Report["status"],
        category: r.category,
      }));
    } catch {
      // Use demo reports
    }
  }

  const withCoords = reports.filter((r) => r.lat && r.lng);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white shrink-0">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mapa de Denúncias</h1>
          <p className="text-sm text-gray-500">{withCoords.length} denúncias com localização</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          {[
            { color: "bg-green-500", label: "Baixa" },
            { color: "bg-orange-500", label: "Média" },
            { color: "bg-red-500", label: "Alta" },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full ${color}`} />
              {label}
            </div>
          ))}
          {isDemo && <span className="text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">Demo</span>}
        </div>
      </div>
      <div className="flex-1 min-h-[400px]">
        <DashboardMapWrapper reports={withCoords} initialView={initialView} />
      </div>
    </div>
  );
}
