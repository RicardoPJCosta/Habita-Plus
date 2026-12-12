import { db } from "@/lib/db";
import { supportLocations as locationsTable } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import type { SupportLocation } from "@/lib/types";
import { Map, Filter } from "lucide-react";
import MapWrapper from "@/components/map-wrapper";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

// Demo locations shown when database is not configured
const DEMO_LOCATIONS: SupportLocation[] = [
  {
    id: "1", created_at: "", updated_at: "", active: true, added_by: null,
    name: "Banco Alimentar — Exemplo",
    type: "refeitorio", lat: 38.7169, lng: -9.1399,
    address: "Rua Exemplo, Lisboa", phone: "21 000 0000",
    email: null, website: null, schedule: "Seg-Sex 9h-18h",
    services_pt: ["Distribuição de alimentos"], services_en: [], services_fr: [], parish: "Lisboa",
  },
  {
    id: "2", created_at: "", updated_at: "", active: true, added_by: null,
    name: "Centro de Acolhimento — Exemplo",
    type: "abrigo", lat: 38.7250, lng: -9.1500,
    address: "Av. Exemplo 45, Lisboa", phone: null,
    email: "info@exemplo.pt", website: null, schedule: "24h",
    services_pt: ["Alojamento temporário", "Apoio social"], services_en: [], services_fr: [], parish: "Lisboa",
  },
  {
    id: "3", created_at: "", updated_at: "", active: true, added_by: null,
    name: "Associação de Apoio — Exemplo",
    type: "associacao", lat: 38.7100, lng: -9.1450,
    address: "Travessa Exemplo 8, Lisboa", phone: "21 111 1111",
    email: null, website: "https://exemplo.pt", schedule: "Seg-Qui 10h-17h",
    services_pt: ["Apoio jurídico", "Acompanhamento social"], services_en: [], services_fr: [], parish: "Lisboa",
  },
];

export default async function MapaPage() {
  let locations: SupportLocation[] = DEMO_LOCATIONS;
  const t = await getTranslations("map");

  if (isDbConfigured) {
    try {
      const data = await db
        .select()
        .from(locationsTable)
        .where(eq(locationsTable.active, true))
        .orderBy(asc(locationsTable.name));

      locations = data.map((l) => ({
        id: l.id,
        created_at: l.createdAt.toISOString(),
        updated_at: l.updatedAt.toISOString(),
        name: l.name,
        type: l.type as SupportLocation["type"],
        active: l.active,
        lat: l.lat,
        lng: l.lng,
        address: l.address,
        parish: l.parish,
        phone: l.phone,
        email: l.email,
        website: l.website,
        services_pt: l.servicesPt,
        services_en: l.servicesEn,
        services_fr: l.servicesFr,
        schedule: l.schedule,
        added_by: l.addedBy,
      }));
    } catch {
      // Neon error — use demo data
    }
  }

  // Center on Portugal if no locations
  const center: [number, number] =
    locations.length > 0
      ? [locations[0].lat, locations[0].lng]
      : [38.7223, -9.1393];

  const typeColors: Record<string, string> = {
    refeitorio: "bg-orange-100 text-orange-700",
    abrigo: "bg-blue-100 text-blue-700",
    associacao: "bg-green-100 text-green-700",
    gabinete: "bg-purple-100 text-purple-700",
    saude: "bg-red-100 text-red-700",
    outro: "bg-gray-100 text-gray-700",
  };
  const typeLabels: Record<string, string> = {
    refeitorio: t("type_refeitorio"),
    abrigo: t("type_abrigo"),
    associacao: t("type_associacao"),
    gabinete: t("type_gabinete"),
    saude: t("type_saude"),
    outro: t("type_outro"),
  };

  const counts = locations.reduce<Record<string, number>>((acc, l) => {
    acc[l.type] = (acc[l.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r bg-white overflow-y-auto">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2 mb-3">
            <Map className="w-5 h-5 text-blue-600" />
            <h1 className="font-bold text-lg">{t("title")}</h1>
          </div>
          <p className="text-sm text-gray-500">{t("location_count", { count: locations.length })}</p>
          {!isDbConfigured && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mt-2">
              {t("demo_data")}
            </p>
          )}
        </div>

        {/* Filter summary */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
            <Filter className="w-3.5 h-3.5" />
            {t("support_types")}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(counts).map(([type, count]) => (
              <span key={type} className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[type] ?? "bg-gray-100 text-gray-600"}`}>
                {typeLabels[type] ?? type} ({count})
              </span>
            ))}
          </div>
        </div>

        {/* Location list */}
        <div className="divide-y">
          {locations.map((loc) => (
            <div key={loc.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-2">
                <div>
                  <div className="font-medium text-sm text-gray-900">{loc.name}</div>
                  <span className={`inline-block mt-0.5 text-xs px-2 py-0.5 rounded-full ${typeColors[loc.type] ?? "bg-gray-100 text-gray-600"}`}>
                    {typeLabels[loc.type] ?? loc.type}
                  </span>
                  {loc.address && <div className="text-xs text-gray-500 mt-1">{loc.address}</div>}
                  {loc.phone && (
                    <a href={`tel:${loc.phone}`} className="text-xs text-blue-600 hover:underline mt-0.5 block">
                      {loc.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Map */}
      <div className="flex-1 min-h-[400px] md:min-h-0">
        <MapWrapper locations={locations} center={center} />
      </div>
    </div>
  );
}
