"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, Copy, Printer, ShieldAlert, ShieldCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { PassportData } from "@/lib/types";

export default function SkillPassportPage() {
  const params = useParams();
  const userId = String(params?.userId || "");
  const [data, setData] = useState<PassportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    verified_at: string;
    algorithm: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!userId) return;
    api
      .getPassport(userId)
      .then(setData)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          setError("This learner's Quantum Skill Passport is currently set to private. The owner can enable public sharing from their Dashboard.");
        } else {
          setError(err instanceof Error ? err.message : "Could not load Skill Passport.");
        }
      });
  }, [userId]);

  const handleVerify = async () => {
    if (!data) return;
    setVerifying(true);
    try {
      const res = await api.verifyPassport(userId, data.integrity.digest);
      setVerifyResult({
        valid: res.valid,
        verified_at: res.verified_at,
        algorithm: res.algorithm,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification check failed.");
    } finally {
      setVerifying(false);
    }
  };

  const handleCopy = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (error) {
    return (
      <div className="quantum-card mx-auto max-w-xl space-y-4 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-400" />
        <h1 className="text-xl font-bold text-white">Skill Passport Unavailable</h1>
        <p className="text-sm text-slate-400">{error}</p>
        <Link href="/dashboard" className="inline-block rounded-xl bg-sky-400 px-5 py-2 text-xs font-bold text-slate-950">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-slate-400">Loading verified Skill Passport...</p>;
  }

  const p = data.passport;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard" className="text-xs text-sky-400 hover:underline">
          ← Back to Dashboard
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-sky-400"
          >
            <Copy className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Copy Share Link"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-sky-400"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
          <button
            type="button"
            disabled={verifying}
            onClick={handleVerify}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {verifying ? "Verifying..." : "Verify Integrity"}
          </button>
        </div>
      </div>

      {/* Printable Certificate Card */}
      <div className="quantum-card space-y-6 border-cyan-500/40 bg-gradient-to-br from-[#091225] to-[#0d1934] p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300">
              <Award className="h-4 w-4" /> QLearn AI · Proof-of-Work Skill Passport
            </span>
            <h1 className="text-3xl font-extrabold text-white">{p.full_name}</h1>
            <p className="text-xs text-slate-400">
              Level: <span className="capitalize text-indigo-300">{p.learner_level}</span> · Member since{" "}
              {p.member_since || "—"} · Sharing:{" "}
              <span className={data.public_sharing_enabled ? "text-emerald-300" : "text-amber-300"}>
                {data.public_sharing_enabled ? "Public (Opt-in)" : "Private (Owner View)"}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-right font-mono text-[11px] text-cyan-200">
            <div>QLEARN STUDIO</div>
            <div className="text-slate-400">ID: {p.user_id.slice(0, 13)}…</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-[#070d1c] p-4">
            <p className="text-[11px] text-slate-400">Lessons Completed</p>
            <p className="mt-1 font-mono text-2xl font-bold text-cyan-300">
              {p.lessons_completed}/{p.total_lessons}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#070d1c] p-4">
            <p className="text-[11px] text-slate-400">Challenges Passed</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-300">
              {p.challenges_passed}/{p.total_challenges}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#070d1c] p-4">
            <p className="text-[11px] text-slate-400">Avg Quiz Score</p>
            <p className="mt-1 font-mono text-2xl font-bold text-violet-300">
              {p.average_quiz_score !== null ? `${p.average_quiz_score}%` : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#070d1c] p-4">
            <p className="text-[11px] text-slate-400">Saved Circuits</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-300">{p.saved_circuits_count}</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Verified Qiskit Challenges
            </h2>
            {p.passed_challenge_slugs.length === 0 ? (
              <p className="text-xs text-slate-500">No verified challenges passed yet.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {p.passed_challenge_slugs.map((slug) => (
                  <li
                    key={slug}
                    className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-emerald-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="capitalize">{slug.replace("challenge-", "").replace(/-/g, " ")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Best Quiz Scores (Backend-Graded)
            </h2>
            {Object.keys(p.best_quiz_scores).length === 0 ? (
              <p className="text-xs text-slate-500">No graded quizzes recorded yet.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {Object.entries(p.best_quiz_scores).map(([slug, score]) => (
                  <li
                    key={slug}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#070d1c] px-3 py-1.5"
                  >
                    <span className="capitalize text-slate-200">{slug.replace(/-/g, " ")}</span>
                    <span className="font-mono font-bold text-cyan-300">{score}%</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Cryptographic Integrity Block */}
        <div className="space-y-2 rounded-xl border border-slate-800 bg-[#060b19] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">
              Server Integrity Digest ({data.integrity.algorithm})
            </span>
            {verifyResult && (
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  verifyResult.valid
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                {verifyResult.valid ? "✓ VERIFIED MATCH" : "✗ MISMATCH"}
              </span>
            )}
          </div>
          <code className="block break-all rounded bg-slate-950 p-2 font-mono text-[11px] text-sky-300">
            {data.integrity.digest}
          </code>
          <p className="text-[11px] text-slate-400">{data.integrity.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
