import Link from "next/link";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { BookOpen, ChevronRight } from "lucide-react";

// Static guide content mirroring supabase/seed.sql
const GUIDE_ENTRIES = [
  {
    slug: "contrato-arrendamento",
    category: "direitos_inquilino",
    title_pt: "O Contrato de Arrendamento",
    title_en: "The Rental Agreement",
    title_fr: "Le Contrat de Location",
  },
  {
    slug: "direitos-basicos-inquilino",
    category: "direitos_inquilino",
    title_pt: "Direitos Básicos do Inquilino",
    title_en: "Basic Tenant Rights",
    title_fr: "Droits Fondamentaux du Locataire",
  },
  {
    slug: "alojamento-ilegal",
    category: "o_que_e_ilegal",
    title_pt: "O que é um Alojamento Ilegal",
    title_en: "What is Illegal Housing",
    title_fr: "Qu'est-ce qu'un Logement Illégal",
  },
  {
    slug: "condicoes-minimas-habitabilidade",
    category: "o_que_e_ilegal",
    title_pt: "Condições Mínimas de Habitabilidade",
    title_en: "Minimum Habitability Standards",
    title_fr: "Normes Minimales d'Habitabilité",
  },
  {
    slug: "como-fazer-denuncia",
    category: "como_pedir_ajuda",
    title_pt: "Como Fazer uma Denúncia",
    title_en: "How to Make a Report",
    title_fr: "Comment Faire un Signalement",
  },
  {
    slug: "contactos-uteis-nacionais",
    category: "contactos_uteis",
    title_pt: "Contactos Nacionais",
    title_en: "National Contacts",
    title_fr: "Contacts Nationaux",
  },
];

const CATEGORIES = {
  direitos_inquilino: { labelKey: "category_tenant", color: "bg-blue-50 border-blue-100 text-blue-700", dot: "bg-blue-500" },
  o_que_e_ilegal: { labelKey: "category_illegal", color: "bg-red-50 border-red-100 text-red-700", dot: "bg-red-500" },
  como_pedir_ajuda: { labelKey: "category_help", color: "bg-green-50 border-green-100 text-green-700", dot: "bg-green-500" },
  contactos_uteis: { labelKey: "category_contacts", color: "bg-orange-50 border-orange-100 text-orange-700", dot: "bg-orange-500" },
};

type LangCode = "pt" | "en" | "fr";

function getTitle(entry: typeof GUIDE_ENTRIES[0], lang: LangCode) {
  if (lang === "en") return entry.title_en;
  if (lang === "fr") return entry.title_fr;
  return entry.title_pt;
}

export default async function GuiaPage() {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("locale")?.value ?? "pt";
  const lang = (["pt", "en", "fr"].includes(cookieLang) ? cookieLang : "pt") as LangCode;
  const t = await getTranslations("guide");

  const grouped = Object.entries(CATEGORIES).map(([cat, meta]) => ({
    cat,
    meta,
    entries: GUIDE_ENTRIES.filter((e) => e.category === cat),
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-6 h-6 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-900">{t("title")}</h1>
        </div>
        <p className="text-gray-500 mb-4">
          {t("subtitle")}
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-8">
        {grouped.map(({ cat, meta, entries }) => (
          <div key={cat}>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium mb-4 ${meta.color}`}>
              <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
              {t(meta.labelKey as Parameters<typeof t>[0])}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {entries.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/guia/${entry.slug}`}
                  className="group flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-green-300 hover:shadow-sm transition-all"
                >
                  <span className="font-medium text-gray-900 text-sm group-hover:text-green-700 transition-colors">
                    {getTitle(entry, lang)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-green-600 shrink-0 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Emergency contacts callout */}
      <div className="mt-10 rounded-2xl bg-red-50 border border-red-100 p-6">
        <h2 className="font-bold text-red-800 mb-3">{t("emergency_title")}</h2>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          {[
            { label: t("emergency_general"), num: "112" },
            { label: t("emergency_social"), num: "144" },
            { label: t("emergency_victim"), num: "116 006" },
          ].map(({ label, num }) => (
            <a
              key={num}
              href={`tel:${num.replace(" ", "")}`}
              className="flex items-center gap-3 bg-white rounded-xl p-3 hover:shadow-sm transition-shadow border border-red-100"
            >
              <span className="text-xl font-bold text-red-600">{num}</span>
              <span className="text-gray-600 text-xs">{label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
