"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, Cpu } from "lucide-react";
import { api, getStoredUser } from "@/lib/api";
import type { LessonDetail } from "@/lib/types";
import MentorDrawer from "@/components/MentorDrawer";

export default function LessonDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkResult, setCheckResult] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .getLesson(slug)
      .then((res) => setLesson(res))
      .catch((err) => setError(err instanceof Error ? err.message : "Lesson not found."));
  }, [slug]);

  const handleCheckAnswer = async () => {
    if (!lesson || selectedOption === null) return;
    setChecking(true);
    setStatusMsg(null);
    try {
      const res = await api.submitKnowledgeCheck(lesson.slug, selectedOption);
      setCheckResult({ correct: res.correct, explanation: res.explanation });
      if (res.correct && getStoredUser()) {
        setLesson({ ...lesson, knowledge_check_passed: true });
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Could not grade knowledge check.");
    } finally {
      setChecking(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!lesson) return;
    if (!getStoredUser()) {
      setStatusMsg("Sign in to save your lesson progress to your account.");
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateProgress({
        lesson_slug: lesson.slug,
        status: "completed",
      });
      setLesson({ ...lesson, status: res.status, knowledge_check_passed: res.knowledge_check_passed });
      setStatusMsg("Progress saved!");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Could not save progress.");
    } finally {
      setSaving(false);
    }
  };

  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  if (!lesson) return <p className="text-sm text-slate-400">Loading lesson...</p>;

  return (
    <div className="space-y-6">
      <Link href="/learn" className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Curriculum
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="quantum-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-cyan-400">
                LESSON {String(lesson.order_index).padStart(2, "0")} · {lesson.difficulty.toUpperCase()}
              </span>
              {lesson.status === "completed" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{lesson.title}</h1>
            <p className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-200">
              <strong>Learning Objective:</strong> {lesson.objective}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">{lesson.intro}</p>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-white">Conceptual Explanation</h2>
              <p className="text-sm leading-relaxed text-slate-300">{lesson.concept_explanation}</p>
            </div>
            <div className="space-y-2 rounded-xl border border-cyan-500/25 bg-[#080f24] p-4">
              <h2 className="text-sm font-bold text-cyan-300">Mathematical Formulation</h2>
              <p className="font-mono text-xs leading-relaxed text-slate-200">{lesson.math_explanation}</p>
              <p className="text-xs text-slate-400">{lesson.analogy_vs_math_note}</p>
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-white">Practical Example</h2>
              <p className="text-sm text-slate-300">{lesson.practical_example}</p>
              {lesson.starter_circuit && (
                <Link
                  href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(lesson.starter_circuit))}`}
                  className="mt-2 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  <Cpu className="h-4 w-4" />
                  Open Starter Circuit in Circuit Lab
                </Link>
              )}
            </div>
          </div>

          <div className="quantum-card space-y-3 p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-amber-300">
              <AlertTriangle className="h-4 w-4" /> Common Misconceptions
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
              {lesson.misconceptions.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ul>
          </div>

          {lesson.knowledge_check && (
            <div className="quantum-card space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">Knowledge Check (Backend-Graded)</h2>
                {lesson.knowledge_check_passed && (
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Passed
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-200">{lesson.knowledge_check.question}</p>
              <div className="space-y-2">
                {lesson.knowledge_check.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setCheckResult(null);
                    }}
                    className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                      selectedOption === idx
                        ? "border-cyan-400 bg-cyan-500/15 text-white"
                        : "border-slate-700 bg-[#080f24] text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={selectedOption === null || checking}
                  onClick={handleCheckAnswer}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {checking ? "Checking..." : "Check Answer"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleMarkComplete}
                  className="rounded-xl border border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10"
                >
                  {saving ? "Saving..." : "Mark Lesson Complete"}
                </button>
              </div>
              {checkResult && (
                <div
                  className={`rounded-xl p-3 text-xs ${
                    checkResult.correct ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-500/15 text-rose-200"
                  }`}
                >
                  <strong>{checkResult.correct ? "Correct!" : "Not quite."}</strong> {checkResult.explanation}
                </div>
              )}
              {statusMsg && <p className="text-xs text-cyan-300">{statusMsg}</p>}
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <MentorDrawer
            lessonSlug={lesson.slug}
            circuit={lesson.starter_circuit || undefined}
            defaultQuestion={`Explain the key idea behind ${lesson.title}`}
          />
        </div>
      </div>
    </div>
  );
}
