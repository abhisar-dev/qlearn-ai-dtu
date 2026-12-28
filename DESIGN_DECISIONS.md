# QLearn AI — Design Decisions

> Consolidates choices made during the scientific editorial redesign (baseline Git tag: `redesign-baseline-scientific` at `c4b70b0`).

## 1. Visual Identity & Theme Polarity
- **Light academic default (`#FAFAFA` canvas, `#FFFFFF` surface, `#111827` primary ink):** Chosen to emulate published scientific tools and documentation (IBM Carbon, Quantum Country, Stripe Docs, Bartosz Ciechanowski) instead of dark neon AI-SaaS templates.
- **Optional matte dark toggle (`.dark`, `#0C0E12` canvas, `#13161C` surface):** Persisted via `localStorage("qlearn-theme")` and an inline literal script in `layout.tsx` to avoid theme flash on load. Zero glow, zero backdrop blur, zero gradients.
- **Single disciplined accent (`#2457C5` light / `#5B8DEF` dark):** One cobalt hue carries active links, primary CTAs, focus rings, active circuit connectors, and primary chart bars. Status hues (`ok`, `warn`, `err`) are reserved strictly for scientific/validation states.

## 2. Typography Pairing (3 Families Only)
- **`Newsreader`** (editorial serif) for headings on Home, Learn essays, Algorithm dossiers, Dashboard, Telemetry, and Skill Passport.
- **`IBM Plex Sans`** for crisp productive density across UI controls, tables, and `68ch` prose.
- **`IBM Plex Mono`** (`tabular-nums`) for Dirac ket notation (`|0⟩`, `|1⟩`, `|ψ⟩`, `⟨ψ|`), Circuit IR JSON, Qiskit DSL, Bloch coordinates, and statistical metrics.

## 3. Workspace-First Information Architecture
- **Circuit Lab (`/circuit-lab`)** opens directly into a full-bleed 3-pane bench (zero marketing hero): `48px` utility toolbar (`Undo`, `Redo`, `Bell Preset`, `Clear`, `Load template`, `Shots`, `Export`, `Import`, `Run`), left gate/noise rail, central wire canvas with sequence strip & step scrubber, and right tabbed `Simulation Results | QT Tutor` inspector.
- **Code Lab (`/code-lab`)** adopts a Stripe-docs 3-pane split: left examples & syntax rail, central matte-dark monospace editor with line numbers, and right tabbed `Circuit IR | Simulation | QT Tutor` output pane.
- **Learning articles (`/learn/[slug]`)** use a Quantum Country 3-column essay: left outline, centered `68ch` reading column with hairline equation blocks and inline memory checks, and sticky right QT Tutor.
- **Quizzes (`/quizzes`)** prioritize one active question stage (Brilliant pattern) with calm progress, instant explanation feedback, and clean circuit challenges.
- **Skill Passport (`/passport/[userId]`)** renders as a crisp archival academic certificate optimized for `@media print`.

## 4. Scientific & Functional Guardrails
- Preserved all Circuit Lab audit remediations (`CL-D01`–`CL-D36`), canonical Circuit IR v1 serialization, `offlineSim.ts` fallback parity, `BlochSphere3D` `useId()`, `MentorDrawer` history race protection, and backend RBAC/API contracts unchanged.
- Live frontend UI omits hackathon/team metadata and displays clean `QLearn AI` branding only.
- Independent Critique & live visual screenshot QA across `1440×900`, `1280×800`, `768×1024`, and `390×844` are explicitly marked **`NOT VERIFIED`** while built-in browser subagents remain blocked by `RESOURCE_EXHAUSTED (code 429)` quota.
