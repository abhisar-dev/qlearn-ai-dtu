"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Atom,
  BarChart3,
  BookOpen,
  Bot,
  Code2,
  Cpu,
  GitBranch,
  Globe2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  WifiOff,
  X,
} from "lucide-react";
import { api, clearAuth, getStoredUser, saveAuth } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Studio Overview", icon: Sparkles },
      { href: "/dashboard", label: "My Dashboard", icon: LayoutDashboard },
      { href: "/mentor", label: "QT AI Mentor", icon: Bot },
    ],
  },
  {
    label: "Build & Simulate",
    items: [
      { href: "/circuit-lab", label: "Circuit Lab", icon: Cpu },
      { href: "/code-lab", label: "Code Lab", icon: Code2 },
      { href: "/algorithms", label: "Algorithms & Race", icon: GitBranch },
      { href: "/impact-lab", label: "Impact QAOA Lab", icon: Globe2 },
    ],
  },
  {
    label: "Learn & Assess",
    items: [
      { href: "/learn", label: "Curriculum (11)", icon: BookOpen },
      { href: "/animations", label: "Visual Labs (9)", icon: Activity },
      { href: "/quizzes", label: "Quizzes & Challenges", icon: Trophy },
    ],
  },
  {
    label: "Impact & Faculty",
    items: [
      { href: "/impact", label: "Live Telemetry", icon: BarChart3 },
      { href: "/instructor", label: "Faculty Console", icon: Users },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/": "Studio Overview",
  "/learn": "Curriculum",
  "/animations": "Visual Labs",
  "/circuit-lab": "Quantum Circuit Lab",
  "/code-lab": "Safe Code Lab",
  "/algorithms": "Algorithms & Race Arena",
  "/impact-lab": "Impact QAOA Lab",
  "/quizzes": "Quizzes & Challenges",
  "/mentor": "QT AI Quantum Mentor",
  "/dashboard": "Learner Dashboard",
  "/impact": "Live Impact Telemetry",
  "/instructor": "Faculty Classroom Console",
  "/auth": "Account Access",
  "/offline": "Offline Reference",
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();
    if (getStoredUser()) {
      api.getMe().then((res) => saveAuth(undefined, res.user)).catch(() => undefined);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === "qlearn_user_profile") sync();
    };
    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("qlearn-auth-changed", sync);
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("qlearn-auth-changed", sync);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore expired session
    }
    clearAuth();
    router.push("/");
  };

  const baseRoute = "/" + (pathname.split("/")[1] || "");
  const pageTitle = ROUTE_TITLES[pathname] || ROUTE_TITLES[baseRoute] || "QLearn Studio";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0f0f15] px-3 py-4">
      <div className="space-y-5 overflow-y-auto studio-scroll pr-1">
        {/* Brand Header */}
        <Link
          href="/"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 transition hover:border-emerald-500/40"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-amber-300 text-zinc-950 shadow-lg shadow-emerald-500/20">
            <Atom className="h-5 w-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-white">
              QLearn <span className="text-emerald-400">Studio</span>
            </p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-zinc-400">
              SIH26140 · Quantum IDE
            </p>
          </div>
        </Link>

        {/* Grouped Navigation Rail */}
        <nav className="space-y-4" aria-label="Workspace navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                      active
                        ? "bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-500/30"
                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Status + Account Footer */}
      <div className="mt-4 space-y-2.5 border-t border-white/[0.07] pt-3">
        <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className={`h-2 w-2 rounded-full ${offline ? "bg-amber-400" : "bg-emerald-400"}`} />
            {offline ? "Offline ≤4q JS" : "Qiskit Aer Ready"}
          </span>
          <span className="font-mono text-[10px] text-zinc-500">v1.2</span>
        </div>

        {user ? (
          <div className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5">
            <Link href="/dashboard" onClick={() => setDrawerOpen(false)} className="block">
              <p className="truncate text-xs font-semibold text-white">{user.full_name}</p>
              <p className="text-[10px] uppercase tracking-wider text-amber-300">{user.learner_level}</p>
            </Link>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/auth"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 px-2 py-2 text-[11px] font-semibold text-zinc-200 transition hover:border-emerald-400/40"
            >
              <LogIn className="h-3.5 w-3.5" /> Log in
            </Link>
            <Link
              href="/auth?mode=register"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-400 px-2 py-2 text-[11px] font-bold text-zinc-950 transition hover:bg-emerald-300"
            >
              <UserPlus className="h-3.5 w-3.5" /> Join
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop Persistent Sidebar Rail */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.07] lg:block print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 border-r border-white/10 shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 bg-black/65 backdrop-blur-sm"
          />
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Slim Studio Utility Bar */}
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0b0b10]/85 backdrop-blur-md print:hidden">
          {offline && (
            <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-1.5 text-xs font-medium text-amber-200">
              <WifiOff className="h-3.5 w-3.5" />
              Offline Mode — Cached modules &amp; ≤4-qubit Browser Engine stay active (not Qiskit Aer).
            </div>
          )}
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(!drawerOpen)}
                className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5 lg:hidden"
                aria-label="Toggle workspace menu"
              >
                {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="flex items-center gap-2 text-xs">
                <span className="hidden text-zinc-500 sm:inline">QLearn Studio</span>
                <span className="hidden text-zinc-600 sm:inline">/</span>
                <span className="font-display text-sm font-semibold text-zinc-100">{pageTitle}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/mentor"
                className="hidden items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-200 transition hover:bg-purple-500/20 sm:inline-flex"
              >
                <Bot className="h-3.5 w-3.5" /> Ask QT
              </Link>
              <Link
                href="/circuit-lab"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-300"
              >
                <Cpu className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open Circuit Lab</span>
                <span className="sm:hidden">Lab</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-7 sm:px-6 lg:px-8">{children}</main>

        <footer className="border-t border-white/[0.06] bg-[#0a0a0f] px-4 py-5 text-[11px] text-zinc-500 sm:px-6 lg:px-8 print:hidden">
          <div className="mx-auto flex max-w-[1220px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold text-emerald-400">QLearn Studio</span> · SIH26140 ·
              Smart Education · Team ID 154581 (<span className="text-zinc-300">The Backpropagators</span>)
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/impact" className="hover:text-emerald-300">Impact Telemetry</Link>
              <Link href="/impact-lab" className="hover:text-emerald-300">QAOA City Lab</Link>
              <Link href="/instructor" className="hover:text-emerald-300">Faculty Console</Link>
              <Link href="/offline" className="hover:text-emerald-300">Offline Guide</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
