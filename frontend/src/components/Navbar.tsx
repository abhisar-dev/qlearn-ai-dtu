"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, Moon, Sun, WifiOff, X } from "lucide-react";
import { api, clearAuth, getStoredUser, saveAuth } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/learn", label: "Learn" },
  { href: "/algorithms", label: "Algorithms" },
  { href: "/circuit-lab", label: "Circuit Lab" },
  { href: "/code-lab", label: "Code Lab" },
  { href: "/mentor", label: "QT Mentor" },
  { href: "/dashboard", label: "Progress" },
];

const SECONDARY_NAV = [
  { href: "/animations", label: "Interactive Explanations" },
  { href: "/quizzes", label: "Quizzes & Challenges" },
  { href: "/impact-lab", label: "Impact QAOA Lab" },
  { href: "/impact", label: "Impact Telemetry" },
  { href: "/instructor", label: "Faculty Console" },
  { href: "/offline", label: "Offline Guide" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();
    setIsDark(document.documentElement.classList.contains("dark"));
    if (getStoredUser()) {
      api.getMe().then((res) => saveAuth(undefined, res.user)).catch(() => undefined);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === "qlearn_user_profile") sync();
    };
    const updateOnline = () => setOffline(!navigator.onLine);
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    updateOnline();
    window.addEventListener("qlearn-auth-changed", sync);
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    document.addEventListener("mousedown", onDocClick);
    return () => {
      window.removeEventListener("qlearn-auth-changed", sync);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("qlearn-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore expired session
    }
    clearAuth();
    setMobileOpen(false);
    router.push("/");
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const isWorkspaceRoute = pathname === "/circuit-lab" || pathname === "/code-lab";

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface print:hidden">
        {offline && (
          <div className="flex items-center justify-center gap-2 border-b border-warn/20 bg-warn-soft px-4 py-1.5 text-xs font-medium text-warn">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            Offline mode — cached pages and the ≤4-qubit local statevector fallback stay active (not Qiskit Aer).
          </div>
        )}

        <div
          className={`mx-auto flex h-14 items-center justify-between gap-4 px-4 sm:px-6 ${
            isWorkspaceRoute ? "max-w-none" : "max-w-6xl"
          }`}
        >
          {/* Minimal geometric brand mark */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-ink">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-accent"
              >
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
                <line x1="12" y1="12" x2="17.2" y2="6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="17.2" cy="6.8" r="1.8" fill="currentColor" />
              </svg>
              <span className="font-serif text-[17px] font-semibold tracking-tight">QLearn AI</span>
            </Link>

            {/* Primary desktop links */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-md px-2.5 py-1.5 text-[13px] transition ${
                      active
                        ? "bg-accent-soft font-medium text-accent"
                        : "text-ink-muted hover:bg-subtle hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div ref={moreRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[13px] transition ${
                    SECONDARY_NAV.some((s) => isActive(s.href))
                      ? "bg-accent-soft font-medium text-accent"
                      : "text-ink-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  More <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {moreOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full mt-1.5 w-56 rounded-md border border-line bg-surface p-1 shadow-sm"
                  >
                    {SECONDARY_NAV.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded px-3 py-1.5 text-[13px] transition ${
                          isActive(item.href)
                            ? "bg-accent-soft font-medium text-accent"
                            : "text-ink-muted hover:bg-subtle hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right utility controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Light theme" : "Dark theme"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted transition hover:bg-subtle hover:text-ink"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-ink transition hover:bg-subtle"
                  >
                    {user.full_name}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    title="Sign out"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:bg-subtle hover:text-err"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-ink-muted transition hover:bg-subtle hover:text-ink"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth?mode=register"
                    className="sci-btn-primary px-3 py-1.5 text-[13px]"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:bg-subtle lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / tablet collapsible menu */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-line bg-surface px-4 py-3 lg:hidden"
          >
            <div className="grid gap-1 sm:grid-cols-2">
              {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-sm transition ${
                    isActive(item.href)
                      ? "bg-accent-soft font-medium text-accent"
                      : "text-ink-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="sci-btn-secondary w-full py-2 text-sm"
                >
                  Sign out ({user.full_name})
                </button>
              ) : (
                <>
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="sci-btn-secondary flex-1 py-2 text-sm"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth?mode=register"
                    onClick={() => setMobileOpen(false)}
                    className="sci-btn-primary flex-1 py-2 text-sm"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main
        className={
          isWorkspaceRoute
            ? "w-full flex-1"
            : "mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10"
        }
      >
        {children}
      </main>

      {!isWorkspaceRoute && (
        <footer className="border-t border-line bg-surface print:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              <span className="font-serif text-sm font-semibold text-ink">QLearn AI</span>
              <span className="mx-2 text-line-strong">·</span>
              Interactive quantum computing learning &amp; Qiskit Aer simulation workbench
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/animations" className="hover:text-ink">
                Explanations
              </Link>
              <Link href="/quizzes" className="hover:text-ink">
                Quizzes
              </Link>
              <Link href="/impact-lab" className="hover:text-ink">
                QAOA Impact Lab
              </Link>
              <Link href="/impact" className="hover:text-ink">
                Telemetry
              </Link>
              <Link href="/instructor" className="hover:text-ink">
                Faculty
              </Link>
              <Link href="/offline" className="hover:text-ink">
                Offline
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
