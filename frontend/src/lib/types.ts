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

export interface SimulationStep {
  step_index: number;
  label: string;
  gate: GateName | null;
  controls: number[];
  targets: number[];
  parameters: number[];
  probabilities: Record<string, number>;
  bloch_vectors: BlochVector[];
  narration: string;
}

export interface SimulationResult {
  bit_order: string;
  counts_bit_order?: string;
  qiskit_bit_order: string;
  measured_qubits?: number[];
  partial_measurement?: boolean;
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
  steps?: SimulationStep[];
  metadata: {
    sdk?: string;
    qiskit_version: string;
    qiskit_aer_version: string;
    simulator_backend: string;
    runtime_ms: number;
    queue_wait_ms?: number;
    gate_count: number;
    circuit_depth: number;
    steps_included?: boolean;
    steps_omitted_reason?: string | null;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  learner_level: "beginner" | "intermediate" | "advanced";
  created_at?: string | null;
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
  } | null;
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

export interface AlgorithmSummary {
  slug: string;
  title: string;
  difficulty: string;
  category: string;
  qubits: number;
  summary: string;
  supports_optimization?: boolean;
  supports_dynamic_feed_forward?: boolean;
}

export interface AlgorithmDetail extends AlgorithmSummary {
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
  checkpoint?: {
    description: string;
  };
  code_snippet: string;
  quiz_slug: string;
}

export interface AlgorithmVerifyResult {
  algorithm_slug: string;
  passed: boolean;
  checkpoint_description: string;
  checks: string[];
  fidelity: number | null;
  dynamic_feed_forward_check: {
    theta_rad: number;
    shots: number;
    bob_counts: Record<string, number>;
    observed_p0: number;
    expected_p0: number;
    abs_error: number;
    dynamic_feed_forward: boolean;
  } | null;
  simulation: SimulationResult;
}

export interface OptimizationResult {
  algorithm: string;
  problem: string;
  hamiltonian: string;
  optimizer: string;
  objective_name: string;
  initial_parameters: Record<string, number>;
  optimal_parameters: Record<string, number>;
  initial_value: number;
  optimal_value: number;
  exact_optimum: number;
  ground_state_fidelity?: number;
  expectation_breakdown?: { zz: number; xx: number };
  iterations: number;
  converged: boolean;
  history: { iteration: number; value: number; [k: string]: number }[];
  optimized_circuit_ir: CircuitIR;
}

export interface MentorResponse {
  answer: string;
  learning_steps: string[];
  suggested_circuit?: { title: string; circuit_ir: CircuitIR } | null;
  mode: string;
  mode_label: string;
  grounded_on_simulation: boolean;
  grounding_verified?: boolean;
  injection_blocked: boolean;
}

export interface ResearchReference {
  title: string;
  authors: string;
  venue: string;
  focus: string;
}

export interface ReferencesPayload {
  project: string;
  problem_statement_id: string;
  theme: string;
  category: string;
  team_id: string;
  team_name: string;
  team_members: { name: string; role: string }[];
  references: ResearchReference[];
}
