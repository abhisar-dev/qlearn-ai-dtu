# QLearn AI — Quantum Scientific Verification Report

**Engine:** `qiskit==2.6.3` · `qiskit-aer==0.18.4` · `numpy==2.5.5` · `scipy==1.18.1`  
**Backend Mode:** `AerSimulator(method='statevector')` (ideal noiseless statevector + finite-shot sampling)  
**Bit-Order Conventions:** Canonical display `q0_left` (`|q0...q_{n-1}⟩`); Qiskit raw preserved as `little_endian_q0_right`.  
**Independent Reviewer:** Quantum Science Critic (`eb057643-b8b2-4ec8-8b9d-228b1ad64240`, Verdict: `APPROVED WITH NOTES`, all 4 defects fixed).

## Verified Mathematical Cases
| Case | Expected | Verified Result / Tolerance | Test |
|---|---|---|---|
| A. Initial `\|0⟩` | `P(0)=1.0`, Bloch `(0,0,1)` | Exact (`1e-6`) | `test_A_initial_state_zero` |
| B. `X\|0⟩` | `\|1⟩`, `P(1)=1.0`, Bloch `(0,0,-1)` | Exact (`1e-6`) | `test_B_pauli_x_gate` |
| C. `H\|0⟩` | `\|+⟩`, `P(0)=P(1)=0.5` | Exact + finite-shot tolerance | `test_C_hadamard_superposition` |
| D/G. `H·H\|0⟩` | `\|0⟩` via interference | Exact (`1e-6`) | `test_D_and_G_hadamard_twice_interference` |
| E. `Z\|0⟩` | Unchanged physical state | Exact (`1e-6`) | `test_E_z_gate_on_zero` |
| F. Bell `\|Φ+⟩` | `P(00)=P(11)=0.5`, Bloch `\|r\|=0.0`, purity `0.5` | Exact + correlated counts | `test_F_bell_state_entanglement` |
| H. Shot counts | Sum equals requested `shots` | Exact | `test_H_shot_count_respected` |
| I. Qubit ordering | Asymmetric state distinguishes `q0` vs `q1` | Exact | `test_I_qubit_ordering_asymmetry` |
| J. Invalid IR | Out-of-range, self-control, dup cbit/qubit, `StrictInt`, negative seed rejected | 422 | `test_J_invalid_circuits_rejected`, `test_circuit_ir_strict_int_and_seed_bounds` |
| Gates Y/S/T/RX/RY/RZ/CZ/SWAP | Exact unitary action | Exact (`1e-6`) | `test_all_remaining_gates_math_audit` |
| K1. Deutsch-Jozsa | Balanced→`1` (100%), Constant→`0` (100%) | 100% | `test_K1_deutsch_jozsa_balanced_and_constant` |
| K2. Bernstein-Vazirani | Asymmetric `s='110'` (not `'011'`) | `{"110": 512}` | `test_K2_bernstein_vazirani_hidden_string` |
| K3. Grover (2q) | Target `\|11⟩` amplified to 100% in 1 iter | 100% | `test_K3_grover_2qubit_search` |
| K4. Teleportation (Deferred + Dynamic Aer) | `RY(π/3)\|0⟩` → `P(q2=0)=0.75`, Bloch `(0.866,0,0.5)`; dynamic `if_test` uncompute `P(0)=1.0` | `uncompute_p0 == 1.0`, `abs_error < 0.05` | `test_K4_quantum_teleportation_fidelity`, `test_all_six_algorithm_checkpoints_and_dynamic_teleportation` |
| QAOA (2-node MaxCut) | `H_C=0.5(I-Z₀Z₁)`, COBYLA converges to `⟨H_C⟩ ≈ 1.0` | `optimal_value > 0.98`, Browser `0.6598 → 1.0000` | `test_qaoa_and_vqe_real_classical_optimizers_converge` |
| VQE (Didactic `H=Z₀Z₁-X₀X₁`) | Ground `E₀=-2.0` (`⟨ZZ⟩=-1`, `⟨XX⟩=+1`), fidelity `>0.99`; breakdown matches `opt_theta` | Exact at `max_iter=5` and `max_iter=50` | `test_qaoa_and_vqe_real_classical_optimizers_converge`, `test_vqe_expectation_breakdown_matches_optimal_value_at_low_max_iter` |
| Separable `H(1)+CX(0,1)` | Separable `\|0+⟩`, NOT falsely entangled | QT reports `"separable (not entangled)"` | `test_offline_qt_does_not_falsely_claim_entanglement_on_separable_h_cx` |
| GHZ phase challenge | Rejects `(\|000⟩-\|111⟩)/√2`, accepts `(\|000⟩+\|111⟩)/√2` | Fidelity `1.0000` vs mismatch rejected | `test_challenge_ghz_rejects_wrong_relative_phase` |
