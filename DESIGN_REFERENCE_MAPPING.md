# Design Reference Mapping

| QLearn AI Surface | Primary Reference(s) | Applied Principles (Original Implementation) |
|---|---|---|
| Global Shell & Tokens | IBM Quantum (Carbon) | Light `#FAFAFA` / `#FFFFFF` editorial canvas, `1px` `#E5E7EB` hairlines, single `#2457C5` cobalt accent, matte `#0C0E12` optional dark theme, compact `56px` top nav |
| Home (`/`) | IBM Quantum | Editorial asymmetric overview: serif headline, concise statement, direct Circuit Lab & Learn links, clean structured curriculum/algorithm/capability lists separated by hairline rules (no giant glow hero) |
| Dashboard / Progress (`/dashboard`) | IBM Quantum + PennyLane Codebook | Honest persisted metrics strip (no fake numbers), visual topic progression map from real lesson status, saved circuits table/list, meaningful empty states |
| Learn Index & Articles (`/learn`, `/learn/[slug]`) | Quantum Country + PennyLane | Left compact lesson outline, centered `68ch` Newsreader/IBM Plex Sans editorial prose with hairline math block & inline knowledge check, right sticky QT/progress helper |
| Algorithm Explorer (`/algorithms`, `/algorithms/[slug]`) | IBM Quantum + PennyLane | Clean structured directory table/catalog (5 core + Bernstein-Vazirani), restrained query-scaling chart (`#2457C5` vs `#9CA3AF`), dedicated overview/optimizer/simulation/QT doc layout |
| Circuit Lab (`/circuit-lab`) | Quirk + Quantum Flytrap | Full-bleed **zero-hero 3-pane desktop workspace**: compact top toolbar (`Undo`, `Redo`, `Clear`, `Bell`, `Template`, `Shots`, `Import/Export`, `Save`, `Run`), left gate/qubit/noise panel, center canvas wires, right tabbed `Results / Statevector / QT` inspector |
| Code Lab (`/code-lab`) | Stripe Docs + PennyLane | Full-width 3-pane technical workbench: left sample & syntax reference rail, center matte-dark monospace editor with line numbers & Run/Parse bar, right IR / simulation / QT output pane |
| Animations (`/animations`) | Ciechanowski | Editorial interactive essay stage: clean step switcher, direct phase/Bloch manipulation, Play/Pause/Reset, real probability bars, concise concept index below |
| Quizzes & Challenges (`/quizzes`) | Brilliant | Focused single-question active quiz stage with top step progress, option feedback, explanation, and Next/Previous flow; clean hands-on circuit builder challenge tab |
| QT Mentor (`/mentor`) | Brilliant | Calm editorial tutoring conversation (no neon chat bubbles), grounded mode badge, structured steps, inline suggested circuit runner |
| Secondary Routes (`/impact`, `/impact-lab`, `/instructor`, `/auth`, `/offline`, `/passport/[userId]`) | IBM Quantum (Carbon) | Same light editorial tokens, crisp hairline tables, printable certificate styling on Skill Passport, zero legacy navy/neon leftovers |

## Originality & Brand Cleanliness
- Original React/Tailwind components — zero copied source, logos, illustrations, or pixel-for-pixel clones.
- Keeps live public UI clean as **`QLearn AI`** (respecting the user's earlier request to remove SIH ID, team name, and team member names from the public website UI).
