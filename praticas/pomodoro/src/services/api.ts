// Cliente base para todas as chamadas à chronos-api
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';
const API_KEY = import.meta.env.VITE_API_KEY ?? '';

function getHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
  };
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erro desconhecido' }));
    throw new Error(error.message ?? `HTTP ${response.status}`);
  }

  // 204 No Content não tem body
  if (response.status === 204) return undefined as T;

  return response.json();
}

// --- Settings ---

export interface Settings {
  id: number;
  workTime: number;
  shortBreakTime: number;
  longBreakTime: number;
  updatedAt: string;
}

export function getSettings(): Promise<Settings> {
  return request<Settings>('/settings');
}

export function updateSettings(data: Omit<Settings, 'id' | 'updatedAt'>): Promise<Settings> {
  return request<Settings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// --- Tasks ---

export interface Task {
  id: string;
  name: string;
  duration: number;
  type: string;
  startDate: string;
  completeDate: string | null;
  interruptDate: string | null;
  createdAt: string;
}

export function getTasks(): Promise<Task[]> {
  return request<Task[]>('/tasks');
}

export function createTask(data: {
  id: string;
  name: string;
  duration: number;
  type: string;
  startDate: number;
}): Promise<Task> {
  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function completeTask(id: string, completeDate: number): Promise<Task> {
  return request<Task>(`/tasks/${id}/complete`, {
    method: 'PATCH',
    body: JSON.stringify({ completeDate }),
  });
}

export function interruptTask(id: string, interruptDate: number): Promise<Task> {
  return request<Task>(`/tasks/${id}/interrupt`, {
    method: 'PATCH',
    body: JSON.stringify({ interruptDate }),
  });
}

export function clearTasks(): Promise<void> {
  return request<void>('/tasks', { method: 'DELETE' });
}
