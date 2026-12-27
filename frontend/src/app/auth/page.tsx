"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Atom } from "lucide-react";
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
    <div className="mx-auto max-w-md py-8">
      <div className="quantum-card p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 text-slate-950">
            <Atom className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-white">
              {mode === "login" ? "Sign in to QLearn AI" : "Create your QLearn AI account"}
            </h1>
            <p className="text-xs text-slate-400">Save circuits, track lessons, and earn quiz scores.</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#080f24] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 ${mode === "login" ? "bg-indigo-600 text-white" : "text-slate-400"}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg py-2 ${mode === "register" ? "bg-indigo-600 text-white" : "text-slate-400"}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                placeholder="e.g. Aarav Sharma"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              placeholder="student@college.edu"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              placeholder="8–72 characters"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Starting Level</label>
              <select
                value={learnerLevel}
                onChange={(e) => setLearnerLevel(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-sm text-white"
              >
                <option value="beginner">Beginner (New to Quantum)</option>
                <option value="intermediate">Intermediate (Knows Qubits & Gates)</option>
                <option value="advanced">Advanced (Algorithms & Linear Algebra)</option>
              </select>
            </div>
          )}

          {error && <p className="rounded-lg bg-rose-500/10 p-2.5 text-xs text-rose-300">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-400">Loading authentication...</p>}>
      <AuthPageContent />
    </Suspense>
  );
}
