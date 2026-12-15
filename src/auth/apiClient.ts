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

// Optional external API origin for split static-frontend + Node-backend deployments.
// Empty by default so full-stack deployments (behoglobal.com & AI Studio) use same-origin /api/*.
const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

// Server-verified session token held strictly in JS memory (never localStorage or sessionStorage)
// as a resilient partner to the HttpOnly SameSite=None; Partitioned session cookie.
let inMemorySessionToken: string | null = null;

export function setSessionToken(token: string | null | undefined): void {
  if (typeof token === 'string' && token.trim().length > 0) {
    inMemorySessionToken = token.trim();
  }
}

export function clearSessionToken(): void {
  inMemorySessionToken = null;
}

export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (!API_BASE_URL) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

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
  if (inMemorySessionToken && !headers['Authorization'] && !headers['authorization']) {
    headers['Authorization'] = `Bearer ${inMemorySessionToken}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(resolveApiUrl(path), {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const contentType = String(res.headers.get('content-type') || '').toLowerCase();
  const text = await res.text();
  const looksLikeHtml =
    contentType.includes('text/html') ||
    /^\s*<!doctype\s+html|^\s*<html[\s>]/i.test(text);

  if (looksLikeHtml) {
    throw new ApiError(
      'Unable to reach the BEHO backend API from this domain. Ensure your Node server (npm start) is serving /api routes or set VITE_API_BASE_URL.',
      res.status >= 400 ? res.status : 502,
      { code: 'BACKEND_UNREACHABLE' }
    );
  }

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
