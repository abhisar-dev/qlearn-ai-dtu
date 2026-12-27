"use client";

import MentorDrawer from "@/components/MentorDrawer";

export default function MentorPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">QT — AI Quantum Mentor</h1>
        <p className="mt-1 text-sm text-slate-400">
          Ask conceptual or mathematical questions at Beginner, Intermediate, or Advanced depth.
          QT enforces strict scientific grounding and never invents simulation results.
        </p>
      </div>
      <MentorDrawer defaultQuestion="Why does a qubit exist in superposition, and how is it different from a classical coin?" />
    </div>
  );
}
