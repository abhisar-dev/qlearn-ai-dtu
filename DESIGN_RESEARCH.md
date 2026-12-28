# Scientific Product Design Research

> **Disclosure on Research Method:** Native parallel browser subagents (`e92df960`, `d6fc22f5`, `cafc7c14`, `9f24a16d`) encountered `RESOURCE_EXHAUSTED (code 429): Individual quota reached` (reset in `167h40m`). Accordingly, no unvisited live DOM pixel measurements are claimed. Research below was gathered sequentially via `search_web` against official design systems and published documentation of the 8 reference products.

## 1. IBM Quantum Learning & Composer (Carbon Design System)
- **Light layering:** Alternating pure white (`#FFFFFF`) and subtle neutral gray (`#F4F4F4` / `#FAFAFA`) surfaces separate workspace panes without shadows or glows.
- **Restrained color:** Near-black primary text (`#161616`), muted secondary gray, single blue interactive accent (`#0F62FE` family), semantic color-coding reserved strictly for gate families.
- **Typography:** `IBM Plex Sans` for UI/productive density + `IBM Plex Mono` for code, OpenQASM, and register readouts.
- **Grid:** Strict 4px/8px structural alignment; fixed-height toolbars to prevent layout jitter.

## 2. PennyLane Codebook
- **Information architecture:** Dual-track overview map → guided learning path → modular topics → paired hands-on exercise.
- **Split learning loop:** Theory and equations sit cleanly beside executable coding exercises with immediate visual output.
- **Progress states:** Clear, restrained completed / in-progress / available states (no gamified clutter).

## 3. Quantum Country (Matuschak & Nielsen)
- **Deep-reading essay format:** Single narrow reading column (`~62–68ch`), generous line-height (`1.65–1.75`), calm paper-like contrast, serif/humanist display authority.
- **Inline memory checks:** Short recall prompts woven directly inside the prose rather than siloed in separate flashcard tabs.
- **Chunking:** Digestible conceptual segments separated by whitespace and hairline dividers, not card boxes.

## 4. Brilliant
- **Active problem stage:** One active question holds primary visual priority with a calm progress bar, optional hint disclosure, instant non-punitive feedback, and visual explanation immediately after checking.
- **Tutor nudges:** Guided step-by-step scaffolding (QT Mentor) rather than walls of generic chatbot bubbles.

## 5. Quirk Quantum Circuit Simulator (`algassert.com/quirk`)
- **Utility-first zero-hero canvas:** Zero marketing header above the circuit — the workspace opens straight into wires, gates, and live outputs.
- **Toolbar:** Compact top strip for Undo, Redo, Clear, Reset, Export, Shots, Save, and Run.
- **Direct manipulation:** Clean, high-contrast gate tiles on crisp horizontal qubit wires with unambiguous vertical connectors and inline state/probability readouts.

## 6. Quantum Flytrap Virtual Lab
- **Scientific instrument aesthetic:** Clean, uncluttered bench where components connect clearly to Dirac ket notation and phase/probability visualizations.
- **Hover/selection feedback:** Highlighting a step/gate ties directly to its statevector and visual readout.

## 7. Bartosz Ciechanowski (`ciechanow.ski`)
- **Embedded manipulable diagrams:** Interactive illustrations sit seamlessly inside explanatory prose with direct sliders/scrubbers and Play/Pause/Reset controls.
- **Calm textbook palette:** High-contrast legible prose, generous whitespace, zero flashy gimmicks — motion serves physics intuition only.

## 8. Stripe Documentation (`docs.stripe.com`)
- **Three-column technical workspace:** Left compact tree/example navigation, central prose or editor, sticky right high-contrast dark code/output pane with tabular monospace formatting and copy/tab controls.
- **Restrained contrast:** Deep slate ink on crisp white prose, quiet 1px borders, clean single-hue accent.
