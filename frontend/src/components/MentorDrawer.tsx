"use client";

import { useState } from "react";
import { Bot, Send, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import type { CircuitIR, MentorResponse } from "@/lib/types";

interface MentorDrawerProps {
  circuit?: CircuitIR;
  simulationId?: string;
  lessonSlug?: string;
  defaultQuestion?: string;
}

export default function MentorDrawer({
  circuit,
  simulationId,
  lessonSlug,
  defaultQuestion = "",
}: MentorDrawerProps) {
  const [question, setQuestion] = useState(defaultQuestion);
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ q: string; res: MentorResponse }[]>([]);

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
        simulation_id: simulationId,
      });
      setHistory((prev) => [...prev, { q: qText, res }]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach QT Mentor.");
    } finally {
      setLoading(false);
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
              {simulationId
                ? "Grounded on your active circuit & real Qiskit Aer output"
                : circuit
                ? "Connected to your active Circuit IR"
                : "Ask any quantum computing question"}
            </p>
          </div>
        </div>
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
      </div>

      <div className="mb-3 max-h-80 space-y-3 overflow-y-auto pr-1">
        {history.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-[#080f24] p-3 text-xs text-slate-400">
            Try asking: &ldquo;Why do I get 00 and 11 in my Bell circuit?&rdquo;, &ldquo;Explain superposition&rdquo;, or &ldquo;What does the Hadamard gate do?&rdquo;
          </div>
        )}
        {history.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <div className="ml-8 rounded-xl bg-indigo-600/30 px-3 py-2 text-xs text-indigo-100">
              {item.q}
            </div>
            <div className="mr-4 rounded-xl border border-cyan-500/20 bg-[#080f24] p-3 text-xs text-slate-200">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{item.res.mode_label}</span>
              </div>
              <div className="whitespace-pre-line leading-relaxed">{item.res.answer}</div>
              {item.res.learning_steps.length > 0 && (
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-[11px] text-indigo-200">
                  {item.res.learning_steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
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
