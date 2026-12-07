export interface AuthSession {
  uid?: string;
  identifier: string;
  phone?: string;
  email?: string;
  city?: string;
  approxDebt?: number;
  loanTypes?: string;
  harassmentActive?: boolean;
  name: string;
  role: 'user' | 'admin';
  token: string;
  provider?: 'firebase-phone' | 'otp-api';
}

const SESSION_KEY = 'lm_auth_session_v1';
const ADMIN_SESSION_KEY = 'lm_admin_session_v1';

export function getSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export function getSavedAdminSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (raw) return JSON.parse(raw) as AuthSession;
    const legacy = getSavedSession();
    return legacy?.role === 'admin' ? legacy : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } else {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  }
}
