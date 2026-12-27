"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Clock } from "lucide-react";
import { api } from "@/lib/api";
import type { LessonSummary } from "@/lib/types";

export default function LearnPage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getLessons()
      .then((res) => setLessons(res.lessons))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load lessons."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Interactive Quantum Curriculum</h1>
        <p className="mt-1 text-sm text-slate-400">
          11 progressive modules from classical bits to quantum algorithms — each paired with exact Dirac math,
          common misconceptions, a knowledge check, and an executable starter circuit.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-400">Loading lessons...</p>}
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {lessons.map((l) => (
          <Link
            key={l.slug}
            href={`/learn/${l.slug}`}
            className="quantum-card flex flex-col justify-between p-5 transition hover:border-cyan-400/50"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-cyan-400">LESSON {String(l.order_index).padStart(2, "0")}</span>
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
              <h2 className="text-base font-bold text-white">{l.title}</h2>
              <p className="text-xs leading-relaxed text-slate-400">{l.objective}</p>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {l.duration_minutes} min
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-cyan-400">
                <BookOpen className="h-3.5 w-3.5" /> Open Lesson →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
