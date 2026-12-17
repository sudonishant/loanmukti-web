import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  type ConfirmationResult,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  isFirebaseConfigured,
} from './firebaseConfig';
import { createConsentRecord } from './security';
import {
  getSavedSession,
  saveSession,
  getSavedAdminSession,
  saveAdminSession,
  type AuthSession,
} from './session';

export { getSavedSession, saveSession, type AuthSession };

function getClientAuthToken(): string | undefined {
  return getSavedSession()?.token;
}

function getAdminAuthToken(): string | undefined {
  return getSavedAdminSession()?.token;
}

export async function signOutClientAuthOnly(): Promise<void> {
  if (firebaseAuth?.currentUser) {
    try {
      await signOut(firebaseAuth);
    } catch {
      // ignore
    }
  }
}

export interface DebtCase {
  id: string;
  ownerUid?: string;
  borrowerName: string;
  contact: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  city: string;
  profession?: string;
  recoveryHarassment?: 'Yes' | 'No';
  queries?: string;
  debtAmount: number;
  missedEmis: number;
  loanTypes: string;
  lenders?: string;
  monthlyIncome?: number;
  settlementBudget?: number;
  cibilScore?: number;
  hardshipReason?: string;
  harassmentNotes?: string;
  rbiTicketId?: string;
  assignedCounselor?: string;
  nextActionDate?: string;
  nextActionTitle?: string;
  documentsStatus?: string;
  stageIndex: number;
  status: 'NEW' | 'SHIELD_ACTIVE' | 'OTS_NEGOTIATING' | 'CLOSED';
  priority: 'HOT' | 'WARM';
  otsTarget: number;
  savedSoFar: number;
  counselorNote: string;
  updatedAt: string;
}

export interface CaseMessage {
  id: string;
  sender: 'user' | 'counselor';
  senderName: string;
  text: string;
  createdAt: string;
}

export type StorageBackendMode =
  | 'upstash-kv'
  | 'firestore-admin'
  | 'firebase-rtdb'
  | 'supabase'
  | 'memory-ephemeral';

export interface UserAccount {
  identifier: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  approxDebt?: number;
  loanTypes?: string;
  harassmentActive?: boolean;
  role: 'user' | 'admin';
  provider: 'otp-api' | 'firebase-phone' | 'admin-password';
  firstLoginAt: string;
  lastLoginAt: string;
  lastSeenAt: string;
  loginCount: number;
}

export interface ChatThreadSummary {
  caseId: string;
  borrowerName: string;
  contact: string;
  status: string;
  messageCount: number;
  lastMessage: CaseMessage | null;
  messages: CaseMessage[];
}

export interface AiChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface AiChatSessionRecord {
  visitorKey: string;
  userName: string;
  identifier: string;
  updatedAt: string;
  messages: AiChatEntry[];
}

const LOCAL_CASES_KEY = 'lm_local_cases_v1';
const LOCAL_CHAT_KEY = 'lm_local_chat_v1';

