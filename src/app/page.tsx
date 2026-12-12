import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AlertTriangle, Map, BookOpen, Shield, Users, ArrowRight, CheckCircle, Building2 } from "lucide-react";

export default async function HomePage() {
  const t = await getTranslations("home");
  const tNav = await getTranslations("nav");

  return (
    <div className="flex flex-col bg-white">
      {/* Hero — dark architectural */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Accent glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-36">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 border border-slate-700 bg-slate-800/60 rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 mb-8">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              {t("badge")}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-[1.1]">
              {t("hero_title")}
              <br />
              <span className="text-blue-400">{t("hero_highlight")}.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-400 max-w-xl mb-10 leading-relaxed">
              {t("hero_subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/denunciar"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold px-7 py-3.5 rounded-lg hover:bg-blue-700 transition-colors text-base"
              >
                <AlertTriangle className="w-4 h-4" />
                {t("cta_report")}
              </Link>
              <Link
                href="/mapa"
                className="inline-flex items-center justify-center gap-2 bg-slate-800 text-slate-200 font-semibold px-7 py-3.5 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700 text-base"
              >
                <Map className="w-4 h-4" />
                {t("cta_map")}
              </Link>
            </div>
          </div>

          {/* Stat row */}
          <div className="mt-16 pt-8 border-t border-slate-800 grid grid-cols-3 gap-6 max-w-md">
            {[
              { value: "100%", label: t("stat_anonymous") },
              { value: t("stat_free"), label: t("stat_always") },
              { value: "3", label: t("stat_languages") },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28 w-full">
        <div className="mb-12">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">{t("offer_label")}</p>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">{t("offer_title")}</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              href: "/denunciar",
              icon: AlertTriangle,
              title: t("feature_report_title"),
              desc: t("feature_report_desc"),
              tags: [t("feature_report_tag_1"), t("feature_report_tag_2"), t("feature_report_tag_3")],
              color: "text-rose-600",
              bg: "bg-rose-50",
            },
            {
              href: "/mapa",
              icon: Map,
              title: t("feature_map_title"),
              desc: t("feature_map_desc"),
              tags: [t("feature_map_tag_1"), t("feature_map_tag_2"), t("feature_map_tag_3")],
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              href: "/guia",
              icon: BookOpen,
              title: t("feature_guide_title"),
              desc: t("feature_guide_desc"),
              tags: ["PT", "EN", "FR"],
              color: "text-emerald-600",
              bg: "bg-emerald-50",
            },
          ].map(({ href, icon: Icon, title, desc, tags, color, bg }) => (
            <Link key={href} href={href} className="group">
              <div className="h-full rounded-xl border border-slate-200 bg-white p-6 hover:border-slate-300 hover:shadow-md transition-all">
                <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-5`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-5">{desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-1 text-sm font-medium text-slate-400 group-hover:text-slate-700 transition-colors">
                  {t("feature_learn_more")} <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-100 bg-slate-50 py-20 md:py-28 w-full">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">{t("how_label")}</p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">{t("how_title")}</h2>
            <p className="text-slate-500 mt-2">{t("how_time")}</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: t("how_step1_title"), desc: t("how_step1_desc") },
              { step: "02", title: t("how_step2_title"), desc: t("how_step2_desc") },
              { step: "03", title: t("how_step3_title"), desc: t("how_step3_desc") },
              { step: "04", title: t("how_step4_title"), desc: t("how_step4_desc") },
            ].map(({ step, title, desc }, i) => (
              <div key={step} className="relative">
                {i < 3 && (
                  <div className="hidden md:block absolute top-4 left-full w-full h-px bg-slate-200 -translate-x-1/2 z-0" />
                )}
                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-9 h-9 bg-slate-900 text-white text-sm font-bold rounded-lg mb-4 font-mono">
                    {step}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1.5">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <Link
              href="/denunciar"
              className="inline-flex items-center gap-2 bg-slate-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors text-sm"
            >
              {t("cta_start")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust / security — dark panel */}
      <section className="bg-slate-900 py-20 md:py-28 w-full">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-4">{t("privacy_label")}</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                {t("privacy_title")}
              </h2>
              <div className="space-y-4">
                {[t("privacy_1"), t("privacy_2"), t("privacy_3"), t("privacy_4")].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                    <span className="text-slate-300 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, label: t("stat_protected"), value: "100%" },
                { icon: Users, label: t("stat_partners"), value: "+" },
                { icon: Building2, label: t("stat_support"), value: "+" },
                { icon: BookOpen, label: t("stat_articles"), value: "7+" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-slate-800 border border-slate-700 rounded-xl p-5 text-center">
                  <Icon className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-xs text-slate-400 mt-1 leading-snug">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8">
        <div className="mx-auto max-w-6xl px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-white font-bold">
            <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
              <Building2 className="w-3 h-3 text-white" />
            </div>
            Habita+
          </div>
          <span className="text-slate-500 text-xs">{t("footer_tagline")}</span>
          <div className="flex gap-5">
            <Link href="/guia" className="text-slate-400 hover:text-white transition-colors text-xs">{tNav("guide")}</Link>
            <Link href="/mapa" className="text-slate-400 hover:text-white transition-colors text-xs">{tNav("map")}</Link>
            <Link href="/denunciar" className="text-slate-400 hover:text-white transition-colors text-xs">{tNav("report")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
