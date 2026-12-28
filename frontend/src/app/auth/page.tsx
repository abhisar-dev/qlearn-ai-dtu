"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, saveAuth } from "@/lib/api";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    if (searchParams.get("mode") === "register") {
      setMode("register");
    }
  }, [searchParams]);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [learnerLevel, setLearnerLevel] = useState("beginner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res =
        mode === "register"
          ? await api.register({ email, full_name: fullName, password, learner_level: learnerLevel })
          : await api.login({ email, password });
      saveAuth(res.access_token, res.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="sci-panel p-8">
        <div className="mb-6 space-y-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
            QLearn AI Account
          </p>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink">
            {mode === "login" ? "Sign in to QLearn AI" : "Create your account"}
          </h1>
          <p className="text-xs leading-relaxed text-ink-muted">
            Save circuits, track completed modules, and record verified quiz scores.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-md border border-line bg-subtle p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded py-1.5 transition ${
              mode === "login" ? "bg-surface text-ink shadow-sm" : "text-ink-muted hover:text-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded py-1.5 transition ${
              mode === "register" ? "bg-surface text-ink shadow-sm" : "text-ink-muted hover:text-ink"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="auth-full-name" className="mb-1 block text-xs font-medium text-ink">
                Full Name
              </label>
              <input
                id="auth-full-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="sci-input w-full px-3 py-2 text-sm"
                placeholder="e.g. Aarav Sharma"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-medium text-ink">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="sci-input w-full px-3 py-2 text-sm"
              placeholder="student@college.edu"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1 block text-xs font-medium text-ink">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="sci-input w-full px-3 py-2 text-sm"
              placeholder="8–72 characters"
            />
          </div>

          {mode === "register" && (
            <div>
              <label htmlFor="auth-level" className="mb-1 block text-xs font-medium text-ink">
                Starting Level
              </label>
              <select
                id="auth-level"
                value={learnerLevel}
                onChange={(e) => setLearnerLevel(e.target.value)}
                className="sci-input w-full px-3 py-2 text-sm"
              >
                <option value="beginner">Beginner (New to Quantum)</option>
                <option value="intermediate">Intermediate (Knows Qubits & Gates)</option>
                <option value="advanced">Advanced (Algorithms & Linear Algebra)</option>
              </select>
            </div>
          )}

          {error && (
            <p className="rounded-md border border-err/30 bg-err-soft px-3 py-2 text-xs text-err" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="sci-btn-primary w-full py-2.5 text-sm">
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-sm text-ink-muted">Loading authentication...</p>}>
      <AuthPageContent />
    </Suspense>
  );
}