const SEED_CASES: DebtCase[] = [
  {
    id: 'LM-9041',
    borrowerName: 'Amit Sharma',
    contact: '+919820144210',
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
    contact: '+919711288304',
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

export function formatE164IndianPhone(phone: string): string {
  const cleaned = phone.replace(/[\s-]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  return `+91${cleaned.replace(/^0+/, '')}`;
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

// --- FIREBASE PHONE OTP ---
let activeVerifier: RecaptchaVerifier | null = null;

export async function sendFirebasePhoneOtp(
  phone: string,
  containerId = 'lm-recaptcha-container'
): Promise<{ ok: boolean; confirmationResult?: ConfirmationResult; error?: string }> {
  if (!firebaseAuth) {
    return { ok: false, error: 'Firebase Auth is not configured.' };
  }
  try {
    if (activeVerifier) {
      activeVerifier.clear();
      activeVerifier = null;
    }
    activeVerifier = new RecaptchaVerifier(firebaseAuth, containerId, {
      size: 'invisible',
    });
    const e164 = formatE164IndianPhone(phone);
    const confirmationResult = await signInWithPhoneNumber(firebaseAuth, e164, activeVerifier);
    return { ok: true, confirmationResult };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send Firebase Phone OTP.';
    return { ok: false, error: message };
  }
}

export async function verifyFirebasePhoneOtp(params: {
  confirmationResult: ConfirmationResult;
  otp: string;
  name?: string;
  email?: string;
  role: 'user' | 'admin';
}): Promise<{ ok: boolean; user?: AuthSession; error?: string }> {
  try {
    const cred = await params.confirmationResult.confirm(params.otp.trim());
    const phone = cred.user.phoneNumber || '';
    const email = params.email?.trim().toLowerCase() || '';
    const displayName =
      params.name?.trim() ||
      (params.role === 'admin' ? 'Debt Relief Counsel Admin' : 'Verified Borrower');
    const token = await cred.user.getIdToken();

    if (firestoreDb) {
      await setDoc(
        doc(firestoreDb, 'users', cred.user.uid),
        {
          uid: cred.user.uid,
          phone,
          ...(email ? { email } : {}),
          name: displayName,
          role: params.role,
          consent: createConsentRecord('Phone OTP Authentication'),
          lastLoginAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }

    const session: AuthSession = {
      uid: cred.user.uid,
      identifier: phone,
      phone,
      ...(email ? { email } : {}),
      name: displayName,
      role: params.role,
      token,
      provider: 'firebase-phone',
    };
    saveSession(session);
    void pingAccountActivity(session, false);
    return { ok: true, user: session };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Incorrect or expired Phone OTP.';
    return { ok: false, error: message };
  }
}

// --- SERVERLESS EMAIL / TWILIO OTP ---
export async function sendOtpRequest(
  identifier: string,
  role: 'user' | 'admin',
  name?: string,
  options?: { mode?: 'signin' | 'signup'; phone?: string }
) {
  try {
    const res = await fetch('/api/auth?action=send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier,
        role,
        name,
        ...(options?.mode ? { mode: options.mode } : {}),
        ...(options?.phone ? { phone: options.phone } : {}),
      }),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as {
        ok: boolean;
        code?: 'ACCOUNT_EXISTS' | 'ACCOUNT_NOT_FOUND';
        challengeToken?: string;
        deliveryMode?: string;
        accountExists?: boolean;
        knownName?: string;
        existingEmail?: string;
        error?: string;
      };
    }
  } catch {
    // Fallback only when running local Vite dev without serverless API
  }

  return {
    ok: false,
    error: 'OTP service is temporarily unavailable. Please try again on https://loanmukti.neeshant.in.',
  };
}

export async function verifyOtpRequest(params: {
  identifier: string;
  otp: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  approxDebt?: number;
  loanTypes?: string;
  harassmentActive?: boolean;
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
        isNewAccount?: boolean;
        user?: {
          identifier: string;
          name: string;
          email?: string;
          phone?: string;
          city?: string;
          approxDebt?: number;
          loanTypes?: string;
          harassmentActive?: boolean;
          role: 'user' | 'admin';
        };
        error?: string;
      };
      if (data.ok && data.user && data.token) {
        const emailVal =
          data.user.email ||
          params.email?.trim().toLowerCase() ||
          (data.user.identifier.includes('@') ? data.user.identifier : undefined);
        const phoneVal =
          data.user.phone ||
          params.phone?.trim() ||
          (!data.user.identifier.includes('@') ? data.user.identifier : undefined);
        const session: AuthSession = {
          ...data.user,
          ...(phoneVal ? { phone: phoneVal } : {}),
          ...(emailVal ? { email: emailVal } : {}),
          token: data.token,
          provider: 'otp-api',
        };
        saveSession(session);

        if (isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
          const safeId = data.user.identifier.replace(/[^a-zA-Z0-9]/g, '_');
          await setDoc(
            doc(firestoreDb, 'users', safeId),
            {
              identifier: data.user.identifier,
              ...(phoneVal ? { phone: phoneVal } : {}),
              ...(emailVal ? { email: emailVal } : {}),
              name: data.user.name,
              role: data.user.role,
              consent: createConsentRecord('OTP Authentication'),
              lastLoginAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => undefined);
        }
      }
      return data;
    }
  } catch {
    // ignore
  }

  return { ok: false, error: 'Unable to verify OTP with server.' };
}

function createLocalFallbackCaptcha(): {
  svgDataUri: string;
  expectedLocal: string;
} {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  const letters = code
    .split('')
    .map((ch, i) => {
      const x = 22 + i * 32;
      const y = 33 + Math.floor(Math.random() * 9 - 4);
      const rot = Math.floor(Math.random() * 32 - 16);
      const colors = ['#141414', '#1f3dff', '#0f5132', '#7c2d12'];
      return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="25" font-weight="800" fill="${colors[i % colors.length]}">${ch}</text>`;
    })
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="184" height="48" viewBox="0 0 184 48"><rect width="184" height="48" rx="10" fill="#fafaf9"/><path d="M8 18 Q 92 38 176 16" stroke="#1f3dff" stroke-width="1.6" stroke-opacity="0.35" fill="none"/><path d="M10 34 Q 96 10 174 30" stroke="#141414" stroke-width="1.3" stroke-opacity="0.28" fill="none"/>${letters}</svg>`;
  return {
    expectedLocal: code,
    svgDataUri: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
  };
}

export async function fetchAdminCaptcha(): Promise<{
  svgDataUri: string;
  challengeToken?: string;
  expectedLocal?: string;
}> {
  try {
    const res = await fetch('/api/auth?action=admin-captcha', { cache: 'no-store' });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as {
        ok: boolean;
        challengeToken?: string;
        svgDataUri?: string;
      };
      if (data.ok && data.challengeToken && data.svgDataUri) {
        return { challengeToken: data.challengeToken, svgDataUri: data.svgDataUri };
      }
    }
  } catch {
    // Fallback for local Vite preview without serverless API
  }
  return createLocalFallbackCaptcha();
}

export async function adminPasswordLogin(
  password: string,
  captcha?: { answer: string; challengeToken?: string; expectedLocal?: string }
): Promise<{
  ok: boolean;
  user?: AuthSession;
  error?: string;
}> {
  const cleanAnswer = (captcha?.answer || '').trim().toUpperCase();
  if (!cleanAnswer) {
    return { ok: false, error: 'Please enter the security CAPTCHA code.' };
  }

  try {
    if (captcha?.challengeToken) {
      const res = await fetch('/api/auth?action=admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          captchaAnswer: cleanAnswer,
          captchaToken: captcha.challengeToken,
        }),
      });
      if (res.headers.get('content-type')?.includes('application/json')) {
        const data = (await res.json()) as {
          ok: boolean;
          token?: string;
          user?: { identifier: string; name: string; role: 'user' | 'admin' };
          error?: string;
        };
        if (data.ok && data.user && data.token) {
          const session: AuthSession = {
            ...data.user,
            token: data.token,
            provider: 'otp-api',
          };
          saveAdminSession(session);
          void signOutClientAuthOnly();
          return { ok: true, user: session };
        }
        return { ok: false, error: data.error || 'Incorrect credentials.' };
      }
    }
  } catch {
    // Fallback for local Vite dev without serverless API
  }

  if (captcha?.expectedLocal && cleanAnswer !== captcha.expectedLocal.toUpperCase()) {
    return { ok: false, error: 'Incorrect security code. Please try again.' };
  }

  if (password === 'paras@2026') {
    const session: AuthSession = {
      identifier: 'admin@loanmukti.in',
      name: 'Paras Kumar (Admin)',
      role: 'admin',
      token: `local_admin_${Date.now()}`,
      provider: 'otp-api',
    };
    saveAdminSession(session);
    void signOutClientAuthOnly();
    void pingAccountActivity(session, false);
    return { ok: true, user: session };
  }
  return { ok: false, error: 'Incorrect admin password.' };
}

export async function pingAccountActivity(
  session: AuthSession,
  isPing = true
): Promise<void> {
  try {
    await fetch('/api/auth?action=record-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: JSON.stringify({
        identifier: session.identifier,
        name: session.name,
        email: session.email,
        phone: session.phone,
        role: session.role,
        provider: session.provider === 'firebase-phone' ? 'firebase-phone' : session.role === 'admin' ? 'admin-password' : 'otp-api',
        isPing,
      }),
    });
  } catch {
    // non-fatal telemetry ping
  }
}

