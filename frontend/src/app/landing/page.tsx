"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Vortex } from "@/components/ui/vortex";
import { ImagesBadge } from "@/components/ui/images-badge";

const LANDING_PREVIEWS = [
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#0d1f2d"/><circle cx="70" cy="54" r="32" fill="none" stroke="#38bdf8" stroke-width="2"/><ellipse cx="70" cy="54" rx="32" ry="12" fill="none" stroke="#a855f7" stroke-width="1.5"/><line x1="70" y1="54" x2="94" y2="34" stroke="#34d399" stroke-width="2.5"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">BLOCH 3D</text></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#141824"/><line x1="16" y1="38" x2="124" y2="38" stroke="#38bdf8" stroke-width="2"/><line x1="16" y1="72" x2="124" y2="72" stroke="#a855f7" stroke-width="2"/><rect x="38" y="26" width="22" height="24" rx="3" fill="#0a1020" stroke="#38bdf8" stroke-width="1.5"/><text x="45" y="42" fill="#38bdf8" font-family="monospace" font-size="12">H</text><line x1="88" y1="38" x2="88" y2="72" stroke="#34d399" stroke-width="2"/><circle cx="88" cy="38" r="4" fill="#34d399"/><circle cx="88" cy="72" r="8" fill="none" stroke="#34d399" stroke-width="2"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">BELL CNOT</text></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 108"><rect width="140" height="108" fill="#0a0f24"/><rect x="24" y="54" width="18" height="36" fill="#38bdf8" rx="2"/><rect x="52" y="30" width="18" height="60" fill="#a855f7" rx="2"/><rect x="80" y="44" width="18" height="46" fill="#34d399" rx="2"/><rect x="108" y="64" width="18" height="26" fill="#38bdf8" rx="2"/><text x="10" y="18" fill="#f8fafc" font-family="monospace" font-size="9">QISKIT AER</text></svg>`
    ),
];

export default function LandingPage() {
  return (
    <div className="mx-auto w-full py-4">
      <div className="w-full overflow-hidden rounded-2xl border border-line-strong shadow-[0_24px_70px_-20px_rgba(56,189,248,0.28)]">
        <Vortex
          backgroundColor="#040711"
          baseHue={195}
          rangeHue={110}
          className="flex min-h-[38rem] w-full flex-col items-center justify-center px-5 py-14 text-center md:px-10"
        >
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-[#0a1020]/85 px-3 py-1 text-[11px] font-medium text-ink-muted backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              <span className="font-mono">Qiskit Aer 0.18.4 · Cryo-Sim Engine</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold-soft px-3 py-1 font-mono text-[11px] font-medium text-gold backdrop-blur-md">
              Team Outliers · DTU
            </div>
          </div>

          <h1 className="max-w-3xl text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-6xl">
            QLearn AI{" "}
            <span className="bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#34D399] bg-clip-text text-transparent">
              Quantum Workspace
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 md:text-lg">
            Learn qubits visually, build 8-qubit circuits in 3D, run AST-validated Qiskit simulations, and get grounded explanations from QT.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href="/circuit-lab"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-medium text-white shadow-[0px_2px_0px_0px_#FFFFFF40_inset] transition hover:bg-[#1D4ED8]"
            >
              Launch 3D Circuit Lab <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/10"
            >
              Open Overview Dashboard
            </Link>
          </div>

          <div className="mt-8">
            <ImagesBadge
              text="Hover to Preview QLearn Quantum Labs"
              images={LANDING_PREVIEWS}
              folderSize={{ width: 48, height: 36 }}
              teaserImageSize={{ width: 40, height: 28 }}
              hoverImageSize={{ width: 140, height: 108 }}
              hoverTranslateY={-110}
              hoverSpread={50}
            />
          </div>
        </Vortex>
      </div>
    </div>
  );
}
