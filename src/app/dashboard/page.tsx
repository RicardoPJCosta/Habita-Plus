import { db } from "@/lib/db";
import { reports } from "@/lib/db/schema";
import { AlertTriangle, Clock, CheckCircle2, FileText, MapPin } from "lucide-react";
import type { ReportStats } from "@/lib/types";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

const DEMO_STATS: ReportStats = {
  total: 34,
  pending: 12,
  in_progress: 8,
  resolved: 11,
  closed: 3,
  by_category: {
    alojamento_ilegal: 10,
    condicoes_precarias: 15,
    risco_estrutural: 6,
    outro: 3,
  },
  by_severity: { 1: 8, 2: 18, 3: 8 },
};

const CATEGORY_LABELS: Record<string, string> = {
  alojamento_ilegal: "Alojamento Ilegal",
  condicoes_precarias: "Condições Precárias",
  risco_estrutural: "Risco Estrutural",
  outro: "Outro",
};

export default async function DashboardPage() {
  let stats: ReportStats = DEMO_STATS;
  const isDemo = !isDbConfigured;

  if (isDbConfigured) {
    try {
      const data = await db
        .select({
          status: reports.status,
          category: reports.category,
          severityLevel: reports.severityLevel,
        })
        .from(reports);

      if (data) {
        stats = {
          total: data.length,
          pending: data.filter((r) => r.status === "pendente").length,
          in_progress: data.filter((r) => r.status === "em_analise").length,
          resolved: data.filter((r) => r.status === "resolvido").length,
          closed: data.filter((r) => r.status === "encerrado").length,
          by_category: data.reduce<Record<string, number>>((acc, r) => {
            acc[r.category] = (acc[r.category] ?? 0) + 1;
            return acc;
          }, {}),
          by_severity: data.reduce<Record<number, number>>((acc, r) => {
            acc[r.severityLevel] = (acc[r.severityLevel] ?? 0) + 1;
            return acc;
          }, {}),
        };
      }
    } catch {
      // Use demo stats
    }
  }

  const cards = [
    { label: "Total de denúncias", value: stats.total, icon: FileText, color: "text-gray-700", bg: "bg-gray-50 border-gray-200" },
    { label: "Pendentes", value: stats.pending, icon: Clock, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
    { label: "Em análise", value: stats.in_progress, icon: AlertTriangle, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
    { label: "Resolvidas", value: stats.resolved, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50 border-green-200" },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visão Geral</h1>
          <p className="text-sm text-gray-500 mt-0.5">Resumo das denúncias recebidas</p>
        </div>
        {isDemo && (
          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 rounded-full px-3 py-1">
            Dados de demonstração
          </span>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`rounded-xl border p-4 ${bg}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className={`text-3xl font-bold ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* By category */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Por Categoria</h2>
          <div className="space-y-3">
            {Object.entries(stats.by_category).map(([cat, count]) => {
              const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{CATEGORY_LABELS[cat] ?? cat}</span>
                    <span className="font-medium text-gray-900">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* By severity */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Por Gravidade</h2>
          <div className="space-y-3">
            {[
              { level: 1, label: "Baixa", color: "bg-green-400" },
              { level: 2, label: "Média", color: "bg-blue-500" },
              { level: 3, label: "Alta", color: "bg-red-500" },
            ].map(({ level, label, color }) => {
              const count = stats.by_severity[level] ?? 0;
              const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={level}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{label}</span>
                    <span className="font-medium text-gray-900">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick links */}
        <div className="bg-white rounded-xl border p-5 md:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4">Acções Rápidas</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { href: "/dashboard/denuncias", label: "Ver todas as denúncias", icon: FileText, desc: "Lista completa com filtros e estado" },
              { href: "/dashboard/mapa", label: "Ver mapa de denúncias", icon: MapPin, desc: "Visualização geográfica" },
              { href: "/dashboard/locais", label: "Gerir locais de apoio", icon: MapPin, desc: "Adicionar e editar locais" },
            ].map(({ href, label, icon: Icon, desc }) => (
              <a key={href} href={href} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
