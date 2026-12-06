export interface AuthSession {
  identifier: string;
  name: string;
  role: 'user' | 'admin';
  token: string;
}

export interface DebtCase {
  id: string;
  borrowerName: string;
  contact: string;
  city: string;
  debtAmount: number;
  missedEmis: number;
  loanTypes: string;
  stageIndex: number;
  status: 'NEW' | 'SHIELD_ACTIVE' | 'OTS_NEGOTIATING' | 'CLOSED';
  priority: 'HOT' | 'WARM';
  otsTarget: number;
  savedSoFar: number;
  counselorNote: string;
  updatedAt: string;
}

const SESSION_KEY = 'lm_auth_session_v1';
const LOCAL_CASES_KEY = 'lm_local_cases_v1';

const SEED_CASES: DebtCase[] = [
  {
    id: 'LM-9041',
    borrowerName: 'Amit Sharma',
    contact: '+91 98201 44210',
    city: 'Mumbai',
    debtAmount: 850000,
    missedEmis: 3,
    loanTypes: '3 Credit Cards · 1 Personal Loan',
    stageIndex: 3,
    status: 'OTS_NEGOTIATING',
    priority: 'HOT',
    otsTarget: 425000,
    savedSoFar: 255000,
    counselorNote: 'HDFC nodal escalation sent; 48% OTS offer under review.',
    updatedAt: '2026-12-06T10:15:00Z',
  },
  {
    id: 'LM-9042',
    borrowerName: 'Priya Nair',
    contact: 'priya.nair@gmail.com',
    city: 'Bengaluru',
    debtAmount: 1420000,
    missedEmis: 4,
    loanTypes: 'Personal Loan · Instant Apps',
    stageIndex: 2,
    status: 'SHIELD_ACTIVE',
    priority: 'HOT',
    otsTarget: 680000,
    savedSoFar: 310000,
    counselorNote: 'Recovery call redirection active; RBI CMS ticket #29182 filed.',
    updatedAt: '2026-12-06T12:40:00Z',
  },
  {
    id: 'LM-9043',
    borrowerName: 'Vikas Yadav',
    contact: '+91 97112 88304',
    city: 'Delhi NCR',
    debtAmount: 480000,
    missedEmis: 1,
    loanTypes: '2 Credit Cards',
    stageIndex: 1,
    status: 'NEW',
    priority: 'WARM',
    otsTarget: 240000,
    savedSoFar: 60000,
    counselorNote: 'CIBIL PDF audited; onboarding agreement signed.',
    updatedAt: '2026-12-06T15:05:00Z',
  },
];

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

function getLocalCases(): DebtCase[] {
  try {
    const raw = localStorage.getItem(LOCAL_CASES_KEY);
    if (raw) return JSON.parse(raw) as DebtCase[];
  } catch {
    // ignore
  }
  localStorage.setItem(LOCAL_CASES_KEY, JSON.stringify(SEED_CASES));
  return SEED_CASES;
}

function setLocalCases(cases: DebtCase[]): void {
  localStorage.setItem(LOCAL_CASES_KEY, JSON.stringify(cases));
}

export async function sendOtpRequest(identifier: string, role: 'user' | 'admin') {
  try {
    const res = await fetch('/api/auth?action=send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, role }),
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as {
        ok: boolean;
        challengeToken?: string;
        previewOtp?: string;
        deliveryMode?: string;
        error?: string;
      };
    }
  } catch {
    // Fallback for local Vite dev server without serverless API
  }

  const localOtp = String(Math.floor(100000 + Math.random() * 900000));
  const challengeToken = btoa(
    JSON.stringify({ identifier: identifier.trim().toLowerCase(), role, otp: localOtp, exp: Date.now() + 300000 })
  );
  return {
    ok: true,
    challengeToken,
    previewOtp: localOtp,
    deliveryMode: 'local-dev-preview',
  };
}

