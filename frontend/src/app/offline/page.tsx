import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">
      <WifiOff className="mx-auto h-10 w-10 text-cyan-400" />
      <h1 className="mt-4 text-2xl font-bold text-white">You are currently offline</h1>
      <p className="mt-3 text-sm text-slate-300">
        Cached static pages like the Home Page and Interactive Concept Animations remain accessible.
        Live Qiskit Aer simulation, account sync, and QT API calls require a connection to the FastAPI backend.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Back to Home
        </Link>
        <Link
          href="/animations"
          className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-500/50"
        >
          Open Animations
        </Link>
      </div>
    </div>
  );
}
