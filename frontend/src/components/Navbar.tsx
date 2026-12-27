"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Atom, LogOut, Menu, WifiOff, X } from "lucide-react";
import { api, clearAuth, getStoredUser, saveAuth } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/learn", label: "Learn" },
  { href: "/animations", label: "Animations" },
  { href: "/circuit-lab", label: "Circuit Lab" },
  { href: "/algorithms", label: "Algorithms" },
  { href: "/code-lab", label: "Code Lab" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/mentor", label: "QT Mentor" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();

    // Verify HttpOnly session cookie with backend on initial mount if profile is cached
    if (getStoredUser()) {
      api
        .getMe()
        .then((res) => saveAuth(undefined, res.user))
        .catch(() => {
          // 401 handler inside apiFetch clears stale cached display profile
        });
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
      // clear locally even if session already expired
    }
    clearAuth();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-900/60 bg-[#060b19]/90 backdrop-blur-md">
      {offline && (
        <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-1.5 text-xs font-medium text-amber-200">
          <WifiOff className="h-3.5 w-3.5" />
          Offline Mode — Cached learning pages & animations stay available; Qiskit Aer simulation requires connectivity.
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 text-slate-950">
            <Atom className="h-5 w-5" />
          </span>
          <span>
            QLearn <span className="text-cyan-400">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-xs text-slate-300">
                {user.full_name}{" "}
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] uppercase text-indigo-300">
                  {user.learner_level}
                </span>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-indigo-900/60 bg-[#080f24] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  handleLogout();
                }}
                className="mt-2 rounded-lg border border-slate-700 px-3 py-2 text-left text-sm text-slate-300"
              >
                Logout ({user.full_name})
              </button>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-lg bg-cyan-500 px-3 py-2 text-center text-sm font-semibold text-slate-950"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
