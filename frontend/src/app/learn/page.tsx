"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Bot, CheckCircle2, Clock } from "lucide-react";
import { api } from "@/lib/api";
import type { LessonSummary } from "@/lib/types";
import MentorDrawer from "@/components/MentorDrawer";

const POPULAR_TOPICS = [
  "What is a qubit?",
  "Superposition",
  "Entanglement",
  "H Gate",
  "Bloch Sphere",
  "Measurement",
];

export default function LearnPage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qtPrompt, setQtPrompt] = useState("");
  const [showQt, setShowQt] = useState(false);

  useEffect(() => {
    api
      .getLessons()
      .then((res) => setLessons(res.lessons))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load lessons."))
      .finally(() => setLoading(false));
  }, []);

  const completed = lessons.filter((l) => l.status === "completed").length;
  const pct = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* QT Hero Prompt Hub inspired by reference /learn */}
      <section className="quantum-card quantum-glow p-6 sm:p-8">
        <div className="mx-auto max-w-2xl text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
              Interactive Quantum Learning
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
              What would you like to understand?
            </h1>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (qtPrompt.trim()) setShowQt(true);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={qtPrompt}
              onChange={(e) => setQtPrompt(e.target.value)}
              placeholder="Ask QT anything about quantum computing..."
              className="flex-1 rounded-xl border border-slate-700 bg-[#060a12] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-300"
            >
              Ask QT <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {POPULAR_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setQtPrompt(t);
                  setShowQt(true);
                }}
                className="rounded-full border border-slate-700/80 bg-[#070d1a] px-3 py-1 text-xs text-slate-300 hover:border-sky-400/50 hover:text-sky-200"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {showQt && (
          <div className="mx-auto mt-6 max-w-3xl">
            <MentorDrawer defaultQuestion={qtPrompt} />
          </div>
        )}
      </section>

      {/* Journey Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Structured Curriculum (11 Modules)</h2>
          <p className="text-xs text-slate-400">
            Exact Dirac math, common misconceptions, backend-graded knowledge checks, and starter circuits.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-sky-400" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-mono text-sky-300">{pct}% ({completed}/{lessons.length || 11})</span>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-400">Loading lessons...</p>}
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {lessons.map((l) => (
          <Link
            key={l.slug}
            href={`/learn/${l.slug}`}
            className="quantum-card quantum-card-hover flex flex-col justify-between p-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-sky-400">LESSON {String(l.order_index).padStart(2, "0")}</span>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[11px] text-indigo-300">
                    {l.difficulty}
                  </span>
                  {l.status === "completed" && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Done
                    </span>
                  )}
                </div>
              </div>
              <h3 className="text-base font-bold text-white">{l.title}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{l.objective}</p>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {l.duration_minutes} min
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-sky-400">
                <BookOpen className="h-3.5 w-3.5" /> Open Lesson →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
