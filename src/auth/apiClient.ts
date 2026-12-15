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

function parseValidApiBaseUrl(raw: unknown): string {
  const value = String(raw || '').trim();
  if (!value || !/^https?:\/\//i.test(value)) return '';
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    const isValidHost =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      (host.includes('.') && !host.startsWith('.') && !host.endsWith('.'));
    if (!isValidHost) return '';
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function isLocalOrAiStudioPreviewHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app')
  );
}

// Optional external API origin for split static-frontend + Node-backend deployments.
// Strictly validated so empty or non-URL env values cleanly use same-origin /api/*.
const API_BASE_URL = parseValidApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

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
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  // Google AI Studio & local dev always serve /api/* on the same origin.
  if (!API_BASE_URL || isLocalOrAiStudioPreviewHost()) {
    return normalizedPath;
  }
  return `${API_BASE_URL}${normalizedPath}`;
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

function responseLooksLikeHtml(contentType: string, text: string): boolean {
  return (
    contentType.includes('text/html') ||
    /^\s*<!doctype\s+html|^\s*<html[\s>]/i.test(text)
  );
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

  const normalizedPath = /^https?:\/\//i.test(path)
    ? path
    : path.startsWith('/')
    ? path
    : `/${path}`;
  const primaryUrl = resolveApiUrl(normalizedPath);
  const fetchInit: RequestInit = {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  };

  let res: Response;
  let contentType = '';
  let text = '';

  try {
    res = await fetch(primaryUrl, fetchInit);
    contentType = String(res.headers.get('content-type') || '').toLowerCase();
    text = await res.text();
  } catch (err) {
    // If an external API_BASE_URL failed to connect, retry same-origin /api/* once.
    if (primaryUrl !== normalizedPath && !/^https?:\/\//i.test(normalizedPath)) {
      res = await fetch(normalizedPath, fetchInit);
      contentType = String(res.headers.get('content-type') || '').toLowerCase();
      text = await res.text();
    } else {
      throw err;
    }
  }

  // If an external API_BASE_URL returned HTML, retry same-origin /api/* once before failing.
  if (
    responseLooksLikeHtml(contentType, text) &&
    primaryUrl !== normalizedPath &&
    !/^https?:\/\//i.test(normalizedPath)
  ) {
    res = await fetch(normalizedPath, fetchInit);
    contentType = String(res.headers.get('content-type') || '').toLowerCase();
    text = await res.text();
  }

  if (responseLooksLikeHtml(contentType, text)) {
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
