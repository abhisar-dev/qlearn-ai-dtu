# Circuit Lab Test Matrix (Pre-Remediation Baseline)

## 1. Automated Live API, Quantum Math & Edge-Case Audit (`task-962`)
**Script:** `C:\Users\sayan\.gemini\antigravity\brain\b8ea6f2a-4300-40fb-8708-fa86415075a6\scratch\circuit_lab_live_audit.py`  
**Targets:** First 6 cases verified directly on `https://caribbean-fly-extending-gold.trycloudflare.com` (all `PASS`, `fid=1.0000000`, `rt=2347–7277ms` over tunnel); full 67-case matrix executed on `http://localhost:3000` (same Next.js proxy + FastAPI backend, `rt≈2054–2189ms` due to Windows `localhost` IPv6 fallback).  
**Result:** **`66 passed, 1 failed / 67 total`**

| Group | Cases | Passed | Failed | Key Evidence |
|---|---:|---:|---:|---|
| Quantum single-qubit (`I, X, H, H², Z, HZH, Y, HS, HSZ, T², T⁴H, RX/RY/RZ` angles) | 22 | 22 | 0 | All `fid=1.0000000`, `norm=1.000000`, `psum=1.000000`, `b_err=0.00000`, `cnt=shots` |
| Quantum multi-qubit (`CX` all bases + reversal, 4 Bell states, `CZ` phase equiv & `++`, `SWAP`, non-commuting order, 3q GHZ, 8q GHZ) | 16 | 16 | 0 | All `fid=1.0000000`, `b_err=0.00000`, `steps` match final probs |
| Partial / permuted / implicit measurements (`q1→c0,q0→c1`, `q0→c0`, `q1→c0`, `[]`) | 4 | 4 | 0 | Exact counts: `{'01': 512}`, `{'1': 512}`, `{'0': 512}`, Bell `[]` correlated |
| Noise Lab (`zero_noise`, `noisy_degrades`, formula check) | 3 | 2 | 1* | `zero_noise`: `F=0.9997, TVD=0.0176`; `noisy`: `F=0.8813, TVD=0.1187`. *Formula mismatch was test script computing un-squared Bhattacharyya coeff (`0.9388`) vs backend classical/Bhattacharyya fidelity `BC²` (`0.9388² = 0.8813`). |
| Edge / malformed inputs (`invalid_gate`, out-of-range, negative, `cx(0,0)`, `swap(1,1)`, missing/extra param, `1e308`, `q=0/9`, `shots=0/100000`, dup cbit, bool target, missing circuit, `noise>1`, bad JSON, `NaN`, `Infinity`, 250 ops) | 20 | 20 | 0 | All rejected cleanly with HTTP `422` (`VALIDATION_ERROR`) |
| Concurrency (`5` parallel Bell sims) | 1 | 1 | 0 | `statuses=[200, 200, 200, 200, 200]`, `max_rt=2189ms` |
| Unauth simulation read (`GET /api/v1/simulations/{id}`) | 1 | 1 | 0 | HTTP `401` |

## 2. Live Browser UI Functional Tests (Agent 1 — `3b6f8e60`)

| # | Test | Origin | Status | Observed Evidence |
|---|---|---|---|---|
| B-01 | Initial load (`1440×900`) | Live & Localhost | PASS | HTTP `200`, `0` console errors, `2 qubits · 2 gates · IR v1` |
| B-02 | `Clear` → Run (`0` gates) | Live | PASS | `18.75 ms`, `\|ψ⟩ = 1.00\|00⟩`, `{"00":1024}`, step `0/0` |
| B-03 | `Bell Preset` & 4 `LOAD TEMPLATE` presets | Live | PASS | GHZ `3q, 3g` simulated `0.71\|000⟩ + 0.71\|111⟩` (`12.61 ms`) |
| B-04 | Qubits `3→8→1` | Live | PARTIAL | Pruned out-of-range gates cleanly; `−`/`+` stay enabled at bounds; `"1 qubits · 1 gates"` |
| B-05 | Add all 12 gates | Live | PASS | All 12 gates added cleanly |
| B-06 | Rotation `θ` (`1.5708`, `-1.5708`, empty, `"abc"`) | Live | PARTIAL | Empty / `"abc"` silently coerced to `0.00` |
| B-07 | 2q validation at 1q & `1→2` increment | Live | PARTIAL | Error shown at 1q; `1→2` left `Control=q0, Target=q0` |
| B-08 | Remove gate (wire & sequence chip) | Live | PASS | Removed accurately (`13→12→11`) |
| B-09 | Palette drag onto wire vs wire gate drag | Live | PARTIAL | Palette→wire works; wire gate `draggable="true"` is no-op |
| B-10 | `Auto-simulate on edit` | Localhost | PASS | Auto-fired `200 OK` (live tunnel hit HTTP `530`) |
| B-11 | `Measure All Qubits` unchecked | Localhost | INFO | Removes `M` badges; no per-qubit toggle; backend still measures all |
| B-12 | Noise Lab 3 sliders (`5.0%`) | Localhost | PARTIAL | `F=88.1%`, `TVD=11.9%`, `45.17 ms`; console `IndexSizeError: setEnd` during slider drag |
| B-13 | Step scrubber (`0..N`) | Live | PASS | Narration & Bloch purities accurate |
| B-14 | Shots (`256`) | Localhost | PASS | `5.2 ms`, updated header to `256 shots` |
| B-15 | QT Mentor drawer | Localhost | PASS | `offline_grounded`, cited exact gates/counts/Bloch; clear history worked |
| B-16 | Export IR / Import IR | Localhost | PASS | Downloaded `qlearn-circuit-2q.json`; opened file picker |
| B-17 | Save Circuit (logged out) | Localhost | PASS | Prompted login without failing API call |
| B-18 | Rapid triple-click `Run Simulation` & `Clear` race | Localhost | PARTIAL | Triple-click fired 2 requests; `Clear` race preserved empty state |
| B-19 | Responsive `1440` / `768` / `390` | Localhost | PASS | Zero horizontal overflow (`bodyWidth` = `1425 / 753 / 375`) |
| B-20 | Keyboard Tab & `aria-label` | Localhost | PARTIAL | Visible focus rings; 4 controls missing programmatic labels |
