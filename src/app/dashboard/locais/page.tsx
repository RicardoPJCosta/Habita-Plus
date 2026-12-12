import { db } from "@/lib/db";
import { supportLocations as locationsTable } from "@/lib/db/schema";
import { asc } from "drizzle-orm";
import type { SupportLocation } from "@/lib/types";
import LocationRow from "./location-row";
import AddLocationButton from "./add-button";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

export default async function LocaisPage() {
  let locations: SupportLocation[] = [];
  const isDemo = !isDbConfigured;

  if (isDbConfigured) {
    try {
      const data = await db
        .select()
        .from(locationsTable)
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
      // empty
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locais de Apoio</h1>
          <p className="text-sm text-gray-500 mt-0.5">{locations.length} locais registados</p>
        </div>
        <div className="flex items-center gap-3">
          {isDemo && (
            <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 rounded-full px-3 py-1">
              Configure a DATABASE_URL para gerir locais
            </span>
          )}
          {!isDemo && <AddLocationButton />}
        </div>
      </div>

      {isDemo ? (
        <div className="bg-white border rounded-xl p-10 text-center text-gray-500">
          <p className="mb-2 font-medium">Base de dados não configurada</p>
          <p className="text-sm">Configura a variável DATABASE_URL para gerir locais de apoio.</p>
        </div>
      ) : (
        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nome</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Tipo</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Freguesia</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Telefone</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {locations.map((loc) => (
                  <LocationRow key={loc.id} location={loc} />
                ))}
                {locations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                      Nenhum local registado. Adiciona o primeiro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
