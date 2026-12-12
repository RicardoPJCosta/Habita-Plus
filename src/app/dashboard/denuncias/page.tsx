import { db } from "@/lib/db";
import { reports as reportsTable, reportResponses } from "@/lib/db/schema";
import { desc, eq, ilike, or, and, inArray } from "drizzle-orm";
import type { Report } from "@/lib/types";
import { Search } from "lucide-react";
import ReportsTable from "./reports-table";
import type { ReportRow } from "./reports-table";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

const STATUS_CONFIG: Record<string, { label: string }> = {
  pendente: { label: "Pendente" },
  em_analise: { label: "Em análise" },
  resolvido: { label: "Resolvido" },
  encerrado: { label: "Encerrado" },
};

// Demo data
const DEMO_REPORTS: Partial<Report>[] = Array.from({ length: 10 }, (_, i) => ({
  id: `demo-${i + 1}`,
  created_at: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  reference_id: `HAB-2024-${String(i + 1).padStart(4, "0")}`,
  category: ["alojamento_ilegal", "condicoes_precarias", "risco_estrutural", "outro"][i % 4] as Report["category"],
  status: ["pendente", "em_analise", "resolvido", "pendente", "em_analise", "encerrado", "pendente", "resolvido", "pendente", "em_analise"][i] as Report["status"],
  severity_level: ([3, 2, 2, 1, 3, 2, 1, 2, 3, 2][i]) as 1 | 2 | 3,
  description: i % 3 === 0 ? "Infiltrações graves no teto, sem aquecimento e sem casa de banho funcional." : null,
  address_hint: i % 2 === 0 ? `Rua Exemplo ${10 + i}, Lisboa` : null,
  is_anonymous: i % 3 !== 0,
}));

export default async function DenunciasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const statusFilter = sp.status ?? "";
  const query = sp.q ?? "";

  let reports: Partial<Report>[] = DEMO_REPORTS;
  const isDemo = !isDbConfigured;

  if (isDbConfigured) {
    try {
      const whereClause = and(
        statusFilter ? eq(reportsTable.status, statusFilter as Report["status"]) : undefined,
        query
          ? or(
              ilike(reportsTable.referenceId, `%${query}%`),
              ilike(reportsTable.addressHint, `%${query}%`)
            )
          : undefined
      );

      const data = await db
        .select({
          id: reportsTable.id,
          createdAt: reportsTable.createdAt,
          referenceId: reportsTable.referenceId,
          category: reportsTable.category,
          status: reportsTable.status,
          severityLevel: reportsTable.severityLevel,
          description: reportsTable.description,
          addressHint: reportsTable.addressHint,
          isAnonymous: reportsTable.isAnonymous,
          parish: reportsTable.parish,
          municipality: reportsTable.municipality,
          photos: reportsTable.photos,
        })
        .from(reportsTable)
        .where(whereClause)
        .orderBy(desc(reportsTable.createdAt))
        .limit(100);

        reports = data.map((r) => ({
        id: r.id,
        created_at: r.createdAt.toISOString(),
        reference_id: r.referenceId,
        category: r.category,
        status: r.status as Report["status"],
        severity_level: r.severityLevel as 1 | 2 | 3,
        description: r.description,
        address_hint: r.addressHint,
        is_anonymous: r.isAnonymous,
        parish: r.parish,
        municipality: r.municipality,
        photos: r.photos,
      }));

      // Fetch responses for all reports
      if (reports.length > 0) {
        const reportIds = reports.map((r) => r.id!);
        const responsesData = await db
          .select({
            id: reportResponses.id,
            reportId: reportResponses.reportId,
            createdAt: reportResponses.createdAt,
            text: reportResponses.text,
            photos: reportResponses.photos,
          })
          .from(reportResponses)
          .where(inArray(reportResponses.reportId, reportIds))
          .orderBy(reportResponses.createdAt);

        const responsesByReport = responsesData.reduce<Record<string, typeof responsesData>>((acc, r) => {
          (acc[r.reportId] ??= []).push(r);
          return acc;
        }, {});

        reports = reports.map((r) => ({
          ...r,
          _responses: (responsesByReport[r.id!] ?? []).map((res) => ({
            id: res.id,
            createdAt: res.createdAt.toISOString(),
            text: res.text,
            photos: res.photos,
          })),
        }));
      }
    } catch {
      // Use demo reports
    }
  } else {
    // Filter demo data client-side
    if (statusFilter) reports = reports.filter((r) => r.status === statusFilter);
    if (query) reports = reports.filter(
      (r) =>
        r.reference_id?.toLowerCase().includes(query.toLowerCase()) ||
        r.address_hint?.toLowerCase().includes(query.toLowerCase())
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Denúncias</h1>
          <p className="text-sm text-gray-500 mt-0.5">{reports.length} registos</p>
        </div>
        {isDemo && (
          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 rounded-full px-3 py-1">
            Dados de demonstração
          </span>
        )}
      </div>

      {/* Filters */}
      <form method="get" className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Pesquisar por referência ou morada..."
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <select
          name="status"
          defaultValue={statusFilter}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="">Todos os estados</option>
          {Object.entries(STATUS_CONFIG).map(([val, { label }]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
        <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
          Filtrar
        </button>
      </form>

      {/* Table */}
      <ReportsTable reports={reports.map((r) => ({
        id: r.id!,
        reference_id: r.reference_id,
        category: r.category,
        status: r.status,
        severity_level: r.severity_level,
        description: r.description,
        address_hint: r.address_hint,
        is_anonymous: r.is_anonymous,
        parish: (r as {parish?: string | null}).parish,
        municipality: (r as {municipality?: string | null}).municipality,
        photos: (r as {photos?: string[]}).photos,
        created_at: r.created_at,
        responses: (r as {_responses?: ReportRow["responses"]})._responses ?? [],
      } satisfies ReportRow))} />
    </div>
  );
}
