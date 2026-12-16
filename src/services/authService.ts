import { AuthResponse, AuthUser } from '../types';

const ACCESS_TOKEN_KEY = 'health_shield_access_token';
const REFRESH_TOKEN_KEY = 'health_shield_refresh_token';
const USER_STORAGE_KEY = 'health_shield_user';

type UnauthorizedListener = () => void;

let unauthorizedListener: UnauthorizedListener | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function setUnauthorizedListener(listener: UnauthorizedListener | null): void {
  unauthorizedListener = listener;
}

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function storeAuthSession(session: Pick<AuthResponse, 'accessToken' | 'refreshToken' | 'user'>): void {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getTokenExpirationMs(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = await parseJsonSafe<AuthResponse>(response);
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || `Registration failed (${response.status}).`);
  }

  storeAuthSession(data);
  return data;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const data = await parseJsonSafe<AuthResponse>(response);
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || `Invalid email or password (${response.status}).`);
  }

  storeAuthSession(data);
  return data;
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  refreshInFlight = (async () => {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        clearAuthSession();
        return null;
      }

      const data = (await response.json()) as AuthResponse;
      if (!data.ok || !data.accessToken) {
        clearAuthSession();
        return null;
      }

      storeAuthSession(data);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function authorizedFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  let token = getAccessToken();

  if (token) {
    const expMs = getTokenExpirationMs(token);
    if (expMs !== null && expMs - Date.now() < 15_000) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        token = refreshed;
      }
    }
  } else {
    token = await refreshAccessToken();
  }

  const headers = new Headers(init.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response = await fetch(input, { ...init, headers });

  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      const retryHeaders = new Headers(init.headers);
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(input, { ...init, headers: retryHeaders });
    }

    if (response.status === 401) {
      clearAuthSession();
      unauthorizedListener?.();
    }
  }

  return response;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getAccessToken();
  const refresh = getRefreshToken();
  if (!token && !refresh) {
    return null;
  }

  const response = await authorizedFetch('/api/auth/me', { method: 'GET' });
  if (!response.ok) {
    clearAuthSession();
    return null;
  }

  const data = (await response.json()) as { ok: boolean; user?: AuthUser };
  if (!data.ok || !data.user) {
    clearAuthSession();
    return null;
  }

  const latestAccess = getAccessToken();
  const latestRefresh = getRefreshToken();
  if (latestAccess && latestRefresh) {
    storeAuthSession({
      accessToken: latestAccess,
      refreshToken: latestRefresh,
      user: data.user,
    });
  }

  return data.user;
}

export async function logoutUser(): Promise<void> {
  const refreshToken = getRefreshToken();
  clearAuthSession();

  if (refreshToken) {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Best-effort server-side revocation
    }
  }
}
