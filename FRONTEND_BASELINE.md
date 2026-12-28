# Frontend Baseline Audit

**Tag:** `redesign-baseline-scientific` (`c4b70b0`)  
**Stack:** Next.js `14.2.35`, React `18.3.1`, TypeScript `5.7.2`, Tailwind CSS `3.4.17`, Recharts `2.13.3`, `lucide-react` `0.460.0`  
**Routes (`17` app pages + `_not-found`):**
`/`, `/learn`, `/learn/[slug]`, `/algorithms`, `/algorithms/[slug]`, `/circuit-lab`, `/code-lab`, `/animations`, `/mentor`, `/quizzes`, `/dashboard`, `/impact`, `/impact-lab`, `/instructor`, `/auth`, `/offline`, `/passport/[userId]`

**Shared components:** `Navbar.tsx`, `HeroBlochWidget.tsx`, `StudioLauncher.tsx`, `BlochSphere3D.tsx`, `SimulationResults.tsx`, `MentorDrawer.tsx`, `PwaRegister.tsx`  
**Core libs:** `api.ts`, `offlineSim.ts`, `types.ts`

## Baseline Visual Critique (Why Redesign Is Needed)
1. **Dark AI-SaaS aesthetic:** Dotted `#0b0b10` canvas with 3 radial ambient glow blobs, emerald/amber/orchid competing accents, gradient display headlines, `cta-glow` / `quantum-glow` drop shadows, and rounded-2xl dark cards wrapping every section.
2. **Inconsistent legacy colors:** Secondary routes (`/learn`, `/algorithms`, `/code-lab`, `/animations`, `/quizzes`, `/dashboard`, `/instructor`, `/auth`, `/passport`) still mix leftover navy `#080f24` / `#0b1324`, `sky-400`, `cyan-400`, `indigo-600`, and `violet-600` classes from before the obsidian-emerald pass.
3. **Hero-heavy Circuit Lab:** `/circuit-lab` opens with a page title banner, template bar, palette card, controls bar, and Noise Lab panel stacked vertically — pushing the actual circuit canvas below the fold on `1440×900`.
4. **Heavy sidebar stealing horizontal width:** Persistent `w-64` left rail constrains editorial reading, Code Lab split panes, and the Circuit Lab canvas.
5. **Missing Undo/Redo in Circuit Lab toolbar:** No Undo/Redo history stack existed in Circuit Lab (`CL-07`/`CL-30`).
6. **Weak mathematical & typographic hierarchy:** Generic rounded pill badges used for ordinary metadata; `Code Lab` and `Learn` lacked dedicated 3-pane documentation / essay reading widths.

## Preserved Functionality & Contracts
All backend API contracts (`api.ts`), Canonical Circuit IR v1 validation, `offlineSim.ts` (≤4q Aer-aligned fallback), `SimulationResults` phase-accurate ket/register formatting, `BlochSphere3D` unique SVG IDs, Noise Lab, step snapshots, QT Mentor grounding, RBAC Faculty Console, Skill Passport HMAC verification, and PWA offline support will be preserved 100%.
