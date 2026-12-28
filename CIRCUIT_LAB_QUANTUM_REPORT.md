# Circuit Lab Quantum Scientific Verification Report

**Auditor:** Agent 2 (`caf0c031-4cf3-4f82-ac90-18c840e9e646`) + Agent 0 live NumPy cross-verification (`task-962`)  
**Engine:** Qiskit `2.6.3` / Qiskit Aer `0.18.4` (`terminal_only_v1`) vs `offlineSim.ts` (`≤4q` TypeScript statevector engine)

## 1. Verified Exact Physics
- **All 12 gate unitaries (`H, X, Y, Z, S, T, RX, RY, RZ, CX, CZ, SWAP`):** Exact agreement with Qiskit (`max_diff ≤ 1.57e-16`). All 42 independent NumPy statevector/Bloch/measurement checks in `task-962` passed with **`fid = 1.0000000`, `norm = 1.000000`, `psum = 1.000000`, `b_err = 0.00000`**.
- **Endianness & classical-bit mapping:** `q0_left` $\leftrightarrow$ Qiskit little-endian conversion verified exact for statevector, ideal probabilities, `counts` (`c0_left`), and `qiskit_raw_counts` across `q1→c0, q0→c1`, `q0→c0`, `q1→c0`, and implicit `measure_all()`.
- **Bloch partial trace & 3D projection:** `x = 2 Re(ρ01)`, `y = -2 Im(ρ01) = 2 Im(ρ10)`, `z = ρ00 - ρ11`, `purity = Tr(ρ²)`, `|r| < 1 - 1e-6` entanglement flag verified exact in both engines; `BlochSphere3D.tsx` uses a right-handed `SO(3)` rotation (`det = +1`) where `|+i⟩` points along `+Y`.
- **Aer NoiseModel:** Covers all 9 single-qubit gates (`h,x,y,z,s,t,rx,ry,rz`), all 3 two-qubit gates (`cx,cz,swap`), and `ReadoutError` attached strictly to measurement instructions. `distribution_fidelity` computes squared classical/Bhattacharyya fidelity $F = (\sum \sqrt{p_i q_i})^2$ (`0.9388² = 0.8813` confirmed empirically), and `total_variation_distance` computes $\frac{1}{2}\sum|p_i - q_i|$ (`0.1187` confirmed exactly).

## 2. Scientific Defects Found (Targeted for Remediation)
1. **Ket formula erases complex/imaginary phases (`CL-D02`, HIGH):** `SH|0⟩`, `RX(π/2)|0⟩`, `T|+⟩` all rendered as `0.71|0⟩ + 0.71|1⟩`, and `HX|0⟩` rendered `+ −0.71|1⟩`.
2. **Offline depolarizing rate mismatch (`CL-D03`, HIGH):** Qiskit Aer `depolarizing_error(p, n)` uses $(1-p)\rho + p I/2^n$ (`p1_eff = 0.75·p1`, `p2_eff = (15/16)·p2`), while `offlineSim.ts` used Pauli-error probability $(1-p)\rho + \frac{p}{4^n-1}\sum P\rho P$ (+33.3% 1q / +6.7% 2q error).
3. **Offline readout flips unmeasured c-bits (`CL-D12`, MEDIUM):** Flipped every bit in `outBits` instead of only measured classical bits.
4. **Permuted/padded mapping warning suppressed & ket-wrapped c-bits (`CL-D13`, MEDIUM).**
5. **Lexicographical truncation hides dominant amplitudes (`CL-D14`, MEDIUM) & silent 2048 `noisyShots` cap (`CL-D16`, MEDIUM).**
6. **Hardcoded `"Aer"` labels offline (`CL-D15`, MEDIUM), `-0.0` formatting, `circuit_depth` = op count offline, zero-noise offline seed divergence (`CL-D33`, LOW).**
7. **Missing pytest/parity test coverage (`CL-D37`, LOW):** Adding tests for `Y,S,T,RX,RZ,SWAP`, Bloch Y-axis sign, partial entanglement, permuted/partial readout noise, step snapshots, and cross-engine parity.
