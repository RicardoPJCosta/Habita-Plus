"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { StatusSelect } from "./status-select";
import ResponseForm from "./response-form";

const CATEGORY_LABELS: Record<string, string> = {
  alojamento_ilegal: "Alojamento Ilegal",
  condicoes_precarias: "Condições Precárias",
  risco_estrutural: "Risco Estrutural",
  outro: "Outro",
};

const SEVERITY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: "Baixa", color: "text-green-600" },
  2: { label: "Média", color: "text-orange-500" },
  3: { label: "Alta", color: "text-red-600 font-bold" },
};

interface ResponseItem {
  id: string;
  createdAt: string;
  text: string | null;
  photos: string[];
}

export interface ReportRow {
  id: string;
  reference_id?: string | null;
  category?: string | null;
  status?: string | null;
  severity_level?: number | null;
  description?: string | null;
  address_hint?: string | null;
  is_anonymous?: boolean | null;
  parish?: string | null;
  municipality?: string | null;
  photos?: string[] | null;
  created_at?: string | null;
  responses?: ResponseItem[];
}

interface Props {
  reports: ReportRow[];
}

export default function ReportsTable({ reports }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="bg-white border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="w-8 px-3 py-3" />
              <th className="text-left px-4 py-3 font-medium text-gray-600">Referência</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Categoria</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Gravidade</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Freguesia</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Morada</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Data</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Fotos</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reports.map((r) => {
              const sev = SEVERITY_LABELS[r.severity_level ?? 2];
              const isExpanded = expanded.has(r.id);
              const isExpandable = !!r.description || true; // always expandable for responses

              return (
                <>
                  <tr
                    key={r.id}
                    className={`transition-colors cursor-pointer hover:bg-blue-50 ${isExpanded ? "bg-blue-50" : ""}`}
                    onClick={() => toggle(r.id)}
                  >
                    <td className="px-3 py-3 text-gray-400">
                      {isExpanded
                        ? <ChevronDown className="w-4 h-4 text-blue-500" />
                        : <ChevronRight className="w-4 h-4" />}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700 whitespace-nowrap">
                      {r.reference_id ?? r.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {CATEGORY_LABELS[r.category ?? ""] ?? r.category}
                    </td>
                    <td className={`px-4 py-3 font-medium ${sev?.color}`}>
                      {sev?.label ?? "-"}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <StatusSelect
                        reportId={r.id}
                        currentStatus={(r.status ?? "pendente") as "pendente" | "em_analise" | "resolvido" | "encerrado"}
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
                      {r.parish
                        ? <span className="font-medium">{r.parish}</span>
                        : <span className="italic text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">
                      {r.address_hint ?? (r.is_anonymous ? <span className="italic text-gray-400">Anónima</span> : "—")}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                      {r.created_at ? new Date(r.created_at).toLocaleDateString("pt-PT") : "—"}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {r.photos?.length ? (
                        <div className="flex flex-wrap gap-1">
                          {r.photos.map((url, i) => (
                            <a key={i} href={`/api/photo?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/api/photo?url=${encodeURIComponent(url)}`} alt="" className="w-12 h-12 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity" />
                            </a>
                          ))}
                        </div>
                      ) : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${r.id}-detail`} className="bg-blue-50 border-t-0">
                      <td />
                      <td colSpan={8} className="px-4 pb-5 pt-2 space-y-4">
                        {r.description && (
                          <div>
                            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Descrição</p>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{r.description}</p>
                          </div>
                        )}
                        <div className="border-t border-blue-100 pt-4">
                          <ResponseForm
                            reportId={r.id}
                            existingResponses={r.responses ?? []}
                          />
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
            {reports.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-gray-400">
                  Nenhuma denúncia encontrada
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
