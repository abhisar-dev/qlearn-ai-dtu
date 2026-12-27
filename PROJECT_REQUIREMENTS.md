# QLearn AI — Project Requirements

**Source of Truth:** `Copy of 12_The_Backpropagators.pdf` (6 pages, visually and OCR inspected)  
**Problem Statement:** SIH26140 — AI-Based Interactive Quantum Algorithm Learning Platform  
**Theme:** Smart Education · **Category:** Software · **Team ID:** 154581 · **Team:** The Backpropagators  

## Team Members (PDF Page 6)
- Harshit Agarwal (Team Lead)
- Om Bhattarai
- Soumyadeep De
- Veeraj Agarwal
- Nitin Layek
- Hrittika Shit
- Rupam Sadhukhan (Mentor)

## Authoritative Scope Tiers
### P0 — Essential Working Prototype
Landing page, Auth (Register/Login/Logout), Student Dashboard, 11 Progressive Learning Modules, 9 Concept Animations, Interactive Circuit Builder (1–8 qubits, 12 gates, drag-and-drop, step-by-step playback, IR import/export), Real Qiskit Aer Simulator, Result Visualizations (histograms, ideal probabilities, statevector, reduced Bloch spheres), Context-Grounded AI Quantum Mentor (QT), Algorithm Explorer (Deutsch-Jozsa, Bernstein-Vazirani, Grover's Search, Quantum Teleportation, QAOA, VQE — with graded checkpoints & live COBYLA optimizers), Safe AST Qiskit Code Lab (with QT line-numbered diagnostics), Backend-Graded Quizzes & Knowledge Checks, Phase-Sensitive Circuit Challenges, Saved Circuits CRUD, Persistent Progress & Personalized Recommendations, Low-Bandwidth PWA (manifest + PNG icons + Service Worker + offline page).

### P1 — Quality Improvements Included
- All 12 gates (`H, X, Y, Z, S, T, RX, RY, RZ, CNOT, CZ, SWAP`).
- Step-by-step state snapshots & Bloch purity indicators.
- Dynamic mid-circuit measurement + `if_test` feed-forward verification helper for Teleportation.
- Canonical Circuit IR JSON import/export in Circuit Lab.
- Persistent QT conversation history (`GET/DELETE /api/v1/mentor/history`).

### P2 — Future Scope (Explicitly Not Implemented as Active Features)
- Real quantum hardware execution (IBM Quantum / qBraid).
- Active Cirq and PennyLane execution adapters (registered honestly as `planned_p2` stubs in `sdk_adapters.py`).
- Instructor / educator analytics dashboard (role column exists; UI not built).
- Multilingual regional UI.
- Full LMS/LTI integration.

## Referred Research Papers (PDF Page 6 — Verified Bibliographic Context)
1. **The Quantum Education Ecosystem: A Review of Global Initiatives, Methods, and Challenges** — Sara Ayman Metwalli, Aryan Iliat, Steven Thomas, Suresh Nair, Zizwe A. Chase, Russell R. Ceballos (arXiv / Semantic Scholar).
2. **QubitLens: An Interactive Learning Tool for Quantum State Tomography** — QubitLens project (arXiv preprint).
3. **Investigating Immersive Virtual Reality as an Educational Tool for Quantum Computing** — Quantum HCI literature (Semantic Scholar).
4. **Generating In-Context, Personalized Feedback for Intelligent Tutors with Large Language Models** — Jennifer M. Reddig, Arav Arora, Christopher J. MacLellan (*International Journal of Artificial Intelligence in Education*).
5. **Exploring the Mechanisms of Qubit Representations and Introducing a New Category System for Visual Representations** — Linda Qerimi, Sarah Malone, Eva Rexigel, Sascha Mehlhase, J. Kuhn, S. Küchemann (*EPJ Quantum Technology*).
