"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Cpu, Plus, RotateCcw, Trophy, XCircle } from "lucide-react";
import { api, getStoredUser } from "@/lib/api";
import type { CircuitIR, GateName, GateOperation } from "@/lib/types";

type QuizItem = Awaited<ReturnType<typeof api.getQuizzes>>["quizzes"][number];
type ChallengeItem = Awaited<ReturnType<typeof api.getChallenges>>["challenges"][number];

const ALL_GATES: { label: string; gate: GateName; kind: "single" | "rotation" | "controlled" | "swap" }[] = [
  { label: "H", gate: "h", kind: "single" },
  { label: "X", gate: "x", kind: "single" },
  { label: "Y", gate: "y", kind: "single" },
  { label: "Z", gate: "z", kind: "single" },
  { label: "S", gate: "s", kind: "single" },
  { label: "T", gate: "t", kind: "single" },
  { label: "RX(θ)", gate: "rx", kind: "rotation" },
  { label: "RY(θ)", gate: "ry", kind: "rotation" },
  { label: "RZ(θ)", gate: "rz", kind: "rotation" },
  { label: "CNOT", gate: "cx", kind: "controlled" },
  { label: "CZ", gate: "cz", kind: "controlled" },
  { label: "SWAP", gate: "swap", kind: "swap" },
];

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<Awaited<ReturnType<typeof api.submitQuiz>> | null>(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);

  const [challengeOps, setChallengeOps] = useState<Record<string, GateOperation[]>>({});
  const [gateChoice, setGateChoice] = useState<
    Record<string, { gate: GateName; ctrl: number; tgt: number; tgt2: number; theta: string }>
  >({});
  const [challengeFeedback, setChallengeFeedback] = useState<
    Record<string, { passed: boolean; feedback: string }>
  >({});
  const [challengeErrors, setChallengeErrors] = useState<Record<string, string | null>>({});
  const [verifyingSlug, setVerifyingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getQuizzes(), api.getChallenges()])
      .then(([qRes, cRes]) => {
        setQuizzes(qRes.quizzes);
        setChallenges(cRes.challenges);
        if (qRes.quizzes.length > 0) setSelectedQuiz(qRes.quizzes[0]);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load quizzes."));
  }, []);

  const handleSubmitQuiz = async () => {
    if (!selectedQuiz) return;
    if (!getStoredUser()) {
      setError("Please sign in first so the backend can grade and persist your quiz attempt.");
      return;
    }
    setQuizSubmitting(true);
    setError(null);
    try {
      const res = await api.submitQuiz(selectedQuiz.slug, answers);
      setQuizResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Quiz submission failed.");
    } finally {
      setQuizSubmitting(false);
    }
  };

  const getChoice = (slug: string) =>
    gateChoice[slug] || { gate: "h" as GateName, ctrl: 0, tgt: 0, tgt2: 1, theta: "1.5708" };

  const addChallengeGate = (ch: ChallengeItem) => {
    const choice = getChoice(ch.slug);
    const meta = ALL_GATES.find((g) => g.gate === choice.gate) || ALL_GATES[0];
    setChallengeErrors((prev) => ({ ...prev, [ch.slug]: null }));

    let op: GateOperation;
    if (meta.kind === "single") {
      op = { gate: choice.gate, controls: [], targets: [choice.tgt], parameters: [] };
    } else if (meta.kind === "rotation") {
      const val = Number(choice.theta);
      if (!Number.isFinite(val)) {
        setChallengeErrors((prev) => ({ ...prev, [ch.slug]: "Angle θ must be a finite number (radians)." }));
        return;
      }
      op = { gate: choice.gate, controls: [], targets: [choice.tgt], parameters: [val] };
    } else if (meta.kind === "controlled") {
      if (choice.ctrl === choice.tgt) {
        setChallengeErrors((prev) => ({ ...prev, [ch.slug]: "Control and target qubits must be distinct." }));
        return;
      }
      op = { gate: choice.gate, controls: [choice.ctrl], targets: [choice.tgt], parameters: [] };
    } else {
      if (choice.tgt === choice.tgt2) {
        setChallengeErrors((prev) => ({ ...prev, [ch.slug]: "SWAP requires two distinct qubits." }));
        return;
      }
      op = { gate: "swap", controls: [], targets: [choice.tgt, choice.tgt2], parameters: [] };
    }
    setChallengeOps((prev) => ({ ...prev, [ch.slug]: [...(prev[ch.slug] || []), op] }));
  };

  const removeChallengeGate = (slug: string, idx: number) => {
    setChallengeOps((prev) => ({
      ...prev,
      [slug]: (prev[slug] || []).filter((_, i) => i !== idx),
    }));
  };

  const handleVerifyChallenge = async (ch: ChallengeItem) => {
    if (!getStoredUser()) {
      setChallengeErrors((prev) => ({
        ...prev,
        [ch.slug]: "Please sign in first to submit hands-on circuit challenges.",
      }));
      return;
    }
    const ops = challengeOps[ch.slug] || [];
    const circuit: CircuitIR = {
      schema_version: 1,
      qubits: ch.required_qubits,
      classical_bits: ch.required_qubits,
      operations: ops,
      measurements: Array.from({ length: ch.required_qubits }, (_, i) => ({
        qubit: i,
        classical_bit: i,
      })),
    };
    setChallengeErrors((prev) => ({ ...prev, [ch.slug]: null }));
    setVerifyingSlug(ch.slug);
    try {
      const res = await api.submitChallenge(ch.slug, circuit);
      setChallengeFeedback((prev) => ({
        ...prev,
        [ch.slug]: { passed: res.passed, feedback: res.feedback },
      }));
    } catch (err) {
      setChallengeErrors((prev) => ({
        ...prev,
        [ch.slug]: err instanceof Error ? err.message : "Challenge verification failed.",
      }));
    } finally {
      setVerifyingSlug(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Quizzes & Circuit Challenges</h1>
        <p className="mt-1 text-sm text-slate-400">
          Every quiz is graded exclusively on the backend and every circuit challenge is verified via live Qiskit Aer simulation (including phase-sensitive fidelity checks on entangled targets).
        </p>
      </div>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Trophy className="h-5 w-5 text-amber-400" /> Checkpoint Quizzes
        </h2>
        <div className="flex flex-wrap gap-2">
          {quizzes.map((q) => (
            <button
              key={q.slug}
              onClick={() => {
                setSelectedQuiz(q);
                setAnswers({});
                setQuizResult(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                selectedQuiz?.slug === q.slug
                  ? "bg-cyan-500 text-slate-950"
                  : "border border-slate-700 bg-[#0d152c] text-slate-300"
              }`}
            >
              {q.title}
            </button>
          ))}
        </div>

        {selectedQuiz && (
          <div className="quantum-card space-y-5 p-6">
            <div>
              <h3 className="text-lg font-bold text-white">{selectedQuiz.title}</h3>
              <p className="text-xs text-slate-400">{selectedQuiz.description}</p>
            </div>
            <div className="space-y-4">
              {selectedQuiz.questions.map((q, idx) => (
                <div key={q.id} className="space-y-2.5 rounded-xl border border-slate-800 bg-[#080f24] p-4">
                  <p className="text-sm font-semibold text-slate-100">
                    {idx + 1}. {q.prompt}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`rounded-lg border px-3 py-2 text-left text-xs ${
                          answers[q.id] === optIdx
                            ? "border-cyan-400 bg-cyan-500/15 text-white"
                            : "border-slate-700 text-slate-300 hover:border-slate-500"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleSubmitQuiz}
              disabled={quizSubmitting}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {quizSubmitting ? "Grading..." : "Submit Quiz for Backend Grading"}
            </button>

            {quizResult && (
              <div className="space-y-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
                <p className="text-sm font-bold text-white">
                  Score: {quizResult.score} / {quizResult.total_questions} ({quizResult.percentage}%)
                </p>
                {quizResult.feedback.map((f) => (
                  <p key={f.question_id} className="flex items-start gap-2 text-xs text-slate-200">
                    {f.correct ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span>{f.explanation}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Cpu className="h-5 w-5 text-cyan-400" /> Hands-On Quantum Circuit Challenges (12 Gates)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {challenges.map((ch) => {
            const fb = challengeFeedback[ch.slug];
            const chErr = challengeErrors[ch.slug];
            const ops = challengeOps[ch.slug] || [];
            const choice = getChoice(ch.slug);
            const meta = ALL_GATES.find((g) => g.gate === choice.gate) || ALL_GATES[0];

            return (
              <div key={ch.slug} className="quantum-card flex flex-col justify-between space-y-3 p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-indigo-300">{ch.difficulty}</span>
                    <span className="font-mono text-slate-400">{ch.required_qubits} qubit(s)</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{ch.title}</h3>
                  <p className="text-xs text-slate-300">{ch.description}</p>
                  <p className="text-[11px] text-slate-400">Hint: {ch.hint}</p>

                  <div className="space-y-2 rounded-xl border border-slate-800 bg-[#080f24] p-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={choice.gate}
                        onChange={(e) =>
                          setGateChoice((prev) => ({
                            ...prev,
                            [ch.slug]: { ...choice, gate: e.target.value as GateName },
                          }))
                        }
                        className="rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                      >
                        {ALL_GATES.filter(
                          (g) => (g.kind !== "controlled" && g.kind !== "swap") || ch.required_qubits >= 2
                        ).map((g) => (
                          <option key={g.gate} value={g.gate}>{g.label}</option>
                        ))}
                      </select>

                      {meta.kind === "controlled" && (
                        <select
                          value={choice.ctrl}
                          onChange={(e) =>
                            setGateChoice((prev) => ({
                              ...prev,
                              [ch.slug]: { ...choice, ctrl: Number(e.target.value) },
                            }))
                          }
                          className="rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                        >
                          {Array.from({ length: ch.required_qubits }, (_, i) => (
                            <option key={i} value={i}>ctrl q{i}</option>
                          ))}
                        </select>
                      )}

                      <select
                        value={choice.tgt}
                        onChange={(e) =>
                          setGateChoice((prev) => ({
                            ...prev,
                            [ch.slug]: { ...choice, tgt: Number(e.target.value) },
                          }))
                        }
                        className="rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                      >
                        {Array.from({ length: ch.required_qubits }, (_, i) => (
                          <option key={i} value={i}>tgt q{i}</option>
                        ))}
                      </select>

                      {meta.kind === "swap" && (
                        <select
                          value={choice.tgt2}
                          onChange={(e) =>
                            setGateChoice((prev) => ({
                              ...prev,
                              [ch.slug]: { ...choice, tgt2: Number(e.target.value) },
                            }))
                          }
                          className="rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                        >
                          {Array.from({ length: ch.required_qubits }, (_, i) => (
                            <option key={i} value={i}>with q{i}</option>
                          ))}
                        </select>
                      )}

                      {meta.kind === "rotation" && (
                        <input
                          type="number"
                          step="0.1"
                          value={choice.theta}
                          onChange={(e) =>
                            setGateChoice((prev) => ({
                              ...prev,
                              [ch.slug]: { ...choice, theta: e.target.value },
                            }))
                          }
                          className="w-20 rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                          aria-label="Rotation angle radians"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => addChallengeGate(ch)}
                        className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>

                      <button
                        type="button"
                        onClick={() => setChallengeOps((prev) => ({ ...prev, [ch.slug]: [] }))}
                        className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-xs text-slate-300"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      {ops.length === 0 ? (
                        <span className="text-slate-500">
                          No gates added yet (initial |{"0".repeat(ch.required_qubits)}⟩)
                        </span>
                      ) : (
                        ops.map((op, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => removeChallengeGate(ch.slug, i)}
                            title="Click to remove gate"
                            className="rounded bg-slate-800 px-2 py-0.5 text-cyan-300 hover:bg-rose-900/60 hover:text-rose-200"
                          >
                            {op.gate.toUpperCase()}({[...op.controls, ...op.targets].join(",")}
                            {op.parameters.length > 0 ? `, θ=${op.parameters[0].toFixed(2)}` : ""}) ×
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => handleVerifyChallenge(ch)}
                    disabled={verifyingSlug === ch.slug}
                    className="rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                  >
                    {verifyingSlug === ch.slug ? "Simulating..." : "Simulate & Verify My Circuit"}
                  </button>
                  {chErr && <p className="rounded-lg bg-rose-500/15 p-2 text-xs text-rose-200">{chErr}</p>}
                  {fb && (
                    <p
                      className={`rounded-lg p-2 text-xs ${
                        fb.passed ? "bg-emerald-500/15 text-emerald-200" : "bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      {fb.feedback}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
