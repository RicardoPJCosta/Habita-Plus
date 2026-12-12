import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Map,
  MapPin,
  LogOut,
  ChevronRight,
} from "lucide-react";

const isDbConfigured =
  !!process.env.DATABASE_URL &&
  process.env.DATABASE_URL !== "your-neon-database-url";

const NAV = [
  { href: "/dashboard", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/dashboard/denuncias", label: "Denúncias", icon: FileText },
  { href: "/dashboard/mapa", label: "Mapa", icon: Map },
  { href: "/dashboard/locais", label: "Locais de Apoio", icon: MapPin },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let userEmail: string | null = null;

  if (isDbConfigured) {
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      if (!session) redirect("/login?redirectTo=/dashboard");
      userEmail = session.user.email ?? null;
    } catch {
      redirect("/login?redirectTo=/dashboard");
    }
  }
  // In demo mode: allow access without auth

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 border-r bg-white">
        <div className="p-4 border-b">
          <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">Painel</div>
          <div className="text-sm font-semibold text-gray-900 truncate">{userEmail ?? "Modo demo"}</div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-slate-100 hover:text-slate-900 transition-colors group"
            >
              <Icon className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              {label}
              <ChevronRight className="w-3 h-3 ml-auto text-gray-300 group-hover:text-blue-400" />
            </Link>
          ))}
        </nav>
        {isDbConfigured && (
          <div className="p-3 border-t">
            <form action="/api/auth/sign-out" method="post">
              <button type="submit" className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm text-gray-500 hover:bg-gray-50 transition-colors">
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </form>
          </div>
        )}
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 bg-white border-t z-40 flex">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 text-gray-500 hover:text-blue-600 transition-colors"
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px]">{label.split(" ")[0]}</span>
          </Link>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 overflow-auto bg-gray-50">
        {children}
      </main>
    </div>
  );
}
