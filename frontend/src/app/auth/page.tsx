"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Chrome, Github, Sparkles } from "lucide-react";
import { api, saveAuth } from "@/lib/api";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    if (searchParams.get("mode") === "register") {
      setMode("register");
    }
  }, [searchParams]);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [learnerLevel, setLearnerLevel] = useState("beginner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fullName = `${firstName} ${lastName}`.trim();
      const res =
        mode === "register"
          ? await api.register({
              email,
              full_name: fullName,
              password,
              learner_level: learnerLevel,
            })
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
    <div className="mx-auto w-full max-w-md py-8">
      <div className="cryo-glass mx-auto w-full rounded-2xl p-6 shadow-2xl md:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
            QLearn AI · Team Outliers
          </span>
          <span className="rounded border border-gold/30 bg-gold-soft px-2 py-0.5 font-mono text-[10px] text-gold">
            Quantum Auth
          </span>
        </div>

        <h1 className="mt-2 text-xl font-bold text-ink">
          {mode === "login" ? "Welcome back to QLearn AI" : "Welcome to QLearn AI"}
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-muted">
          {mode === "login"
            ? "Sign in to access saved quantum circuits, Qiskit runs, and your Skill Passport."
            : "Create your account to build 8-qubit circuits, track modules, and ask QT."}
        </p>

        {/* Mode Toggle */}
        <div className="mt-5 grid grid-cols-2 rounded-lg border border-line bg-[#141619] p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-md py-1.5 transition ${
              mode === "login"
                ? "bg-accent text-accent-fg shadow-sm"
                : "text-ink-muted hover:text-ink"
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
            className={`rounded-md py-1.5 transition ${
              mode === "register"
                ? "bg-accent text-accent-fg shadow-sm"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form className="mt-6" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="mb-4 flex flex-col space-y-2 md:flex-row md:space-x-2 md:space-y-0">
              <LabelInputContainer>
                <Label htmlFor="firstname">First name</Label>
                <Input
                  id="firstname"
                  placeholder="Aarav"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </LabelInputContainer>
              <LabelInputContainer>
                <Label htmlFor="lastname">Last name</Label>
                <Input
                  id="lastname"
                  placeholder="Sharma"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </LabelInputContainer>
            </div>
          )}

          <LabelInputContainer className="mb-4">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              placeholder="student@dtu.ac.in"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </LabelInputContainer>

          <LabelInputContainer className={mode === "register" ? "mb-4" : "mb-6"}>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              placeholder="••••••••"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </LabelInputContainer>

          {mode === "register" && (
            <LabelInputContainer className="mb-6">
              <Label htmlFor="auth-level">Starting Quantum Level</Label>
              <select
                id="auth-level"
                value={learnerLevel}
                onChange={(e) => setLearnerLevel(e.target.value)}
                className="flex h-10 w-full rounded-md border border-line bg-[#111318] px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="beginner">Beginner (New to Quantum)</option>
                <option value="intermediate">Intermediate (Qubits & Gates)</option>
                <option value="advanced">Advanced (Algorithms & Linear Algebra)</option>
              </select>
            </LabelInputContainer>
          )}

          {error && (
            <p
              className="mb-4 rounded-md border border-err/30 bg-err-soft px-3 py-2 text-xs text-err"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-[#161922] to-[#262b38] font-medium text-white shadow-[0px_1px_0px_0px_#ffffff20_inset,0px_-1px_0px_0px_#ffffff15_inset] transition hover:brightness-110 disabled:opacity-50"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign in →"
              : "Sign up →"}
            <BottomGradient />
          </button>

          <div className="my-6 h-[1px] w-full bg-gradient-to-r from-transparent via-line-strong to-transparent" />

          <div className="flex flex-col space-y-3">
            <button
              className="group/btn relative flex h-10 w-full items-center justify-start space-x-2.5 rounded-md border border-line bg-[#14161a] px-4 text-sm font-medium text-ink transition hover:border-line-strong"
              type="button"
              onClick={() => router.push("/circuit-lab")}
            >
              <Sparkles className="h-4 w-4 text-accent" />
              <span>Continue as Guest in 3D Circuit Lab</span>
              <BottomGradient />
            </button>
            <button
              className="group/btn relative flex h-10 w-full items-center justify-start space-x-2.5 rounded-md border border-line bg-[#14161a] px-4 text-sm font-medium text-ink-muted transition hover:border-line-strong hover:text-ink"
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              <Github className="h-4 w-4" />
              <span>{mode === "login" ? "New here? Create Account" : "Already have an account? Sign In"}</span>
              <BottomGradient />
            </button>
            <button
              className="group/btn relative flex h-10 w-full items-center justify-start space-x-2.5 rounded-md border border-line bg-[#14161a] px-4 text-sm font-medium text-ink-muted transition hover:border-line-strong hover:text-ink"
              type="button"
              onClick={() => router.push("/algorithms")}
            >
              <Chrome className="h-4 w-4" />
              <span>Explore Algorithms Without Login</span>
              <BottomGradient />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return <div className={`flex w-full flex-col space-y-2 ${className}`}>{children}</div>;
};

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <p className="py-10 text-center text-sm text-ink-muted">Loading authentication...</p>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
