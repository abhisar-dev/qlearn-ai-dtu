import type {
  AlgorithmDetail,
  CircuitIR,
  LessonDetail,
  LessonSummary,
  MentorResponse,
  SavedCircuit,
  SimulationResult,
  UserProfile,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const TOKEN_KEY = "qlearn_jwt_token";
const USER_KEY = "qlearn_user_profile";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveAuth(token: string, user: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("qlearn-auth-changed"));
}

export function clearAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("qlearn-auth-changed"));
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody.detail === "string") {
        msg = errBody.detail;
      } else if (errBody.detail && typeof errBody.detail.message === "string") {
        msg = errBody.detail.line
          ? `Line ${errBody.detail.line}: ${errBody.detail.message}`
          : errBody.detail.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => apiFetch<{ status: string; qiskit_version: string; qiskit_aer_version: string }>("/health"),

  register: (body: { email: string; full_name: string; password: string; learner_level: string }) =>
    apiFetch<{ access_token: string; user: UserProfile }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiFetch<{ access_token: string; user: UserProfile }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  logout: () => apiFetch<{ status: string }>("/api/v1/auth/logout", { method: "POST" }),

  getLessons: () => apiFetch<{ lessons: LessonSummary[] }>("/api/v1/lessons"),
  getLesson: (slug: string) => apiFetch<LessonDetail>(`/api/v1/lessons/${slug}`),

  simulate: (circuit: CircuitIR, shots = 1024, seed?: number) =>
    apiFetch<{ simulation_id: string; circuit: CircuitIR; result: SimulationResult }>(
      "/api/v1/simulations",
      {
        method: "POST",
        body: JSON.stringify({ circuit, shots, seed: seed ?? null }),
      }
    ),

  getCircuits: () => apiFetch<{ circuits: SavedCircuit[] }>("/api/v1/circuits"),
  saveCircuit: (body: { name: string; description: string; circuit_ir: CircuitIR; tags?: string[] }) =>
    apiFetch<SavedCircuit>("/api/v1/circuits", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteCircuit: (id: string) =>
    apiFetch<{ status: string }>(`/api/v1/circuits/${id}`, { method: "DELETE" }),

  parseCode: (code: string, run_simulation = false, shots = 1024) =>
    apiFetch<{
      valid: boolean;
      circuit_ir: CircuitIR;
      warnings: string[];
      environment_notice: string;
      simulation?: SimulationResult;
    }>("/api/v1/code/parse", {
      method: "POST",
      body: JSON.stringify({ code, run_simulation, shots }),
    }),

  getAlgorithms: () => apiFetch<{ algorithms: AlgorithmDetail[] }>("/api/v1/algorithms"),
  getAlgorithm: (slug: string) => apiFetch<AlgorithmDetail>(`/api/v1/algorithms/${slug}`),

  askMentor: (body: {
    question: string;
    learner_level?: string;
    lesson_slug?: string;
    circuit_ir?: CircuitIR;
    simulation_id?: string;
    run_if_missing?: boolean;
  }) =>
    apiFetch<MentorResponse>("/api/v1/mentor/chat", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getProgress: () =>
    apiFetch<{
      user: UserProfile;
      summary: {
        lessons_completed: number;
        total_lessons: number;
        completion_percentage: number;
        saved_circuits: number;
        quizzes_taken: number;
        average_quiz_score: number | null;
        challenges_passed: number;
      };
      lesson_progress: { lesson_slug: string; status: string; knowledge_check_passed: boolean }[];
      recent_quiz_attempts: { id: string; quiz_slug: string; score: number; total_questions: number; percentage: number }[];
      recommendations: { type: string; title: string; href: string; reason: string }[];
    }>("/api/v1/progress"),

  updateProgress: (body: { lesson_slug: string; status: string; knowledge_check_passed?: boolean }) =>
    apiFetch<{ lesson_slug: string; status: string }>("/api/v1/progress", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  getQuizzes: () =>
    apiFetch<{
      quizzes: {
        id: string;
        slug: string;
        title: string;
        topic: string;
        difficulty: string;
        description: string;
        questions: { id: string; prompt: string; options: string[] }[];
      }[];
    }>("/api/v1/quizzes"),

  submitQuiz: (slug: string, answers: Record<string, number>) =>
    apiFetch<{
      attempt_id: string;
      score: number;
      total_questions: number;
      percentage: number;
      feedback: { question_id: string; correct: boolean; correct_index: number; explanation: string }[];
    }>(`/api/v1/quizzes/${slug}/attempts`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  getChallenges: () =>
    apiFetch<{
      challenges: {
        id: string;
        slug: string;
        title: string;
        difficulty: string;
        topic: string;
        description: string;
        required_qubits: number;
        target_probabilities: Record<string, number>;
        hint: string;
      }[];
    }>("/api/v1/challenges"),

  submitChallenge: (slug: string, circuit_ir: CircuitIR) =>
    apiFetch<{
      passed: boolean;
      feedback: string;
      actual_probabilities: Record<string, number>;
    }>(`/api/v1/challenges/${slug}/attempts`, {
      method: "POST",
      body: JSON.stringify({ circuit_ir }),
    }),
};
