"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Vortex } from "@/components/ui/vortex";

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#040711]">
      <Vortex
        backgroundColor="#040711"
        baseHue={195}
        rangeHue={110}
        className="flex min-h-screen w-full flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-[#0a1020]/85 px-3.5 py-1 text-xs font-medium text-ink-muted backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            <span className="font-mono">Qiskit Aer 0.18.4 · Cryo-Sim Engine</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold-soft px-3.5 py-1 font-mono text-xs font-medium text-gold backdrop-blur-md">
            Team Outliers · DTU
          </div>
        </div>

        <h1 className="max-w-4xl text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-6xl md:text-7xl">
          QLearn AI{" "}
          <span className="bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#34D399] bg-clip-text text-transparent">
            Quantum Workspace
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-lg">
          Learn qubits visually, build 8-qubit circuits in 3D, run AST-validated Qiskit simulations, and get grounded explanations from QT — all in your browser.
        </p>

        <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            href="/overview"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-[0px_2px_0px_0px_#FFFFFF40_inset] transition hover:bg-[#1D4ED8]"
          >
            Enter Workspace <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/circuit-lab"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/10"
          >
            Launch 3D Circuit Lab
          </Link>
          <Link
            href="/auth"
            className="px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Sign In →
          </Link>
        </div>

        <dl className="mt-14 grid grid-cols-2 overflow-hidden rounded-xl border border-white/10 bg-[#070b17]/80 text-xs backdrop-blur-md sm:grid-cols-4">
          {[
            { k: "Modules", v: "11" },
            { k: "Algorithms", v: "6" },
            { k: "Verified gates", v: "12" },
            { k: "Backend tests", v: "265" },
          ].map((m, idx) => (
            <div
              key={m.k}
              className={`min-w-[130px] px-6 py-3.5 ${idx > 0 ? "border-t border-white/10 sm:border-l sm:border-t-0" : ""}`}
            >
              <dt className="text-[11px] text-slate-400">{m.k}</dt>
              <dd className="mt-0.5 font-mono text-xl font-semibold text-white">{m.v}</dd>
            </div>
          ))}
        </dl>
      </Vortex>
    </div>
  );
}