export async function verifyOtpRequest(params: {
  identifier: string;
  otp: string;
  name?: string;
  role: 'user' | 'admin';
  challengeToken: string;
}) {
  try {
    const res = await fetch('/api/auth?action=verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as {
        ok: boolean;
        token?: string;
        user?: { identifier: string; name: string; role: 'user' | 'admin' };
        error?: string;
      };
      if (data.ok && data.user && data.token) {
        const session: AuthSession = { ...data.user, token: data.token };
        saveSession(session);
      }
      return data;
    }
  } catch {
    // Fallback for local Vite dev server
  }

  try {
    const decoded = JSON.parse(atob(params.challengeToken)) as {
      identifier: string;
      role: 'user' | 'admin';
      otp: string;
      exp: number;
    };
    if (Date.now() > decoded.exp) {
      return { ok: false, error: 'OTP expired. Please request a new code.' };
    }
    if (decoded.otp !== params.otp.trim()) {
      return { ok: false, error: 'Incorrect 6-digit OTP.' };
    }
    const session: AuthSession = {
      identifier: params.identifier.trim().toLowerCase(),
      name:
        params.name?.trim() ||
        (decoded.role === 'admin' ? 'LoanMukti Admin' : params.identifier.split('@')[0] || 'Borrower'),
      role: decoded.role,
      token: `local_${Date.now()}`,
    };
    saveSession(session);
    return { ok: true, token: session.token, user: session };
  } catch {
    return { ok: false, error: 'Invalid OTP session.' };
  }
}

export async function fetchCases(contact?: string): Promise<DebtCase[]> {
  try {
    const query = contact ? `?contact=${encodeURIComponent(contact)}` : '';
    const res = await fetch(`/api/cases${query}`);
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as { ok: boolean; cases?: DebtCase[] };
      if (data.ok && data.cases) {
        return data.cases;
      }
    }
  } catch {
    // Fallback to localStorage
  }
  const all = getLocalCases();
  return contact ? all.filter((c) => c.contact.toLowerCase() === contact.toLowerCase()) : all;
}

export async function createCaseRequest(input: {
  borrowerName: string;
  contact: string;
  city: string;
  debtAmount: number;
  missedEmis: number;
  loanTypes: string;
}): Promise<{ ok: boolean; caseItem?: DebtCase; error?: string }> {
  try {
    const res = await fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as { ok: boolean; caseItem?: DebtCase; error?: string };
    }
  } catch {
    // Fallback to localStorage
  }

  const newCase: DebtCase = {
    id: `LM-${Math.floor(9050 + Math.random() * 900)}`,
    borrowerName: input.borrowerName,
    contact: input.contact,
    city: input.city || 'India',
    debtAmount: input.debtAmount,
    missedEmis: input.missedEmis,
    loanTypes: input.loanTypes,
    stageIndex: 0,
    status: 'NEW',
    priority: input.missedEmis >= 2 || input.debtAmount >= 500000 ? 'HOT' : 'WARM',
    otsTarget: Math.round(input.debtAmount * 0.48),
    savedSoFar: 0,
    counselorNote: 'New case enrolled via portal. Initial review queued.',
    updatedAt: new Date().toISOString(),
  };
  const updated = [newCase, ...getLocalCases()];
  setLocalCases(updated);
  return { ok: true, caseItem: newCase };
}

export async function updateCaseRequest(input: {
  id: string;
  stageIndex?: number;
  status?: DebtCase['status'];
  savedSoFar?: number;
  counselorNote?: string;
}): Promise<{ ok: boolean; caseItem?: DebtCase; error?: string }> {
  try {
    const res = await fetch('/api/cases', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as { ok: boolean; caseItem?: DebtCase; error?: string };
    }
  } catch {
    // Fallback to localStorage
  }

  const all = getLocalCases();
  const idx = all.findIndex((c) => c.id === input.id);
  if (idx === -1) return { ok: false, error: 'Case not found.' };

  const updatedCase: DebtCase = {
    ...all[idx],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updatedCase;
  setLocalCases(all);
  return { ok: true, caseItem: updatedCase };
}
