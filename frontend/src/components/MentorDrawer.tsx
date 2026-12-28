"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bot, Cpu, Play, Send, ShieldAlert, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { api, getStoredUser } from "@/lib/api";
import type { CircuitIR, MentorLanguage, MentorResponse, SimulationResult } from "@/lib/types";

interface MentorDrawerProps {
  circuit?: CircuitIR;
  simulationId?: string;
  lessonSlug?: string;
  defaultQuestion?: string;
  staleCircuit?: boolean;
}

/** Safe minimal inline markdown renderer (no dangerouslySetInnerHTML). */
function renderSafeInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-cyan-300">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ModeBadge({ mode, label }: { mode: string; label: string }) {
  if (mode === "security_guardrail") {
    return (
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-amber-300">
        <ShieldAlert className="h-3.5 w-3.5" />
        <span>{label}</span>
      </div>
    );
  }
  if (mode === "live_llm") {
    return (
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-emerald-300">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{label}</span>
      </div>
    );
  }
  return (
    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-cyan-300">
      <ShieldCheck className="h-3.5 w-3.5" />
      <span>{label}</span>
    </div>
  );
}

export default function MentorDrawer({
  circuit,
  simulationId,
  lessonSlug,
  defaultQuestion = "",
  staleCircuit = false,
}: MentorDrawerProps) {
  const [question, setQuestion] = useState(defaultQuestion);
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [language, setLanguage] = useState<MentorLanguage>("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ q: string; res: MentorResponse }[]>([]);
  const [inlineSim, setInlineSim] = useState<{ idx: number; result: SimulationResult } | null>(null);
  const [inlineRunningIdx, setInlineRunningIdx] = useState<number | null>(null);

  useEffect(() => {
    if (defaultQuestion) {
      setQuestion(defaultQuestion);
    }
  }, [defaultQuestion]);

  useEffect(() => {
    const user = getStoredUser();
    if (user?.learner_level) {
      setLevel(user.learner_level);
    }
    if (user) {
      api
        .getMentorHistory(8)
        .then((res) => {
          if (res.history.length > 0 && history.length === 0) {
            const mapped = [...res.history].reverse().map((h) => ({
              q: h.question,
              res: {
                answer: h.response,
                learning_steps: [],
                mode: h.mode,
                mode_label:
                  h.mode === "live_llm"
                    ? "Saved Live AI Mentor Reply"
                    : h.mode === "security_guardrail"
                    ? "QT Safety & Grounding Guardrail"
                    : "Saved Offline Grounded Reply",
                grounded_on_simulation: false,
                injection_blocked: h.mode === "security_guardrail",
              },
            }));
            setHistory(mapped);
          }
        })
        .catch(() => {
          // silently ignore if guest/expired
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    const qText = question.trim();
    try {
      const res = await api.askMentor({
        question: qText,
        learner_level: level,
        lesson_slug: lessonSlug,
        circuit_ir: circuit,
        simulation_id: staleCircuit ? undefined : simulationId,
        language,
      });
      setHistory((prev) => [...prev, { q: qText, res }]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach QT Mentor.");
    } finally {
      setLoading(false);
    }
  };

  const handleRunSuggested = async (idx: number, ir: CircuitIR) => {
    setInlineRunningIdx(idx);
    try {
      const out = await api.simulate(ir, 512, 42);
      setInlineSim({ idx, result: out.result });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run suggested circuit.");
    } finally {
      setInlineRunningIdx(null);
    }
  };

  const handleClearHistory = async () => {
    setHistory([]);
    setInlineSim(null);
    if (getStoredUser()) {
      await api.clearMentorHistory().catch(() => undefined);
    }
  };

  return (
    <div className="quantum-card flex flex-col p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
            <Bot className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">QT — AI Quantum Mentor</h3>
            <p className="text-[11px] text-slate-400">
              {simulationId && !staleCircuit
                ? "Grounded on your active circuit & real Qiskit Aer output"
                : staleCircuit
                ? "Circuit edited — re-run simulation to ground QT on updated outputs"
                : circuit
                ? "Connected to your active Circuit IR"
                : "Ask any quantum computing question"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as MentorLanguage)}
            className="rounded-lg border border-slate-700 bg-[#080f24] px-2 py-1 text-xs text-cyan-200"
            aria-label="QT mentor language"
          >
            <option value="en">EN</option>
            <option value="hinglish">Hinglish</option>
            <option value="hi">हिन्दी</option>
            <option value="bn">বাংলা</option>
            <option value="ta">தமிழ்</option>
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as "beginner" | "intermediate" | "advanced")}
            className="rounded-lg border border-slate-700 bg-[#080f24] px-2.5 py-1 text-xs text-slate-200"
            aria-label="Learner level"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              title="Clear conversation history"
              className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mb-3 max-h-96 space-y-3 overflow-y-auto pr-1">
        {history.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-[#080f24] p-3 text-xs text-slate-400">
            Try asking: &ldquo;Why do I get 00 and 11 in my Bell circuit?&rdquo;, &ldquo;Explain superposition&rdquo;, &ldquo;Show me Grover&apos;s algorithm&rdquo;, or &ldquo;What is decoherence?&rdquo;
          </div>
        )}
        {history.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <div className="ml-8 rounded-xl bg-indigo-600/30 px-3 py-2 text-xs text-indigo-100">
              {item.q}
            </div>
            <div className="mr-2 rounded-xl border border-cyan-500/20 bg-[#080f24] p-3 text-xs text-slate-200">
              <ModeBadge mode={item.res.mode} label={item.res.mode_label} />
              <div className="space-y-1.5 whitespace-pre-line leading-relaxed">
                {item.res.answer.split("\n").map((line, i) => (
                  <p key={i}>{renderSafeInline(line)}</p>
                ))}
              </div>
              {item.res.learning_steps.length > 0 && (
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-[11px] text-indigo-200">
                  {item.res.learning_steps.map((s, i) => (
                    <li key={i}>{renderSafeInline(s)}</li>
                  ))}
                </ol>
              )}
              {item.res.suggested_circuit && (
                <div className="mt-3 rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-200">
                      <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                      Suggested Circuit: {item.res.suggested_circuit.title}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={inlineRunningIdx === idx}
                        onClick={() => handleRunSuggested(idx, item.res.suggested_circuit!.circuit_ir)}
                        className="inline-flex items-center gap-1 rounded bg-cyan-500 px-2.5 py-1 text-[10px] font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                      >
                        <Play className="h-3 w-3" />
                        {inlineRunningIdx === idx ? "Running..." : "Run Here"}
                      </button>
                      <Link
                        href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(item.res.suggested_circuit.circuit_ir))}`}
                        className="rounded border border-slate-600 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-400"
                      >
                        Open in Lab
                      </Link>
                    </div>
                  </div>
                  {inlineSim?.idx === idx && (
                    <div className="mt-2 rounded bg-[#060b19] p-2 font-mono text-[10px] text-cyan-300">
                      Aer 512 shots:{" "}
                      {Object.entries(inlineSim.result.counts)
                        .map(([k, v]) => `|${k}⟩=${v}`)
                        .join(" · ")}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {error && <p className="mb-2 text-xs text-rose-400">{error}</p>}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask QT about your circuit or results..."
          className="flex-1 rounded-lg border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {loading ? "Thinking..." : "Ask QT"}
        </button>
      </form>
    </div>
  );
}
