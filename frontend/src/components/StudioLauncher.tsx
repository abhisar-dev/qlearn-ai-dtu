"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bot, Cpu, FlaskConical, Globe2 } from "lucide-react";

const TABS = [
  {
    id: "circuit",
    label: "Circuit Lab",
    icon: Cpu,
    badge: "1–8 Qubits · 12 Gates",
    title: "Drag-and-Drop Builder + Real-Hardware Noise Lab",
    desc: "Compose circuits on interactive wires, step gate-by-gate across reduced Bloch vectors, inject Qiskit Aer depolarizing & readout errors, or run completely offline with our ≤4-qubit Kraus JS engine.",
    snippet: `qc.h(0)
qc.cx(0, 1)      # Bell |Φ+⟩ entanglement
qc.measure_all() # Ideal vs. Noisy Aer comparison`,
    metricA: { k: "Online Engine", v: "Qiskit Aer 0.18.4" },
    metricB: { k: "Offline Fallback", v: "≤4q TS Kraus" },
    href: "/circuit-lab",
    cta: "Launch Circuit Lab",
    accent: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    id: "impact",
    label: "Impact QAOA",
    icon: Globe2,
    badge: "UN SDG Sandbox",
    title: "Quantum for Your City — Weighted MaxCut",
    desc: "Optimize rural vaccine cold-chain delivery vans, village solar microgrid loads, and disaster response shifts using Qiskit Statevector + SciPy COBYLA, compared directly against exact classical brute-force optima.",
    snippet: `scenario = "rural-vaccine-routing"
# QAOA (p=2) vs exact classical brute-force
expected_cut = 10.05 / 11.00  # 91.3% ratio`,
    metricA: { k: "Scenarios", v: "3 Civic Graphs" },
    metricB: { k: "Exact Ratio", v: "91.3% (p=2)" },
    href: "/impact-lab",
    cta: "Open Impact QAOA Lab",
    accent: "text-amber-300 border-amber-500/30 bg-amber-500/10",
  },
  {
    id: "vqe",
    label: "Real H₂ VQE",
    icon: FlaskConical,
    badge: "STO-3G Chemistry",
    title: "Molecular Hydrogen Ground-State Solver",
    desc: "Run variational quantum eigensolver optimization directly on the published 2-qubit parity-reduced H₂ Hamiltonian (R = 0.735 Å, O'Malley et al. PRX 2016) and reach chemical accuracy (< 1.6 mHa).",
    snippet: `H_el = -1.05237·II + 0.39794·IZ - 0.39794·ZI
       - 0.01128·ZZ + 0.18093·XX  # Hartree
E_total = -1.1373 Ha  # chem. accuracy ✓`,
    metricA: { k: "Bond Length", v: "0.735 Å" },
    metricB: { k: "Fidelity", v: "1.00000" },
    href: "/algorithms/vqe",
    cta: "Solve H₂ Molecule",
    accent: "text-purple-300 border-purple-500/30 bg-purple-500/10",
  },
  {
    id: "qt",
    label: "QT Mentor",
    icon: Bot,
    badge: "5 Languages",
    title: "Context-Grounded AI Quantum Tutor",
    desc: "QT reads your exact Circuit IR, Qiskit Aer counts, and reduced Bloch purity before replying — explaining entanglement honestly in English, Hinglish, हिन्दी, বাংলা, or தமிழ் with zero hallucinated results.",
    snippet: `mode: "offline_grounded" | "live_llm"
languages: ["en", "hinglish", "hi", "bn", "ta"]
guardrails: injection_block + partial_trace_check`,
    metricA: { k: "Grounding", v: "Real Aer Output" },
    metricB: { k: "Security", v: "Injection-Safe" },
    href: "/mentor",
    cta: "Chat with QT",
    accent: "text-teal-300 border-teal-500/30 bg-teal-500/10",
  },
];

export default function StudioLauncher() {
  const [activeId, setActiveId] = useState("circuit");
  const tab = TABS.find((t) => t.id === activeId) || TABS[0];
  const Icon = tab.icon;

  return (
    <div className="quantum-card flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/[0.07] bg-[#0b0b10] p-1">
            {TABS.map((t) => {
              const TIcon = t.icon;
              const selected = t.id === activeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? "bg-white/10 text-white shadow-sm ring-1 ring-white/15"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <TIcon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tab.accent}`}>
            {tab.badge}
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Icon className="h-5 w-5 text-emerald-400" />
            {tab.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">{tab.desc}</p>
        </div>

        <pre className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#09090d] p-4 font-mono text-xs leading-relaxed text-emerald-200/95">
          {tab.snippet}
        </pre>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
        <div className="flex gap-5 text-xs">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">{tab.metricA.k}</p>
            <p className="font-mono font-semibold text-zinc-100">{tab.metricA.v}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">{tab.metricB.k}</p>
            <p className="font-mono font-semibold text-emerald-300">{tab.metricB.v}</p>
          </div>
        </div>
        <Link
          href={tab.href}
          className="cta-glow inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-300"
        >
          {tab.cta} <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
