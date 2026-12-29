"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const GRID_DOTS = Array.from({ length: 25 }, (_, i) => i);

export default function LandingPage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      <section
        id="home"
        className="landing-animated-bg relative flex min-h-screen w-full items-center justify-center overflow-hidden px-6 py-16"
      >
        {/* Interactive 5x5 Circle Grid */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="grid grid-cols-5 gap-6 opacity-20">
            {GRID_DOTS.map((idx) => (
              <div
                key={idx}
                className="h-14 w-14 rounded-full bg-white/80 transition-transform duration-300 hover:scale-150 sm:h-16 sm:w-16"
              />
            ))}
          </div>
        </div>

        {/* Floating Ambient Glow Blobs */}
        <div className="pointer-events-none absolute inset-0 h-full w-full">
          <div className="landing-floating absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-sky-500/35 opacity-70 blur-3xl" />
          <div
            className="landing-floating absolute right-1/4 top-1/3 h-64 w-64 rounded-full bg-purple-500/35 opacity-70 blur-3xl"
            style={{ animationDelay: "2s" }}
          />
          <div
            className="landing-floating absolute bottom-1/4 left-1/3 h-64 w-64 rounded-full bg-emerald-400/30 opacity-70 blur-3xl"
            style={{ animationDelay: "4s" }}
          />
        </div>

        {/* Top Badges */}
        <div className="absolute left-6 top-6 z-20 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 font-mono text-[11px] font-medium text-sky-300 backdrop-blur-md">
            Qiskit Aer 0.18.4 · Cryo-Sim
          </span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300 backdrop-blur-md">
            Team Outliers · DTU
          </span>
        </div>

        <Link
          href="/auth"
          className="absolute right-6 top-6 z-20 rounded-full border border-white/20 bg-black/40 px-4 py-1.5 font-mono text-xs font-medium text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-slate-900"
        >
          Sign In →
        </Link>

        {/* Center Hero Typography & Dual Shine CTAs */}
        <div className="relative z-10 max-w-4xl text-center [perspective:1000px]">
          <h1 className="mb-5 text-6xl font-bold leading-none tracking-tight text-white sm:text-8xl md:text-9xl">
            <span
              className="landing-glitch block transition-transform duration-500 hover:scale-105"
              data-text="QLearn"
            >
              QLearn
            </span>
            <span
              className="landing-text-stroke landing-glitch mt-2 block transition-transform duration-500 hover:scale-105"
              data-text="Quantum AI"
            >
              Quantum AI
            </span>
          </h1>

          <p className="mx-auto mb-9 max-w-2xl text-base text-slate-200 sm:text-xl md:text-2xl">
            Learn Quantum Computing · Build 3D Circuits · Simulate &amp; Understand with AI
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/overview"
              className="landing-btn-shine group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-900 transition-all duration-300 hover:rotate-2 hover:scale-105"
            >
              <span className="relative z-10 flex items-center gap-2">
                Enter Workspace <ArrowRight className="h-4 w-4" />
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-sky-400 to-purple-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </Link>

            <Link
              href="/circuit-lab"
              className="landing-btn-shine group relative inline-flex items-center gap-2 overflow-hidden rounded-full border-2 border-white bg-transparent px-7 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-rotate-2 hover:scale-105 hover:bg-white hover:text-slate-900"
            >
              <span className="relative z-10">Open 3D Circuit Lab</span>
            </Link>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <Link
          href="/overview"
          aria-label="Enter QLearn Overview"
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-bounce text-white/80 transition hover:text-white"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </Link>
      </section>
    </main>
  );
}
