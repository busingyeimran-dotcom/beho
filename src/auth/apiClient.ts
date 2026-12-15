export type UserRole = 'SUPER_ADMIN' | 'TECHNICAL_ADMIN' | 'QA_ADMIN' | 'CUSTOMER';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: 'active' | 'suspended';
  mustChangePassword: boolean;
  canAccessMarketplace?: boolean;
  phone: string | null;
  city: string | null;
  country: string | null;
  address: string | null;
  destination: string;
  lastLoginAt: string | null;
  createdAt: string;
  signupMethod?: string;
  priorityStatus?: string;
  priorityRank?: number | null;
}

export const ROLE_DESTINATIONS: Record<UserRole, string> = {
  SUPER_ADMIN: '/admin',
  TECHNICAL_ADMIN: '/technical',
  QA_ADMIN: '/quality',
  CUSTOMER: '/',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  TECHNICAL_ADMIN: 'Technical Operations',
  QA_ADMIN: 'Quality Assurance',
  CUSTOMER: 'BEHO Member',
};

export class ApiError extends Error {
  status: number;
  payload: Record<string, unknown>;

  constructor(message: string, status: number, payload: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    'X-Requested-With': 'BEHO-Web',
    ...(options.headers || {}),
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { raw: text };
    }
  }

  if (!res.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}
