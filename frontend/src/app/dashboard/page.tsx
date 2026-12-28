"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, BookOpen, Cpu, ExternalLink, Pencil, Sparkles, Trash2, Trophy } from "lucide-react";
import { api, ApiError, getStoredUser, saveAuth } from "@/lib/api";
import type { SavedCircuit } from "@/lib/types";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof api.getProgress>> | null>(null);
  const [circuits, setCircuits] = useState<SavedCircuit[]>([]);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    const cached = getStoredUser();
    if (!cached) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    try {
      const [progRes, circRes] = await Promise.all([api.getProgress(), api.getCircuits()]);
      setProgress(progRes);
      setCircuits(circRes.circuits);
      setAuthed(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthed(false);
      } else {
        setError(err instanceof Error ? err.message : "Could not load dashboard.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await api.deleteCircuit(id);
      setCircuits((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete circuit.");
    }
  };

  const handleRenameSubmit = async (id: string) => {
    if (!renameText.trim()) return;
    try {
      const updated = await api.updateCircuit(id, { name: renameText.trim() });
      setCircuits((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setRenamingId(null);
      setRenameText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rename circuit.");
    }
  };

  const handleLevelChange = async (level: "beginner" | "intermediate" | "advanced") => {
    try {
      const res = await api.updateMe({ learner_level: level });
      saveAuth(undefined, res.user);
      if (progress) {
        setProgress({ ...progress, user: res.user });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update learner level.");
    }
  };

  const handleTogglePassport = async (enabled: boolean) => {
    try {
      const res = await api.updateMe({ public_passport_enabled: enabled });
      saveAuth(undefined, res.user);
      if (progress) {
        setProgress({ ...progress, user: res.user });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update Skill Passport sharing setting.");
    }
  };

  if (loading) return <p className="text-sm text-slate-400">Loading your quantum dashboard...</p>;

  if (!authed) {
    return (
      <div className="quantum-card mx-auto max-w-lg space-y-4 p-8 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to view your Dashboard</h1>
        <p className="text-sm text-slate-400">
          Track completed lessons, saved quantum circuits, quiz attempts, and personalized next-step recommendations.
        </p>
        <Link
          href="/auth"
          className="inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {progress?.user.full_name}
          </h1>
          <p className="text-sm text-slate-400">
            Your progress is persisted in the QLearn AI database and powers your next-step recommendations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {progress && (
            <select
              value={progress.user.learner_level}
              onChange={(e) => handleLevelChange(e.target.value as "beginner" | "intermediate" | "advanced")}
              className="rounded-xl border border-slate-700 bg-[#080f24] px-3 py-2 text-xs text-slate-200"
              aria-label="Learner level preference"
            >
              <option value="beginner">Level: Beginner</option>
              <option value="intermediate">Level: Intermediate</option>
              <option value="advanced">Level: Advanced</option>
            </select>
          )}
          <Link href="/circuit-lab" className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950">
            Open Circuit Lab
          </Link>
          <Link href="/mentor" className="rounded-xl border border-indigo-500/40 px-4 py-2 text-xs font-semibold text-indigo-200">
            Ask QT Mentor
          </Link>
        </div>
      </div>

      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}

      {progress && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="quantum-card p-5">
            <p className="text-xs text-slate-400">Lessons Completed</p>
            <p className="mt-1 text-2xl font-bold text-cyan-300">
              {progress.summary.lessons_completed} / {progress.summary.total_lessons}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{progress.summary.completion_percentage}% complete</p>
          </div>
          <div className="quantum-card p-5">
            <p className="text-xs text-slate-400">Saved Circuits</p>
            <p className="mt-1 text-2xl font-bold text-indigo-300">{circuits.length}</p>
            <p className="mt-1 text-[11px] text-slate-400">Stored in Canonical Circuit IR v1</p>
          </div>
          <div className="quantum-card p-5">
            <p className="text-xs text-slate-400">Average Quiz Score</p>
            <p className="mt-1 text-2xl font-bold text-violet-300">
              {progress.summary.average_quiz_score !== null ? `${progress.summary.average_quiz_score}%` : "—"}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{progress.summary.quizzes_taken} attempt(s)</p>
          </div>
          <div className="quantum-card p-5">
            <p className="text-xs text-slate-400">Challenges Passed</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">
              {progress.summary.challenges_passed} / {progress.summary.total_challenges}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Verified on Qiskit Aer</p>
          </div>
        </div>
      )}

      {progress && (
        <section className="quantum-card flex flex-wrap items-center justify-between gap-4 border-cyan-500/30 p-5">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Award className="h-4 w-4 text-cyan-400" />
              Verified Quantum Proof-of-Work Skill Passport
            </h2>
            <p className="text-xs text-slate-400">
              Share your completed lessons, quiz scores, and Qiskit Aer challenges with a server-signed HMAC-SHA256 integrity digest. Off by default for privacy.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={Boolean(progress.user.public_passport_enabled)}
                onChange={(e) => handleTogglePassport(e.target.checked)}
              />
              Public Sharing {progress.user.public_passport_enabled ? "On" : "Off"}
            </label>
            <Link
              href={`/passport/${progress.user.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              View Passport <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      {progress && progress.recommendations.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            Recommended Next Steps
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {progress.recommendations.map((rec, i) => (
              <Link
                key={i}
                href={rec.href}
                className="quantum-card flex flex-col justify-between p-5 hover:border-cyan-400/50"
              >
                <div>
                  <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                    {rec.type.replace("_", " ")}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">{rec.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{rec.reason}</p>
                </div>
                <span className="mt-3 text-xs font-semibold text-cyan-400">Go now →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="quantum-card space-y-4 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Cpu className="h-4 w-4 text-cyan-400" />
            Your Saved Circuits
          </h2>
          {circuits.length === 0 ? (
            <p className="text-xs text-slate-400">
              No saved circuits yet. Build one in{" "}
              <Link href="/circuit-lab" className="text-cyan-400 underline">
                Circuit Lab
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {circuits.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#080f24] p-3"
                >
                  {renamingId === c.id ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        className="flex-1 rounded border border-slate-700 bg-[#060b19] px-2 py-1 text-xs text-white"
                      />
                      <button
                        onClick={() => handleRenameSubmit(c.id)}
                        className="rounded bg-cyan-500 px-2.5 py-1 text-xs font-semibold text-slate-950"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setRenamingId(null)}
                        className="text-xs text-slate-400"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-slate-400">
                          {c.qubits} qubits · {c.gate_count} gates
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/circuit-lab?load=${encodeURIComponent(JSON.stringify(c.circuit_ir))}`}
                          className="rounded-lg bg-indigo-600/80 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500"
                        >
                          Open
                        </Link>
                        <button
                          onClick={() => {
                            setRenamingId(c.id);
                            setRenameText(c.name);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"
                          aria-label={`Rename ${c.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          aria-label={`Delete ${c.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="quantum-card space-y-4 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Trophy className="h-4 w-4 text-amber-400" />
            Recent Quiz Attempts
          </h2>
          {!progress || progress.recent_quiz_attempts.length === 0 ? (
            <p className="text-xs text-slate-400">
              No quiz attempts yet. Try a checkpoint in{" "}
              <Link href="/quizzes" className="text-cyan-400 underline">
                Quizzes & Challenges
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {progress.recent_quiz_attempts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080f24] p-3 text-xs"
                >
                  <span className="font-semibold capitalize text-white">
                    {a.quiz_slug.replace(/-/g, " ")}
                  </span>
                  <span className="font-mono text-cyan-300">
                    {a.score}/{a.total_questions} ({a.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link href="/learn" className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:underline">
            <BookOpen className="h-3.5 w-3.5" />
            Browse all {progress?.summary.total_lessons ?? 11} curriculum lessons →
          </Link>
        </section>
      </div>
    </div>
  );
}
