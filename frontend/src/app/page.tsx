import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroBlochWidget from "@/components/HeroBlochWidget";
import StudioLauncher from "@/components/StudioLauncher";

const ALGORITHMS = [
  { slug: "deutsch-jozsa", title: "Deutsch–Jozsa", note: "1 oracle query vs. 2ⁿ⁻¹ + 1 classical", qubits: "2q" },
  { slug: "grover-search", title: "Grover's Search", note: "O(√N) amplitude amplification", qubits: "2q" },
  { slug: "quantum-teleportation", title: "Quantum Teleportation", note: "Mid-circuit feed-forward (Aer if_test)", qubits: "3q" },
  { slug: "qaoa", title: "QAOA MaxCut", note: "Variational cost Hamiltonian + COBYLA", qubits: "2q" },
  { slug: "vqe", title: "VQE (H₂ STO-3G)", note: "Ground energy −1.8573 Ha electronic", qubits: "2q" },
  { slug: "bernstein-vazirani", title: "Bernstein–Vazirani", note: "Recovers hidden bitstring s = 110", qubits: "4q" },
];

const WORKFLOW = [
  { n: "01", title: "Learn", href: "/learn", desc: "11 essays with Dirac notation & memory checks" },
  { n: "02", title: "Visualize", href: "/animations", desc: "9 step-through Bloch & phase explanations" },
  { n: "03", title: "Build", href: "/circuit-lab", desc: "Three-pane 1–8q wire canvas & Noise Lab" },
  { n: "04", title: "Code", href: "/code-lab", desc: "Strict AST-validated Qiskit-like DSL" },
  { n: "05", title: "Assess", href: "/quizzes", desc: "Backend-graded quizzes & fidelity challenges" },
  { n: "06", title: "Ask QT", href: "/mentor", desc: "Grounded tutoring across 5 languages" },
];

const REFERENCES = [
  { title: "The Quantum Education Ecosystem", meta: "Metwalli et al. · arXiv / Semantic Scholar" },
  { title: "QubitLens: Interactive Quantum State Tomography", meta: "arXiv preprint" },
  { title: "Immersive VR as an Educational Tool for Quantum Computing", meta: "Quantum HCI literature" },
  { title: "In-Context Feedback for Intelligent Tutors with LLMs", meta: "Reddig, Arora & MacLellan · IJAIED" },
  { title: "Category System for Qubit Visual Representations", meta: "Qerimi et al. · EPJ Quantum Technology" },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Calm Editorial Header */}
      <section className="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
            Interactive Quantum Computing Platform
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-[46px]">
            Learn quantum algorithms through direct simulation.
          </h1>
          <p className="max-w-[58ch] text-[15px] leading-[1.68] text-ink-muted">
            QLearn AI combines editorial curriculum notes, a utility-first Qiskit Aer circuit composer, AST-validated coding exercises, and context-grounded tutoring in one low-bandwidth web application — no physical quantum hardware required.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/circuit-lab" className="sci-btn-primary px-4 py-2 text-sm">
              Open Circuit Lab <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/learn" className="sci-btn-secondary px-4 py-2 text-sm">
              Browse curriculum
            </Link>
          </div>
        </div>

        <dl className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-4 border-t border-line pt-4 text-xs lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div>
            <dt className="text-ink-subtle">Curriculum</dt>
            <dd className="mt-0.5 font-mono text-xl font-semibold text-ink">11 modules</dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Algorithms</dt>
            <dd className="mt-0.5 font-mono text-xl font-semibold text-ink">6 verified</dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Backend tests</dt>
            <dd className="mt-0.5 font-mono text-xl font-semibold text-ink">265 passing</dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Simulator</dt>
            <dd className="mt-0.5 font-mono text-xl font-semibold text-ink">Qiskit Aer</dd>
          </div>
        </dl>
      </section>

      {/* Primary Interactive Split: Tabbed Tool Overview + Bloch Instrument */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <StudioLauncher />
        </div>
        <div className="lg:col-span-4">
          <HeroBlochWidget />
        </div>
      </section>

      {/* Learning Workflow Strip */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-ink">Learning workflow</h2>
          <span className="font-mono text-[11px] text-ink-subtle">
            Learn → Visualize → Build → Code → Assess → Ask QT
          </span>
        </div>
        <div className="grid divide-y divide-line overflow-hidden rounded-md border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-6">
          {WORKFLOW.map((step) => (
            <Link
              key={step.n}
              href={step.href}
              className="group flex flex-col justify-between p-4 transition hover:bg-subtle/70"
            >
              <span className="font-mono text-[11px] text-ink-subtle">{step.n}</span>
              <div className="mt-4">
                <p className="text-sm font-semibold text-ink group-hover:text-accent">{step.title}</p>
                <p className="mt-1 text-xs leading-snug text-ink-muted">{step.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Algorithm Directory & Classroom Capabilities */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-line pb-2.5">
            <h2 className="font-serif text-2xl font-semibold text-ink">Algorithm library</h2>
            <Link href="/algorithms" className="text-xs font-medium text-accent hover:underline">
              Full directory &amp; scaling →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {ALGORITHMS.map((a) => (
              <Link
                key={a.slug}
                href={`/algorithms/${a.slug}`}
                className="group flex items-center justify-between gap-4 py-3 transition hover:text-accent"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink group-hover:text-accent">{a.title}</p>
                  <p className="font-mono text-xs text-ink-subtle">{a.note}</p>
                </div>
                <span className="shrink-0 font-mono text-xs text-ink-muted">{a.qubits}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="border-b border-line pb-2.5">
            <h2 className="font-serif text-2xl font-semibold text-ink">Platform &amp; research</h2>
          </div>
          <div className="divide-y divide-line">
            {[
              { href: "/impact-lab", title: "Impact QAOA Lab", desc: "Weighted MaxCut civic logistics scenarios." },
              { href: "/impact", title: "Live Database Telemetry", desc: "Real DB usage counters and SDG alignment." },
              { href: "/instructor", title: "Faculty Console", desc: "RBAC-gated misconception heatmap & CSV export." },
              { href: "/dashboard", title: "Verified Skill Passports", desc: "Opt-in HMAC-SHA256 learner credentials." },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="group block py-3">
                <p className="text-sm font-medium text-ink group-hover:text-accent">{item.title} →</p>
                <p className="text-xs text-ink-muted">{item.desc}</p>
              </Link>
            ))}
          </div>

          <div className="space-y-2 border-t border-line pt-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle">
              Selected references
            </p>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              {REFERENCES.map((r) => (
                <li key={r.title}>
                  <span className="text-ink">{r.title}</span> — {r.meta}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
