const BASE_URL = '/api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Workspace {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceCreate {
  name: string;
}

export interface WorkspaceUpdate {
  name?: string;
}

export interface ProviderStatus {
  name: string;
  reachable: boolean;
  model: string;
  error: string | null;
}

export interface LlmStatusResponse {
  providers: ProviderStatus[];
}

// ─── Error class ─────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── Internal helpers ────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, init);

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = await response.text().catch(() => undefined);
    }

    const message =
      typeof body === 'object' &&
      body !== null &&
      'detail' in body &&
      typeof (body as Record<string, unknown>).detail === 'string'
        ? (body as Record<string, string>).detail
        : `HTTP ${response.status} ${response.statusText}`;

    throw new ApiError(response.status, message, body);
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return response.json() as Promise<T>;
}

function json(
  method: string,
  path: string,
  data?: unknown
): Promise<unknown> {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
}

// ─── API client ──────────────────────────────────────────────────────────────

export const apiClient = {
  workspaces: {
    list: (): Promise<Workspace[]> =>
      request<Workspace[]>('/workspaces'),

    get: (id: string): Promise<Workspace> =>
      request<Workspace>(`/workspaces/${id}`),

    getDemo: (): Promise<Workspace> =>
      request<Workspace>('/workspaces/demo'),

    create: (data: WorkspaceCreate): Promise<Workspace> =>
      json('POST', '/workspaces', data) as Promise<Workspace>,

    update: (id: string, data: WorkspaceUpdate): Promise<Workspace> =>
      json('PATCH', `/workspaces/${id}`, data) as Promise<Workspace>,

    delete: (id: string): Promise<void> =>
      request<void>(`/workspaces/${id}`, { method: 'DELETE' }),
  },

  health: {
    get: (): Promise<{ status: string }> =>
      request<{ status: string }>('/health'),

    llmStatus: (): Promise<LlmStatusResponse> =>
      request<LlmStatusResponse>('/health/llm'),
  },
};

export default apiClient;
