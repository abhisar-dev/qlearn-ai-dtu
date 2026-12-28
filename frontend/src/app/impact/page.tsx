"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import type { ImpactMetrics } from "@/lib/types";

export default function ImpactTelemetryPage() {
  const [data, setData] = useState<ImpactMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getImpactMetrics()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load live telemetry."));
  }, []);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-semibold text-sky-300">
          <BarChart3 className="h-3.5 w-3.5" /> Verified Live Database Telemetry · Social Enterprise Model
        </span>
        <h1 className="text-3xl font-bold text-white">Impact Telemetry & Sustainability</h1>
        <p className="max-w-2xl text-sm text-slate-400">
          Honest, real-time counters pulled directly from the active QLearn AI database alongside UN SDG alignment and our cross-subsidized access model.
        </p>
      </div>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      {!data ? (
        <p className="text-sm text-slate-400">Querying live database telemetry...</p>
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">Live Platform Counters</h2>
              <span className="font-mono text-[11px] text-emerald-300">
                source: {data.data_source} · measured {new Date(data.measured_at).toLocaleTimeString()}
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Registered Learners", val: data.metrics.learners, color: "text-sky-300" },
                { label: "Qiskit Simulations Run", val: data.metrics.simulations_run, color: "text-indigo-300" },
                { label: "Lessons Completed", val: data.metrics.lessons_completed, color: "text-emerald-300" },
                { label: "Challenges Passed", val: data.metrics.challenges_passed, color: "text-amber-300" },
                { label: "Saved Circuits (IR v1)", val: data.metrics.saved_circuits, color: "text-violet-300" },
                { label: "Quiz Attempts Graded", val: data.metrics.quiz_attempts, color: "text-cyan-300" },
                {
                  label: "Cohort Avg Quiz Score",
                  val: data.metrics.average_quiz_score !== null ? `${data.metrics.average_quiz_score}%` : "—",
                  color: "text-white",
                },
                { label: "Active Educators", val: data.metrics.educators, color: "text-rose-300" },
              ].map((kpi) => (
                <div key={kpi.label} className="quantum-card p-5">
                  <p className="text-xs text-slate-400">{kpi.label}</p>
                  <p className={`mt-1 text-2xl font-extrabold font-mono ${kpi.color}`}>{kpi.val}</p>
                </div>
              ))}
            </div>
            <p className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-2.5 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {data.transparency_note}
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Globe2 className="h-5 w-5 text-emerald-400" />
              UN SDG Alignment
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {data.sdg_alignment.map((item) => (
                <div key={item.sdg} className="quantum-card space-y-2 p-5">
                  <span className="inline-block rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    {item.sdg}
                  </span>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white">Cross-Subsidized Social Enterprise Model</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {data.social_enterprise_model.map((tier, idx) => (
                <div
                  key={tier.tier}
                  className={`quantum-card flex flex-col justify-between space-y-4 p-6 ${
                    idx === 0 ? "border-emerald-500/40" : idx === 1 ? "border-sky-500/40" : "border-violet-500/40"
                  }`}
                >
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {tier.subsidy_role}
                    </span>
                    <h3 className="text-lg font-bold text-white">{tier.tier}</h3>
                    <p className="font-mono text-xl font-extrabold text-sky-300">{tier.price_label}</p>
                    <ul className="space-y-1.5 pt-2 text-xs text-slate-300">
                      {tier.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/impact-lab"
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Launch Applied QAOA Impact Lab →
            </Link>
            <Link
              href="/instructor"
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400"
            >
              Open Faculty Console
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
