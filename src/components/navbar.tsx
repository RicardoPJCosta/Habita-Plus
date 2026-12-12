import Link from "next/link";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logout } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import LanguageSelector from "@/components/language-selector";
import { Home, Map, BookOpen, AlertTriangle, LayoutDashboard, Search } from "lucide-react";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

export default async function Navbar() {
  let user = null;
  let profile = null;

  const cookieStore = await cookies();
  const lang = cookieStore.get("locale")?.value ?? "pt";

  const tNav = await getTranslations("nav");
  const tAuth = await getTranslations("auth");

  if (isDbConfigured) {
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      user = session?.user ?? null;

      if (user) {
        const [profileData] = await db
          .select({ role: profiles.role, name: profiles.name })
          .from(profiles)
          .where(eq(profiles.id, user.id))
          .limit(1);
        profile = profileData ?? null;
      }
    } catch {
      // DB not reachable — render without auth
    }
  }

  const isStaff =
    profile?.role === "parish" || profile?.role === "municipality" || profile?.role === "ngo" || profile?.role === "admin";

  return (
    <header className="sticky top-0 z-50 w-full bg-slate-900 border-b border-slate-800">
      {!isDbConfigured && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs text-amber-400 text-center">
          ⚙️ Base de dados não configurada — edita{" "}
          <code className="font-mono bg-amber-500/20 px-1 rounded">.env.local</code>{" "}
          com a tua DATABASE_URL do Neon.
        </div>
      )}
      <nav className="mx-auto max-w-6xl flex items-center justify-between h-16 px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white hover:text-blue-400 transition-colors group"
        >
          <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center">
            <Home className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Habita+</span>
        </Link>

        {/* Main nav */}
        <div className="hidden md:flex items-center gap-0.5">
          <Link
            href="/denunciar"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <AlertTriangle className="w-4 h-4" />
            {tNav("report")}
          </Link>
          <Link
            href="/mapa"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Map className="w-4 h-4" />
            {tNav("map")}
          </Link>
          <Link
            href="/guia"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            {tNav("guide")}
          </Link>
          <Link
            href="/acompanhar"
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Search className="w-4 h-4" />
            {tNav("track")}
          </Link>
          {isStaff && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              {tNav("dashboard")}
            </Link>
          )}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          <LanguageSelector current={lang} />
          {user ? (
            <>
              <span className="hidden sm:block text-sm text-slate-400 max-w-[120px] truncate">
                {profile?.name ?? user.email}
              </span>
              <form action={logout}>
                <Button
                  variant="outline"
                  size="sm"
                  type="submit"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  {tAuth("logout")}
                </Button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md px-4 h-8 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              {tNav("login")}
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 flex items-center justify-around h-14 px-2">
        <Link
          href="/"
          className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">{tNav("home")}</span>
        </Link>
        <Link
          href="/denunciar"
          className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
        >
          <AlertTriangle className="w-5 h-5" />
          <span className="text-[10px]">{tNav("report")}</span>
        </Link>
        <Link
          href="/mapa"
          className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
        >
          <Map className="w-5 h-5" />
          <span className="text-[10px]">{tNav("map")}</span>
        </Link>
        <Link
          href="/guia"
          className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px]">{tNav("guide")}</span>
        </Link>
        <Link
          href="/acompanhar"
          className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px]">{tNav("track")}</span>
        </Link>
        {isStaff && (
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-white transition-colors"
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px]">{tNav("dashboard")}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
