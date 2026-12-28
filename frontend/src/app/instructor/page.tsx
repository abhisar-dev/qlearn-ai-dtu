"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Flame, Lock, Users } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { InstructorAnalytics } from "@/lib/types";

function heatColor(pct: number, attempts: number): string {
  if (attempts === 0) return "bg-slate-800/60 text-slate-400";
  if (pct >= 60) return "bg-rose-500/30 text-rose-200 border border-rose-500/40";
  if (pct >= 30) return "bg-amber-500/25 text-amber-200 border border-amber-500/40";
  return "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30";
}

export default function InstructorConsolePage() {
  const [data, setData] = useState<InstructorAnalytics | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api
      .getInstructorAnalytics()
      .then(setData)
      .catch((err) => {
        if (err instanceof ApiError) {
          setErrorCode(err.status);
          setStatusMsg(err.message);
        } else {
          setStatusMsg(err instanceof Error ? err.message : "Failed to load faculty console.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const resp = await fetch(api.getInstructorExportCsvUrl(), { credentials: "include" });
      if (!resp.ok) throw new Error(`Export failed (${resp.status})`);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "qlearn-cohort-report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "CSV export failed.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-400">Checking educator authorization...</p>;

  if (errorCode === 401 || errorCode === 403 || !data) {
    return (
      <div className="quantum-card mx-auto max-w-xl space-y-4 p-8 text-center">
        <Lock className="mx-auto h-10 w-10 text-amber-400" />
        <h1 className="text-2xl font-bold text-white">Faculty Classroom Console</h1>
        <p className="text-sm text-slate-400">
          {statusMsg || "This view is restricted to authorized instructor or admin accounts (RBAC enforced on FastAPI)."}
        </p>
        <p className="rounded-lg border border-slate-800 bg-[#080d19] p-3 text-xs text-slate-300">
          In local development/demo environments, a seeded faculty account (<code className="font-mono text-sky-300">instructor@qlearn.ai</code>) is available via <code className="font-mono text-slate-400">DEMO_INSTRUCTOR_PASSWORD</code>. Students cannot self-elevate to instructor role.
        </p>
        <Link
          href="/auth"
          className="inline-block rounded-xl bg-sky-400 px-6 py-2.5 text-xs font-bold text-slate-950"
        >
          Sign In with Faculty Account
        </Link>
      </div>
    );
  }

  const cs = data.cohort_summary;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300">
            <Users className="h-3.5 w-3.5" /> Educator RBAC · Live Database Cohort Aggregations
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white">Faculty Classroom Console</h1>
          <p className="mt-1 text-sm text-slate-400">
            Identify exact quantum misconceptions from graded quiz attempts, inspect challenge pass-rate bottlenecks, and export formula-safe CSV reports.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {exporting ? "Exporting..." : "Export Cohort CSV"}
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="quantum-card p-5">
          <p className="text-xs text-slate-400">Enrolled Students</p>
          <p className="mt-1 font-mono text-2xl font-bold text-sky-300">
            {cs.total_students} <span className="text-xs font-normal text-slate-400">({cs.active_students} active)</span>
          </p>
        </div>
        <div className="quantum-card p-5">
          <p className="text-xs text-slate-400">Cohort Avg Quiz Score</p>
          <p className="mt-1 font-mono text-2xl font-bold text-violet-300">
            {cs.average_quiz_score !== null ? `${cs.average_quiz_score}%` : "—"}
          </p>
        </div>
        <div className="quantum-card p-5">
          <p className="text-xs text-slate-400">Total Quiz Attempts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-300">{cs.total_quiz_attempts}</p>
        </div>
        <div className="quantum-card p-5">
          <p className="text-xs text-slate-400">Total Simulations Run</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-300">{cs.total_simulations_run}</p>
        </div>
      </div>

      {/* Live Misconception Heatmap */}
      <section className="quantum-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Flame className="h-4 w-4 text-rose-400" />
            Live Per-Question Misconception Heatmap
          </h2>
          <span className="text-[11px] text-slate-400">Sorted highest miss rate first</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3">Topic</th>
                <th className="py-2 pr-3">Question</th>
                <th className="py-2 pr-3">Attempts</th>
                <th className="py-2 pr-3">Missed</th>
                <th className="py-2">Miss Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.misconception_heatmap.map((row) => (
                <tr key={`${row.quiz_slug}-${row.question_id}`}>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-sky-300">{row.topic}</td>
                  <td className="max-w-md py-2.5 pr-3 text-slate-200">{row.prompt}</td>
                  <td className="py-2.5 pr-3 font-mono text-slate-300">{row.attempts}</td>
                  <td className="py-2.5 pr-3 font-mono text-rose-300">{row.missed}</td>
                  <td className="py-2.5">
                    <span className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-bold ${heatColor(row.miss_rate_pct, row.attempts)}`}>
                      {row.attempts === 0 ? "No data" : `${row.miss_rate_pct}%`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Challenge Pass Rates */}
      <section className="quantum-card space-y-4 p-5">
        <h2 className="text-base font-bold text-white">Hands-On Challenge Pass Rates</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.challenge_pass_rates.map((ch) => (
            <div key={ch.slug} className="rounded-xl border border-slate-800 bg-[#080d19] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">{ch.title}</span>
                <span className="font-mono text-emerald-300">{ch.pass_rate_pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
                  style={{ width: `${Math.min(100, Math.max(0, ch.pass_rate_pct))}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {ch.passed}/{ch.attempts} attempts passed · {ch.unique_students_passed} unique learner(s)
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cohort Roster */}
      <section className="quantum-card overflow-x-auto p-5">
        <h2 className="mb-3 text-base font-bold text-white">Student Cohort Roster</h2>
        {data.students.length === 0 ? (
          <p className="text-xs text-slate-400">No students enrolled yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">Lessons</th>
                <th className="py-2 pr-3">Avg Quiz</th>
                <th className="py-2 pr-3">Challenges</th>
                <th className="py-2">Passport</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.students.map((s) => (
                <tr key={s.id}>
                  <td className="py-2 pr-3 font-semibold text-white">{s.full_name}</td>
                  <td className="py-2 pr-3 text-slate-400">{s.email}</td>
                  <td className="py-2 pr-3 capitalize text-indigo-300">{s.learner_level}</td>
                  <td className="py-2 pr-3 font-mono text-cyan-300">{s.lessons_completed}</td>
                  <td className="py-2 pr-3 font-mono text-violet-300">
                    {s.average_quiz_score !== null ? `${s.average_quiz_score}%` : "—"}
                  </td>
                  <td className="py-2 pr-3 font-mono text-emerald-300">{s.challenges_passed}</td>
                  <td className="py-2">
                    {s.public_passport_enabled ? (
                      <Link href={`/passport/${s.id}`} className="text-sky-300 hover:underline">
                        View
                      </Link>
                    ) : (
                      <span className="text-slate-500">Private</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
