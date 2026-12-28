"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Atom, LogIn, LogOut, Menu, UserPlus, WifiOff, X } from "lucide-react";
import { api, clearAuth, getStoredUser, saveAuth } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

const NAV_LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/animations", label: "Animations" },
  { href: "/circuit-lab", label: "Circuit Lab" },
  { href: "/algorithms", label: "Algorithms" },
  { href: "/code-lab", label: "Code" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/dashboard", label: "Dashboard" },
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

    if (getStoredUser()) {
      api
        .getMe()
        .then((res) => saveAuth(undefined, res.user))
        .catch(() => undefined);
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
      // clear locally even if already expired
    }
    clearAuth();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#060a12]/85 backdrop-blur-md">
      {offline && (
        <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-1.5 text-xs font-medium text-amber-200">
          <WifiOff className="h-3.5 w-3.5" />
          Offline Mode — Cached lessons &amp; ≤4-qubit Browser Fallback Engine stay active in Circuit Lab (not Qiskit Aer).
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-tight text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-400">
            <Atom className="h-5 w-5" />
          </span>
          <span>
            QLearn <span className="text-sky-400">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link href="/dashboard" className="text-xs text-slate-300 hover:text-white">
                {user.full_name}{" "}
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] uppercase text-indigo-300">
                  {user.learner_level}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-sky-400/50 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/10"
              >
                <LogIn className="h-3.5 w-3.5" />
                Log in
              </Link>
              <Link
                href="/auth?mode=register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-300"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-800/80 bg-[#080d19] px-4 py-3 lg:hidden">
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
            <Link
              href="/mentor"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm text-sky-300 hover:bg-slate-800"
            >
              QT Mentor
            </Link>
            <Link
              href="/impact-lab"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm text-emerald-300 hover:bg-slate-800"
            >
              Impact Lab (QAOA)
            </Link>
            <Link
              href="/impact"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Live Impact
            </Link>
            <Link
              href="/instructor"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Faculty Console
            </Link>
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
                className="mt-2 rounded-lg bg-sky-400 px-3 py-2 text-center text-sm font-bold text-slate-950"
              >
                Log in / Sign up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
