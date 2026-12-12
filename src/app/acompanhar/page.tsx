import { db } from "@/lib/db";
import { reports, reportResponses } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Search, CheckCircle2, Clock, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PageProps {
  searchParams: Promise<{ ref?: string }>;
}

const STATUS_CONFIG = {
  pendente: {
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    dot: "bg-amber-400",
  },
  em_analise: {
    icon: Search,
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
    dot: "bg-blue-500",
  },
  resolvido: {
    icon: CheckCircle2,
    color: "text-green-600",
    bg: "bg-green-50 border-green-200",
    dot: "bg-green-500",
  },
  encerrado: {
    icon: XCircle,
    color: "text-slate-500",
    bg: "bg-slate-50 border-slate-200",
    dot: "bg-slate-400",
  },
} as const;

const SEVERITY_CONFIG = {
  1: { label: "Baixa", color: "text-green-600", bg: "bg-green-50 border-green-200" },
  2: { label: "Média", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  3: { label: "Alta", color: "text-red-600", bg: "bg-red-50 border-red-200" },
} as const;

function isDbConfigured() {
  return !!process.env.DATABASE_URL;
}

export default async function AcompanharPage({ searchParams }: PageProps) {
  const t = await getTranslations("track");
  const params = await searchParams;
  const ref = params.ref?.trim().toUpperCase() ?? null;

  let report: {
    id: string;
    referenceId: string | null;
    category: string;
    status: "pendente" | "em_analise" | "resolvido" | "encerrado";
    severityLevel: number;
    createdAt: Date;
    updatedAt: Date;
    addressHint: string | null;
    parish: string | null;
    municipality: string | null;
    photos: string[] | null;
  } | null = null;

  let responses: { id: string; createdAt: Date; text: string | null; photos: string[] }[] = [];
  let notFound = false;

  if (ref && isDbConfigured()) {
    const rows = await db
      .select({
        id: reports.id,
        referenceId: reports.referenceId,
        category: reports.category,
        status: reports.status,
        severityLevel: reports.severityLevel,
        createdAt: reports.createdAt,
        updatedAt: reports.updatedAt,
        addressHint: reports.addressHint,
        parish: reports.parish,
        municipality: reports.municipality,
        photos: reports.photos,
      })
      .from(reports)
      .where(eq(reports.referenceId, ref))
      .limit(1);

    if (rows.length > 0) {
      report = rows[0];
      responses = await db
        .select({
          id: reportResponses.id,
          createdAt: reportResponses.createdAt,
          text: reportResponses.text,
          photos: reportResponses.photos,
        })
        .from(reportResponses)
        .where(eq(reportResponses.reportId, report.id))
        .orderBy(reportResponses.createdAt);
    } else {
      notFound = true;
    }
  }

  const statusConfig = report ? STATUS_CONFIG[report.status] : null;
  const severityConfig = report ? SEVERITY_CONFIG[report.severityLevel as 1 | 2 | 3] ?? SEVERITY_CONFIG[1] : null;
  const StatusIcon = statusConfig?.icon ?? Clock;

  return (
    <div className="min-h-[70vh] bg-slate-50 py-12 px-4">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{t("title")}</h1>
          <p className="text-slate-500 text-sm">{t("subtitle")}</p>
        </div>

        {/* Search form */}
        <form method="GET" className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            {t("code_label")}
          </label>
          <div className="flex gap-2">
            <input
              name="ref"
              type="text"
              defaultValue={ref ?? ""}
              placeholder={t("placeholder")}
              className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm font-mono font-semibold text-slate-800 tracking-wider placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent uppercase"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              {t("search")}
            </button>
          </div>
          {notFound && (
            <p className="mt-3 text-sm text-red-600 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              {t("not_found")}
            </p>
          )}
        </form>

        {/* Result */}
        {report && statusConfig && severityConfig && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

            {/* Status banner */}
            <div className={`px-6 py-4 border-b flex items-center gap-3 ${statusConfig.bg}`}>
              <StatusIcon className={`w-5 h-5 ${statusConfig.color}`} />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-0.5">{t("status_label")}</p>
                <p className={`text-base font-bold ${statusConfig.color}`}>
                  {t(`status_${report.status}`)}
                </p>
              </div>
              <div className={`w-2.5 h-2.5 rounded-full ${statusConfig.dot} animate-pulse`} />
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Reference ID */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("reference_label")}</p>
                <p className="font-mono font-bold text-blue-700 text-lg tracking-wider">{report.referenceId}</p>
              </div>

              {/* Category */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("category_label")}</p>
                <p className="text-sm font-semibold text-slate-800">{report.category}</p>
              </div>

              {/* Severity */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("severity_label")}</p>
                <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full border ${severityConfig.bg} ${severityConfig.color}`}>
                  {t(`severity_${report.severityLevel}`)}
                </span>
              </div>

              {/* Location hint — only show if not empty */}
              {report.addressHint && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("location_label")}</p>
                  <p className="text-sm text-slate-600">{report.addressHint}</p>
                </div>
              )}

              {/* Parish */}
              {report.parish && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("parish_label")}</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {report.parish}{report.municipality ? `, ${report.municipality}` : ""}
                  </p>
                </div>
              )}

              {/* Photos */}
              {report.photos && report.photos.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">{t("photos_label")}</p>
                  <div className="flex flex-wrap gap-2">
                    {report.photos.map((url, i) => (
                      <a key={i} href={`/api/photo?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/api/photo?url=${encodeURIComponent(url)}`} alt="" className="w-20 h-20 object-cover rounded-lg border border-slate-200 hover:opacity-80 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Official responses */}
              {responses.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Resposta oficial</p>
                  <div className="space-y-3">
                    {responses.map((res) => (
                      <div key={res.id} className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-2">
                        <p className="text-xs text-slate-400">
                          {res.createdAt.toLocaleDateString("pt-PT", {
                            day: "2-digit", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          } as Intl.DateTimeFormatOptions)}
                        </p>
                        {res.text && <p className="text-sm text-slate-700 whitespace-pre-wrap">{res.text}</p>}
                        {res.photos.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {res.photos.map((url, i) => (
                              <a key={i} href={`/api/photo?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`/api/photo?url=${encodeURIComponent(url)}`} alt="" className="w-16 h-16 object-cover rounded border border-green-200 hover:opacity-80 transition-opacity" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("submitted_label")}</p>
                  <p className="text-sm text-slate-700">
                    {report.createdAt.toLocaleDateString("pt-PT", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">{t("updated_label")}</p>
                  <p className="text-sm text-slate-700">
                    {report.updatedAt.toLocaleDateString("pt-PT", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy note */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                🔒 {t("privacy_note")}
              </p>
            </div>
          </div>
        )}

        {/* CTA if no search yet */}
        {!ref && (
          <div className="text-center mt-8">
            <p className="text-sm text-slate-400 mb-4">{t("no_code_hint")}</p>
            <Link
              href="/denunciar"
              className="inline-flex items-center gap-2 text-blue-600 text-sm font-semibold hover:underline"
            >
              {t("make_report")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
