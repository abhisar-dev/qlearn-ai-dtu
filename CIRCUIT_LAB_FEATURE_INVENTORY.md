# Circuit Lab Feature Inventory

**Target:** QLearn AI / QLearn Studio — Circuit Lab  
**Baseline commit:** `c51aabf` (tagged `audit-baseline-circuit-lab`)  
**Origins inspected:**
- Live Quick Tunnel: `https://caribbean-fly-extending-gold.trycloudflare.com/circuit-lab` (HTTP `200` on initial load & early simulations; expired mid-audit with HTTP `530` / `Unauthorized: Tunnel not found`)
- Local identical build (`BUILD_ID: oP1QYNXC0kP2M0o0Ul2vP`): `http://localhost:3000/circuit-lab` (HTTP `200`, API `1.1.0`, Qiskit `2.6.3`, Aer `0.18.4`)

| Feature ID | Feature | Present in UI | Implemented in code | Tested | Status |
|---|---|---|---|---|---|
| CL-01 | Qubit selector (`1`–`8` qubits, `−` / `+`) | Yes | Yes (`page.tsx`) | Yes (A1, live API) | PARTIALLY FUNCTIONAL (`−`/`+` not disabled at bounds; plural grammar; `1→2` keeps `Target=q0`) |
| CL-02 | Gate palette (12 gates: `H,X,Y,Z,S,T,RX,RY,RZ,CX,CZ,SWAP`) | Yes | Yes (`page.tsx`, `simulator.py`, `offlineSim.ts`) | Yes (A1, A2, `task-962`) | FUNCTIONAL |
| CL-03 | Add gate via Controls bar | Yes | Yes (`page.tsx`) | Yes (A1) | PARTIALLY FUNCTIONAL (stale indices after smaller template load; empty `θ` coerced to `0`; `swap` collision) |
| CL-04 | Drag-and-drop gate from palette onto wire | Yes | Yes (`page.tsx`) | Yes (A1) | FUNCTIONAL (appends to circuit; uses selected companion qubit for 2q gates) |
| CL-05 | Drag-to-reorder gates already on wire | UI advertises `draggable="true"` | No | Yes (A1) | UI ONLY / BROKEN (`draggable="true"` on wire chips is a no-op) |
| CL-06 | Remove gate (wire click or sequence chip click) | Yes | Yes (`page.tsx`) | Yes (A1) | FUNCTIONAL (no undo/edit) |
| CL-07 | Edit existing gate in place / move column | No | No | N/A | NOT IMPLEMENTED (outside current scope; remove + re-add) |
| CL-08 | Rotation parameter input (`θ` rad) | Yes | Yes (`page.tsx`, `circuit_ir.py`) | Yes (A1, A2, `task-962`) | PARTIALLY FUNCTIONAL (empty/`abc` silently becomes `0`; no `\|θ\|≤1e6` client cap) |
| CL-09 | Starter templates (`LOAD TEMPLATE` dropdown, 4 presets) | Yes | Yes (`page.tsx`) | Yes (A1) | PARTIALLY FUNCTIONAL (uncontrolled `defaultValue`; cannot re-select same template; stale qubit indices) |
| CL-10 | `Bell Preset` & `Clear` buttons | Yes | Yes (`page.tsx`) | Yes (A1) | FUNCTIONAL (stale qubit indices on Bell Preset after 3q–8q; doesn't clear error banner) |
| CL-11 | `Measure All Qubits` toggle | Yes | Yes (`page.tsx`, `simulator.py`, `offlineSim.ts`) | Yes (A1, A2, `task-962`) | PARTIALLY FUNCTIONAL (unchecking still triggers backend `measure_all()`; no per-qubit measurement UI) |
| CL-12 | Explicit partial / permuted measurement execution | Backend & offline only | Yes (`circuit_ir.py`, `simulator.py`, `offlineSim.ts`) | Yes (A2, `task-962`) | BACKEND ONLY (UI drops remapped full-width measurements on import & hides warning banner) |
| CL-13 | `Auto-simulate on edit` toggle | Yes | Yes (`page.tsx`) | Yes (A1) | PARTIALLY FUNCTIONAL (misses noise/shots deps; no `AbortController` race guard) |
| CL-14 | `Run Simulation` & latency jump pill | Yes | Yes (`page.tsx`) | Yes (A1, prior browser check) | PARTIALLY FUNCTIONAL (triple-click fires 2 requests; no sequence-ID guard) |
| CL-15 | Shots selector (`256`, `1024`, `4096`) | Yes | Yes (`page.tsx`, `simulator.py`) | Yes (A1) | PARTIALLY FUNCTIONAL (doesn't mark `staleCircuit` or trigger `autoSimulate`) |
| CL-16 | Real-Hardware Noise Lab (`depolarizing_1q/2q`, `readout_error`) | Yes | Yes (`simulator.py`, `offlineSim.ts`, `SimulationResults.tsx`) | Yes (A1, A2, `task-962`) | PARTIALLY FUNCTIONAL (Aer exact; offline depolarizing rate mismatch, flips unmeasured c-bits, silent 2048 cap, slider `IndexSizeError` console error) |
| CL-17 | Step-by-step state snapshots & scrubber | Yes | Yes (`simulator.py`, `offlineSim.ts`, `page.tsx`) | Yes (A1, A2, `task-962`) | PARTIALLY FUNCTIONAL (stale highlight on edited circuit; offline emits `steps_omitted_reason` when `includeSteps=false`) |
| CL-18 | Measurement counts & ideal probability histograms | Yes | Yes (`SimulationResults.tsx`) | Yes (A1, prior check) | FUNCTIONAL (separated `|00⟩`,`|11⟩` bars verified in `c51aabf`; hardcoded `"Aer"` text when offline) |
| CL-19 | Ket state formula preview (`|ψ⟩ = …`) | Yes | Yes (`SimulationResults.tsx`) | Yes (A2) | BROKEN (drops imaginary/complex phases; prints `+ −`; lexicographical 6-term slice) |
| CL-20 | Pre-measurement statevector amplitudes table | Yes | Yes (`SimulationResults.tsx`) | Yes (A1, A2, `task-962`) | PARTIALLY FUNCTIONAL (lexicographical 32-row slice without caption; `-0.0000`) |
| CL-21 | Interactive 3D Reduced Bloch Spheres | Yes | Yes (`BlochSphere3D.tsx`, `simulator.py`, `offlineSim.ts`) | Yes (A1, A2, `task-962`) | FUNCTIONAL (exact math & right-handed `SO(3)`; duplicate `<radialGradient>` IDs & inverted horizontal drag) |
| CL-22 | Export IR / Import IR (JSON v1) | Yes | Yes (`page.tsx`) | Yes (A1, A3, A4) | PARTIALLY FUNCTIONAL (`validateLoadedIR` skips gate arity/measurement checks/cbits cap; drops full-width remap) |
| CL-23 | Save Circuit (authenticated) | Yes | Yes (`page.tsx`, `quantum_routes.py`) | Yes (A1 logged-out, A3/A4) | PARTIALLY FUNCTIONAL (no double-submit guard; backend accepts whitespace-only `name` & unbounded `tags` pre-slice) |
| CL-24 | Load Saved Circuit from Dashboard | Via `?load=` JSON | Yes (`dashboard/page.tsx`, `page.tsx`) | Yes (A3) | PARTIALLY FUNCTIONAL (URL-length risk on large circuits; `?circuit_id=` not wired; `api.getCircuit` unused) |
| CL-25 | Offline Browser Engine fallback (≤4 qubits) | Yes | Yes (`offlineSim.ts`, `page.tsx`) | Yes (A2, A3, `npm test`) | PARTIALLY FUNCTIONAL (uncaught errors can lock `Simulating...`; noise & readout bugs vs Aer) |
| CL-26 | QT AI Quantum Mentor drawer | Yes | Yes (`MentorDrawer.tsx`, `mentor.py`) | Yes (A1, A3, A4) | FUNCTIONAL (`offline_grounded` verified; history-fetch stale-closure race; placeholder clipping) |
| CL-27 | Keyboard navigation & accessible labels | Partial | Partial (`page.tsx`) | Yes (A1) | PARTIALLY FUNCTIONAL (visible focus rings; 4 controls lack `aria-label`/`for` association) |
| CL-28 | Responsive layout (`1440`, `768`, `390`) | Yes | Yes (`page.tsx`, CSS) | Yes (A1) | FUNCTIONAL (0 horizontal overflow at all 3 viewports) |
| CL-29 | Keyboard shortcuts (e.g., Ctrl+Enter) | No | No | N/A | NOT IMPLEMENTED (not previously promised) |
| CL-30 | Undo / Redo stack | No | No | N/A | NOT IMPLEMENTED (not previously promised) |