export async function fetchAccountsList(): Promise<{
  ok: boolean;
  storageMode?: StorageBackendMode;
  totalAccounts?: number;
  activeNowCount?: number;
  accounts?: UserAccount[];
  error?: string;
}> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch('/api/auth?action=accounts', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as {
        ok: boolean;
        storageMode?: StorageBackendMode;
        totalAccounts?: number;
        activeNowCount?: number;
        accounts?: UserAccount[];
        error?: string;
      };
    }
  } catch {
    // ignore
  }
  return { ok: false, accounts: [] };
}

export async function deleteAccountRecord(identifier: string): Promise<{ ok: boolean }> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch(
      `/api/auth?action=accounts&identifier=${encodeURIComponent(identifier)}`,
      {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as { ok: boolean };
    }
  } catch {
    // ignore
  }
  return { ok: false };
}

// --- CASES PERSISTENCE (CLOUD FIRESTORE + SERVERLESS API + LOCAL MERGE) ---
export async function fetchCases(contact?: string, ownerUid?: string): Promise<DebtCase[]> {
  if ((contact || ownerUid) && isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
    try {
      const colRef = collection(firestoreDb, 'cases');
      const q = ownerUid
        ? query(colRef, where('ownerUid', '==', ownerUid))
        : contact
        ? query(colRef, where('contact', '==', contact))
        : query(colRef, orderBy('updatedAt', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as DebtCase);
      }
    } catch {
      // fall through to API
    }
  }

  try {
    const queryStr = contact ? `?contact=${encodeURIComponent(contact)}` : '';
    const token = contact ? getClientAuthToken() || getAdminAuthToken() : getAdminAuthToken();
    const res = await fetch(`/api/cases${queryStr}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as {
        ok: boolean;
        storageMode?: StorageBackendMode;
        cases?: DebtCase[];
      };
      if (data.ok && data.cases) {
        const localAll = getLocalCases();
        if (data.storageMode === 'memory-ephemeral') {
          const mergedMap = new Map<string, DebtCase>();
          localAll.forEach((c) => mergedMap.set(c.id, c));
          data.cases.forEach((c) => {
            const existing = mergedMap.get(c.id);
            if (!existing || (c.updatedAt || '') >= (existing.updatedAt || '')) {
              mergedMap.set(c.id, c);
            }
          });
          const merged = Array.from(mergedMap.values()).sort((a, b) =>
            (b.updatedAt || '').localeCompare(a.updatedAt || '')
          );
          if (!contact) setLocalCases(merged);
          return contact
            ? merged.filter(
                (c) =>
                  c.contact.toLowerCase() === contact.toLowerCase() ||
                  c.email?.toLowerCase() === contact.toLowerCase() ||
                  c.phone?.toLowerCase() === contact.toLowerCase()
              )
            : merged;
        }
        if (!contact) setLocalCases(data.cases);
        return data.cases;
      }
    }
  } catch {
    // Fallback to localStorage
  }

  const all = getLocalCases();
  return contact
    ? all.filter(
        (c) =>
          c.contact.toLowerCase() === contact.toLowerCase() ||
          c.email?.toLowerCase() === contact.toLowerCase() ||
          c.phone?.toLowerCase() === contact.toLowerCase()
      )
    : all;
}

export async function createCaseRequest(input: {
  ownerUid?: string;
  borrowerName: string;
  contact: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  city: string;
  profession?: string;
  recoveryHarassment?: 'Yes' | 'No';
  queries?: string;
  debtAmount: number;
  missedEmis: number;
  loanTypes: string;
  lenders?: string;
  monthlyIncome?: number;
  settlementBudget?: number;
  cibilScore?: number;
  hardshipReason?: string;
  harassmentNotes?: string;
  rbiTicketId?: string;
  assignedCounselor?: string;
  nextActionDate?: string;
  nextActionTitle?: string;
  documentsStatus?: string;
  otsTarget?: number;
  counselorNote?: string;
}): Promise<{ ok: boolean; caseItem?: DebtCase; emailSent?: boolean; error?: string }> {
  const newCase: DebtCase = {
    id: `LM-${Math.floor(9050 + Math.random() * 900)}`,
    ...(input.ownerUid ? { ownerUid: input.ownerUid } : {}),
    borrowerName: input.borrowerName,
    contact: input.contact,
    ...(input.email ? { email: input.email } : {}),
    ...(input.phone ? { phone: input.phone } : {}),
    ...(input.alternatePhone ? { alternatePhone: input.alternatePhone } : {}),
    city: input.city || 'India',
    ...(input.profession ? { profession: input.profession } : {}),
    ...(input.recoveryHarassment ? { recoveryHarassment: input.recoveryHarassment } : {}),
    ...(input.queries ? { queries: input.queries } : {}),
    debtAmount: input.debtAmount,
    missedEmis: input.missedEmis,
    loanTypes: input.loanTypes,
    ...(input.lenders ? { lenders: input.lenders } : {}),
    ...(input.monthlyIncome !== undefined ? { monthlyIncome: input.monthlyIncome } : {}),
    ...(input.settlementBudget !== undefined ? { settlementBudget: input.settlementBudget } : {}),
    ...(input.cibilScore !== undefined ? { cibilScore: input.cibilScore } : {}),
    ...(input.hardshipReason ? { hardshipReason: input.hardshipReason } : {}),
    ...(input.harassmentNotes ? { harassmentNotes: input.harassmentNotes } : {}),
    ...(input.rbiTicketId ? { rbiTicketId: input.rbiTicketId } : {}),
    assignedCounselor: input.assignedCounselor || 'Paras Kumar (Senior Advisor)',
    ...(input.nextActionDate ? { nextActionDate: input.nextActionDate } : {}),
    ...(input.nextActionTitle ? { nextActionTitle: input.nextActionTitle } : {}),
    documentsStatus: input.documentsStatus || 'Pending Document Audit',
    stageIndex: 0,
    status: 'NEW',
    priority:
      input.recoveryHarassment === 'Yes' || input.missedEmis >= 2 || input.debtAmount >= 500000
        ? 'HOT'
        : 'WARM',
    otsTarget: input.otsTarget ?? Math.round(input.debtAmount * 0.48),
    savedSoFar: 0,
    counselorNote: input.counselorNote || 'New case enrolled via portal. Initial review queued.',
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
    try {
      await setDoc(doc(firestoreDb, 'cases', newCase.id), {
        ...newCase,
        consent: createConsentRecord('Debt Relief Case Enrollment'),
      });
    } catch {
      // continue to API / local persistence
    }
  }

  try {
    const token = getAdminAuthToken() || getClientAuthToken();
    const res = await fetch('/api/cases', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      const apiRes = (await res.json()) as {
        ok: boolean;
        caseItem?: DebtCase;
        emailSent?: boolean;
        error?: string;
      };
      if (apiRes.ok) {
        const finalCase = apiRes.caseItem || newCase;
        const local = getLocalCases();
        if (!local.some((c) => c.id === finalCase.id)) {
          setLocalCases([finalCase, ...local]);
        }
        return { ok: true, caseItem: finalCase, emailSent: apiRes.emailSent };
      }
    }
  } catch {
    // Fallback to localStorage
  }

  const updated = [newCase, ...getLocalCases()];
  setLocalCases(updated);
  return { ok: true, caseItem: newCase };
}

export async function updateCaseRequest(
  input: { id: string } & Partial<Omit<DebtCase, 'id' | 'updatedAt'>>,
  authScope: 'user' | 'admin' = 'user'
): Promise<{ ok: boolean; caseItem?: DebtCase; error?: string }> {
  const updatedAt = new Date().toISOString();
  const { id, ...fields } = input;

  if (authScope === 'user' && isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
    try {
      await updateDoc(doc(firestoreDb, 'cases', id), {
        ...fields,
        updatedAt,
      });
    } catch {
      // fall through
    }
  }

  try {
    const token = authScope === 'admin' ? getAdminAuthToken() : getClientAuthToken();
    const res = await fetch('/api/cases', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      const apiRes = (await res.json()) as { ok: boolean; caseItem?: DebtCase; error?: string };
      if (apiRes.ok && apiRes.caseItem) {
        const local = getLocalCases();
        setLocalCases(local.map((c) => (c.id === id ? apiRes.caseItem! : c)));
      }
      return apiRes;
    }
  } catch {
    // Fallback to localStorage
  }

  const all = getLocalCases();
  const idx = all.findIndex((c) => c.id === id);
  if (idx === -1) return { ok: false, error: 'Case not found.' };

  const updatedCase: DebtCase = {
    ...all[idx],
    ...fields,
    updatedAt,
  };
  all[idx] = updatedCase;
  setLocalCases(all);
  return { ok: true, caseItem: updatedCase };
}

export async function deleteCaseRequest(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch(`/api/cases?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      const resJson = (await res.json()) as { ok: boolean; error?: string };
      if (resJson.ok) {
        setLocalCases(getLocalCases().filter((c) => c.id !== id));
      }
      return resJson;
    }
  } catch {
    // Fallback to localStorage
  }
  const next = getLocalCases().filter((c) => c.id !== id);
  setLocalCases(next);
  return { ok: true };
}

