export type GateName =
  | "h"
  | "x"
  | "y"
  | "z"
  | "s"
  | "t"
  | "rx"
  | "ry"
  | "rz"
  | "cx"
  | "cz"
  | "swap";

export interface GateOperation {
  gate: GateName;
  controls: number[];
  targets: number[];
  parameters: number[];
}

export interface MeasurementOperation {
  qubit: number;
  classical_bit: number;
}

export interface CircuitIR {
  schema_version: 1;
  qubits: number;
  classical_bits: number;
  operations: GateOperation[];
  measurements: MeasurementOperation[];
}

export interface StatevectorEntry {
  basis: string;
  qiskit_basis: string;
  real: number;
  imag: number;
  magnitude: number;
  phase_rad: number;
  probability: number;
}

export interface BlochVector {
  qubit: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  purity: number;
  entangled: boolean;
}

export interface SimulationResult {
  bit_order: string;
  qiskit_bit_order: string;
  measurement_model: string;
  explicit_measurements: boolean;
  qubits: number;
  classical_bits: number;
  shots: number;
  seed: number | null;
  statevector_norm: number;
  statevector: StatevectorEntry[];
  probabilities: Record<string, number>;
  counts: Record<string, number>;
  shot_probabilities: Record<string, number>;
  qiskit_raw_counts: Record<string, number>;
  bloch_vectors: BlochVector[];
  metadata: {
    qiskit_version: string;
    qiskit_aer_version: string;
    simulator_backend: string;
    runtime_ms: number;
    gate_count: number;
    circuit_depth: number;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  learner_level: "beginner" | "intermediate" | "advanced";
}

export interface LessonSummary {
  id: string;
  slug: string;
  order_index: number;
  title: string;
  difficulty: string;
  duration_minutes: number;
  objective: string;
  status: string;
}

export interface LessonDetail extends LessonSummary {
  intro: string;
  concept_explanation: string;
  math_explanation: string;
  analogy_vs_math_note: string;
  practical_example: string;
  misconceptions: string[];
  knowledge_check: {
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  };
  starter_circuit: CircuitIR | null;
  knowledge_check_passed: boolean;
}

export interface SavedCircuit {
  id: string;
  name: string;
  description: string;
  circuit_ir: CircuitIR;
  qubits: number;
  gate_count: number;
  tags: string[];
  created_at: string | null;
  updated_at: string | null;
}

export interface AlgorithmDetail {
  slug: string;
  title: string;
  difficulty: string;
  category: string;
  qubits: number;
  summary: string;
  problem_statement: string;
  beginner_explanation: string;
  math_intuition: string;
  oracle_type: string;
  circuit_ir: CircuitIR;
  expected_output: {
    target_basis: string;
    expected_probability: number;
    interpretation: string;
  };
  code_snippet: string;
  quiz_slug: string;
}

export interface MentorResponse {
  answer: string;
  learning_steps: string[];
  mode: string;
  mode_label: string;
  grounded_on_simulation: boolean;
  injection_blocked: boolean;
}
