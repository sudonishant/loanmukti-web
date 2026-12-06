export interface AuthSession {
  uid?: string;
  identifier: string;
  phone?: string;
  email?: string;
  name: string;
  role: 'user' | 'admin';
  token: string;
  provider?: 'firebase-phone' | 'otp-api';
}

const SESSION_KEY = 'lm_auth_session_v1';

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