// --- CASE COUNSELOR CHAT (BACKEND API + CLOUD FIRESTORE + LOCAL FALLBACK) ---
export async function fetchCaseMessages(caseId: string): Promise<CaseMessage[]> {
  let localMessages: CaseMessage[] = [];
  try {
    const raw = localStorage.getItem(`${LOCAL_CHAT_KEY}_${caseId}`);
    if (raw) localMessages = JSON.parse(raw) as CaseMessage[];
  } catch {
    // ignore
  }

  try {
    const token = getAdminAuthToken() || getClientAuthToken();
    const res = await fetch(`/api/cases?action=messages&caseId=${encodeURIComponent(caseId)}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as { ok: boolean; messages?: CaseMessage[] };
      if (data.ok && data.messages) {
        const mergedMap = new Map<string, CaseMessage>();
        localMessages.forEach((m) => mergedMap.set(m.id, m));
        data.messages.forEach((m) => mergedMap.set(m.id, m));
        const merged = Array.from(mergedMap.values()).sort((a, b) =>
          (a.createdAt || '').localeCompare(b.createdAt || '')
        );
        try {
          localStorage.setItem(`${LOCAL_CHAT_KEY}_${caseId}`, JSON.stringify(merged));
        } catch {
          // ignore
        }
        return merged;
      }
    }
  } catch {
    // fall through
  }

  if (isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
    try {
      const q = query(
        collection(firestoreDb, 'cases', caseId, 'messages'),
        orderBy('createdAt', 'asc')
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as CaseMessage);
      }
    } catch {
      // fall through
    }
  }

  if (localMessages.length > 0) return localMessages;

  return [
    {
      id: 'welcome-msg',
      sender: 'counselor',
      senderName: 'Debt Relief Counsel Legal Desk',
      text: 'Welcome to your encrypted case room. Share any recovery call details, demand notices, or settlement questions here.',
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function sendCaseMessage(
  caseId: string,
  senderName: string,
  text: string,
  sender: 'user' | 'counselor' = 'user'
): Promise<CaseMessage> {
  let savedMsg: CaseMessage = {
    id: `msg-${Date.now()}`,
    sender,
    senderName,
    text,
    createdAt: new Date().toISOString(),
  };

  try {
    const token = sender === 'counselor' ? getAdminAuthToken() : getClientAuthToken();
    const res = await fetch(`/api/cases?action=messages&caseId=${encodeURIComponent(caseId)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ senderName, text, sender }),
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as { ok: boolean; message?: CaseMessage };
      if (data.ok && data.message) {
        savedMsg = data.message;
      }
    }
  } catch {
    // fall through
  }

  if (isFirebaseConfigured && firestoreDb && firebaseAuth?.currentUser) {
    try {
      await setDoc(doc(firestoreDb, 'cases', caseId, 'messages', savedMsg.id), savedMsg);
    } catch {
      // ignore
    }
  }

  try {
    const raw = localStorage.getItem(`${LOCAL_CHAT_KEY}_${caseId}`);
    const existing = raw ? (JSON.parse(raw) as CaseMessage[]) : [];
    const next = existing.some((m) => m.id === savedMsg.id) ? existing : [...existing, savedMsg];
    localStorage.setItem(`${LOCAL_CHAT_KEY}_${caseId}`, JSON.stringify(next));
  } catch {
    // ignore
  }
  return savedMsg;
}

