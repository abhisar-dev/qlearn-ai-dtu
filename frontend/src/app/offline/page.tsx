import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="sci-panel mx-auto my-10 max-w-lg p-8 text-center">
      <WifiOff className="mx-auto h-8 w-8 text-ink-subtle" />
      <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">You are currently offline</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        Cached pages such as the Home Page and Interactive Concept Animations remain accessible.
        Live Qiskit Aer simulation, account sync, and QT API calls require a connection to the FastAPI backend.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="sci-btn-primary px-4 py-2 text-xs">
          Back to Home
        </Link>
        <Link href="/animations" className="sci-btn-secondary px-4 py-2 text-xs">
          Open Animations
        </Link>
      </div>
    </div>
  );
}
