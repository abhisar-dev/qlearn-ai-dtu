"use client";

import { useEffect, useState } from "react";
import { Globe2, Play, Sparkles } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import type { ImpactScenario, ImpactSolveResult } from "@/lib/types";

export default function ImpactLabPage() {
  const [scenarios, setScenarios] = useState<ImpactScenario[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [depthP, setDepthP] = useState<number>(2);
  const [loading, setLoading] = useState(true);
  const [solving, setSolving] = useState(false);
  const [result, setResult] = useState<ImpactSolveResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getImpactCases()
      .then((res) => {
        setScenarios(res.scenarios);
        if (res.scenarios.length > 0) {
          setSelectedSlug(res.scenarios[0].slug);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load impact scenarios."))
      .finally(() => setLoading(false));
  }, []);

  const activeScenario = scenarios.find((s) => s.slug === selectedSlug) || null;
  const activeAssignment =
    result && result.scenario.slug === selectedSlug ? result.recommended_bitstring : null;

  const handleSolve = async () => {
    if (!selectedSlug) return;
    setSolving(true);
    setError(null);
    try {
      const res = await api.solveImpactCase(selectedSlug, { depth_p: depthP, max_iter: 60 });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "QAOA optimization failed.");
    } finally {
      setSolving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <Globe2 className="h-3.5 w-3.5" /> Quantum for Your City · Applied QAOA Sandbox
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white">Real-World Impact Optimization Lab</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Solve weighted MaxCut civic logistics problems using genuine Qiskit <code className="font-mono text-sky-300">Statevector</code> + SciPy COBYLA optimization, benchmarked side-by-side against exact classical brute-force optima.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={depthP}
            onChange={(e) => setDepthP(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-slate-200"
            aria-label="QAOA circuit depth p"
          >
            <option value={1}>QAOA Depth p = 1</option>
            <option value={2}>QAOA Depth p = 2</option>
          </select>
          <button
            type="button"
            disabled={solving || !selectedSlug}
            onClick={handleSolve}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 hover:opacity-90 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {solving ? "Optimizing QAOA..." : "Solve with Qiskit QAOA"}
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-400">Loading civic optimization scenarios...</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {scenarios.map((s) => {
              const active = s.slug === selectedSlug;
              return (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(s.slug);
                    setError(null);
                  }}
                  className={`quantum-card text-left p-5 transition ${
                    active ? "border-emerald-400/70 bg-emerald-500/5" : "hover:border-slate-600"
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    {s.sdg}
                  </p>
                  <h2 className="mt-1.5 text-base font-bold text-white">{s.title}</h2>
                  <p className="mt-1.5 text-xs text-slate-400">{s.summary}</p>
                  <p className="mt-3 font-mono text-[11px] text-sky-300">
                    {s.nodes.length} nodes (qubits) · {s.edges.length} weighted conflicts
                  </p>
                </button>
              );
            })}
          </div>

          {activeScenario && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Interactive Weighted Graph SVG */}
              <div className="quantum-card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-white">
                    {activeScenario.title} — Partition Graph
                  </h2>
                  {activeAssignment && (
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                      Best QAOA Split: |{activeAssignment}⟩
                    </span>
                  )}
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060b19] p-3">
                  <svg viewBox="0 0 360 225" className="h-60 w-full">
                    {activeScenario.edges.map((e, i) => {
                      const nu = activeScenario.nodes.find((n) => n.id === e.u)!;
                      const nv = activeScenario.nodes.find((n) => n.id === e.v)!;
                      const isCut =
                        activeAssignment !== null && activeAssignment[e.u] !== activeAssignment[e.v];
                      const mx = (nu.x + nv.x) / 2;
                      const my = (nu.y + nv.y) / 2;
                      return (
                        <g key={i}>
                          <line
                            x1={nu.x}
                            y1={nu.y}
                            x2={nv.x}
                            y2={nv.y}
                            stroke={isCut ? "#34d399" : "#475569"}
                            strokeWidth={isCut ? 3 : 1.75}
                            strokeDasharray={isCut ? undefined : "4 4"}
                          />
                          <rect
                            x={mx - 28}
                            y={my - 9}
                            width={56}
                            height={18}
                            rx={5}
                            fill="#0b1324"
                            stroke={isCut ? "#34d399" : "#334155"}
                            strokeWidth={0.9}
                          />
                          <text
                            x={mx}
                            y={my + 3}
                            textAnchor="middle"
                            fontSize={9}
                            fill={isCut ? "#6ee7b7" : "#94a3b8"}
                            className="font-mono"
                          >
                            w={e.weight}
                          </text>
                        </g>
                      );
                    })}

                    {activeScenario.nodes.map((node) => {
                      const groupBit = activeAssignment ? activeAssignment[node.id] : null;
                      const fill =
                        groupBit === "0"
                          ? "#0ea5e9"
                          : groupBit === "1"
                          ? "#8b5cf6"
                          : "#1e293b";
                      const stroke =
                        groupBit === "0"
                          ? "#7dd3fc"
                          : groupBit === "1"
                          ? "#c4b5fd"
                          : "#64748b";
                      return (
                        <g key={node.id}>
                          <circle cx={node.x} cy={node.y} r={20} fill={fill} stroke={stroke} strokeWidth={2} />
                          <text
                            x={node.x}
                            y={node.y + 4}
                            textAnchor="middle"
                            fontSize={11}
                            fontWeight="bold"
                            fill="#ffffff"
                            className="font-mono"
                          >
                            q{node.id}
                          </text>
                          <text
                            x={node.x}
                            y={node.y + 34}
                            textAnchor="middle"
                            fontSize={10}
                            fill="#cbd5e1"
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="flex flex-wrap gap-4 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-sky-500" />
                    Bit 0: {activeScenario.group_labels["0"]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-violet-500" />
                    Bit 1: {activeScenario.group_labels["1"]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-emerald-400" />
                    Cut edge (maximized objective)
                  </span>
                </div>
              </div>

              {/* Optimization Results & COBYLA Convergence */}
              <div className="quantum-card space-y-4 p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  Qiskit QAOA vs. Exact Classical Brute-Force Optimum
                </h2>

                {!result || result.scenario.slug !== selectedSlug ? (
                  <div className="flex h-64 items-center justify-center rounded-xl border border-slate-800 bg-[#080d19] p-6 text-center text-xs text-slate-400">
                    Click <strong className="mx-1 text-emerald-300">Solve with Qiskit QAOA</strong> to run COBYLA variational optimization over the weighted MaxCut cost Hamiltonian for <strong className="mx-1 text-white">{activeScenario.title}</strong>.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-lg border border-slate-800 bg-[#080d19] p-3">
                        <p className="text-[10px] text-slate-400">QAOA Expected Cut</p>
                        <p className="mt-0.5 font-mono text-base font-bold text-sky-300">
                          {result.expected_cut_value.toFixed(2)}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#080d19] p-3">
                        <p className="text-[10px] text-slate-400">Classical Exact Opt</p>
                        <p className="mt-0.5 font-mono text-base font-bold text-emerald-300">
                          {result.exact_classical_optimum.toFixed(2)}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#080d19] p-3">
                        <p className="text-[10px] text-slate-400">Approx. Ratio</p>
                        <p className="mt-0.5 font-mono text-base font-bold text-violet-300">
                          {(result.approximation_ratio * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#080d19] p-3">
                        <p className="text-[10px] text-slate-400">P(Optimal)</p>
                        <p className="mt-0.5 font-mono text-base font-bold text-amber-300">
                          {(result.probability_of_exact_optimum * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={result.history}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                          <XAxis dataKey="iteration" stroke="#94a3b8" fontSize={10} />
                          <YAxis stroke="#94a3b8" fontSize={10} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0b1324",
                              borderColor: "#334155",
                              borderRadius: "0.5rem",
                              color: "#f8fafc",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            name="Expected Cut ⟨H_C⟩"
                            stroke="#34d399"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold text-slate-300">
                        Top Bitstring Assignments ({result.optimizer}, {result.iterations} evaluations)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.top_states.map((st) => (
                          <span
                            key={st.bits}
                            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                              st.is_optimal
                                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                                : "border-slate-700 bg-[#080d19] text-slate-300"
                            }`}
                          >
                            |{st.bits}⟩ · {(st.probability * 100).toFixed(1)}%
                            {st.is_optimal ? " ★" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          <p className="rounded-xl border border-slate-800 bg-[#09101f] px-4 py-3 text-xs text-slate-400">
            <strong className="text-slate-200">Educational Scope Note:</strong> These 3–4 node civic graphs are didactic scale models executed via exact Qiskit <code className="font-mono text-sky-300">Statevector</code> simulation (not quantum hardware advantage). Classical brute-force finds exact optima instantly at n ≤ 4; the goal is teaching how real-world weighted logistics map onto Ising/MaxCut QAOA cost Hamiltonians.
          </p>
        </>
      )}
    </div>
  );
}