export async function fetchAllChats(): Promise<{
  ok: boolean;
  storageMode?: StorageBackendMode;
  threads: ChatThreadSummary[];
  aiChats: AiChatSessionRecord[];
}> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch('/api/cases?action=all-chats', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as {
        ok: boolean;
        storageMode?: StorageBackendMode;
        threads: ChatThreadSummary[];
        aiChats: AiChatSessionRecord[];
      };
    }
  } catch {
    // fallback
  }
  return { ok: false, threads: [], aiChats: [] };
}

export async function fetchAiChatHistory(visitorKey: string): Promise<AiChatEntry[]> {
  try {
    const res = await fetch(`/api/cases?action=ai-chat&visitorKey=${encodeURIComponent(visitorKey)}`);
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = (await res.json()) as { ok: boolean; messages?: AiChatEntry[] };
      if (data.ok && data.messages && data.messages.length > 0) {
        return data.messages;
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export async function saveAiChatHistory(params: {
  visitorKey: string;
  userName: string;
  identifier: string;
  messages: AiChatEntry[];
}): Promise<void> {
  try {
    await fetch('/api/cases?action=ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    // ignore
  }
}

export async function exportBackendBackup(): Promise<Record<string, unknown> | null> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch('/api/cases?action=export-backup', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as Record<string, unknown>;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function importBackendBackup(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; storageMode?: StorageBackendMode; error?: string }> {
  try {
    const token = getAdminAuthToken();
    const res = await fetch('/api/cases?action=import-backup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    if (res.headers.get('content-type')?.includes('application/json')) {
      return (await res.json()) as {
        ok: boolean;
        storageMode?: StorageBackendMode;
        error?: string;
      };
    }
  } catch {
    // ignore
  }
  return { ok: false, error: 'Import failed.' };
}
