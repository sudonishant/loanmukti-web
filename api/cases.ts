import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';
import { dbGetJson, dbSetJson, getStorageMode } from './_db.js';

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  process.env.VITE_AUTH_SECRET ||
  'loanmukti-preview-hmac-secret-2026';

interface VerifiedToken {
  identifier: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  exp: number;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizePhone10(value?: string): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function tokenMatchesContact(token: VerifiedToken, value?: string): boolean {
  if (!value) return false;
  const target = value.trim().toLowerCase();
  if (!target) return false;
  const candidates = [token.identifier, token.email, token.phone]
    .filter((v): v is string => Boolean(v))
    .map((v) => v.trim().toLowerCase());
  if (candidates.includes(target)) return true;

  const target10 = normalizePhone10(target);
  if (target10.length === 10) {
    return candidates.some((c) => normalizePhone10(c) === target10);
  }
  return false;
}

function tokenOwnsCase(token: VerifiedToken, c: DebtCase): boolean {
  return (
    tokenMatchesContact(token, c.contact) ||
    tokenMatchesContact(token, c.email) ||
    tokenMatchesContact(token, c.phone)
  );
}

function verifyBearerToken(req: IncomingMessage): VerifiedToken | null {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as VerifiedToken;
    if (typeof payload.exp !== 'number' || Date.now() >= payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function verifyAdminHeader(req: IncomingMessage): boolean {
  const payload = verifyBearerToken(req);
  return payload?.role === 'admin';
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

const DEFAULT_CASES: DebtCase[] = [
  {
    id: 'LM-9041',
    borrowerName: 'Amit Sharma',
    contact: '+91 98201 44210',
    phone: '+91 98201 44210',
    email: 'amit.sharma@example.in',
    city: 'Mumbai',
    debtAmount: 850000,
    missedEmis: 3,
    loanTypes: '3 Credit Cards · 1 Personal Loan',
    lenders: 'HDFC Bank, Axis Bank, SBI Card',
    monthlyIncome: 62000,
    settlementBudget: 400000,
    cibilScore: 615,
    hardshipReason: 'Salary reduction & medical expenses',
    harassmentNotes: 'Third-party agency called office landline twice; call recording attached.',
    rbiTicketId: 'RBI-CMS-2026-44109',
    assignedCounselor: 'Paras Kumar (Senior Advisor)',
    nextActionDate: '2026-12-10',
    nextActionTitle: 'Review HDFC OTS counter-offer (48%)',
    documentsStatus: 'PAN Masked · CIBIL Audited · Agreement Signed',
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
    email: 'priya.nair@gmail.com',
    city: 'Bengaluru',
    debtAmount: 1420000,
    missedEmis: 4,
    loanTypes: 'Personal Loan · Instant Apps',
    lenders: 'ICICI Bank, Bajaj Finserv, KreditBee',
    monthlyIncome: 85000,
    settlementBudget: 650000,
    cibilScore: 590,
    hardshipReason: 'Layoff in tech restructuring',
    harassmentNotes: 'Instant app agents threatened WhatsApp contacts; cyber complaint drafted.',
    rbiTicketId: 'RBI-CMS-2026-29182',
    assignedCounselor: 'Paras Kumar (Senior Advisor)',
    nextActionDate: '2026-12-09',
    nextActionTitle: 'Follow up on RBI Ombudsman Escalation',
    documentsStatus: 'PAN Masked · Call Logs Uploaded',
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
    phone: '+91 97112 88304',
    city: 'Delhi NCR',
    debtAmount: 480000,
    missedEmis: 1,
    loanTypes: '2 Credit Cards',
    lenders: 'Kotak Mahindra, IndusInd',
    monthlyIncome: 48000,
    settlementBudget: 230000,
    cibilScore: 665,
    hardshipReason: 'Temporary business cashflow dip',
    harassmentNotes: 'No harassment reported yet; preventive shield active.',
    rbiTicketId: 'Pending Filing',
    assignedCounselor: 'Debt Relief Counsel Intake Desk',
    nextActionDate: '2026-12-12',
    nextActionTitle: 'Send formal hardship & restructuring notice',
    documentsStatus: 'CIBIL PDF Audited · Agreement Signed',
    stageIndex: 1,
    status: 'NEW',
    priority: 'WARM',
    otsTarget: 240000,
    savedSoFar: 60000,
    counselorNote: 'CIBIL PDF audited; onboarding agreement signed.',
    updatedAt: '2026-12-06T15:05:00Z',
  },
];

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

const CASES_KEY = 'loanmukti_cases';
const CHAT_IDS_KEY = 'loanmukti_chat_ids';
const AI_CHATS_KEY = 'loanmukti_ai_chats';
const ACCOUNTS_KEY = 'loanmukti_accounts';

function defaultWelcomeMessage(): CaseMessage {
  return {
    id: 'welcome-msg',
    sender: 'counselor',
    senderName: 'Debt Relief Counsel Legal Desk',
    text: 'Welcome to your encrypted case room. Share any recovery call details, demand notices, or settlement questions here.',
    createdAt: new Date().toISOString(),
  };
}

async function loadCases(): Promise<DebtCase[]> {
  return dbGetJson<DebtCase[]>(CASES_KEY, DEFAULT_CASES);
}

async function saveCases(cases: DebtCase[]): Promise<void> {
  await dbSetJson(CASES_KEY, cases);
}

async function loadMessages(caseId: string): Promise<CaseMessage[]> {
  return dbGetJson<CaseMessage[]>(`loanmukti_chat_${caseId}`, [defaultWelcomeMessage()]);
}

async function saveMessages(caseId: string, messages: CaseMessage[]): Promise<void> {
  await dbSetJson(`loanmukti_chat_${caseId}`, messages);
  const existingIds = await dbGetJson<string[]>(CHAT_IDS_KEY, []);
  if (!existingIds.includes(caseId)) {
    await dbSetJson(CHAT_IDS_KEY, [caseId, ...existingIds]);
  }
}

async function sendCaseReceiptEmail(caseItem: DebtCase): Promise<boolean> {
  const recipient = (caseItem.email || (caseItem.contact.includes('@') ? caseItem.contact : '')).trim();
  if (!recipient || !recipient.includes('@')) return false;

  const safeName = escapeHtml(caseItem.borrowerName);
  const safeStatus = escapeHtml(caseItem.status);
  const subject = `Debt Relief Counsel Case Confirmation: #${caseItem.id}`;
  const text = `Hi ${caseItem.borrowerName},\n\nYour debt relief case has been registered with Debt Relief Counsel.\n\nCase ID: #${caseItem.id}\nTotal Debt: INR ${caseItem.debtAmount.toLocaleString('en-IN')}\nEstimated OTS Target: INR ${caseItem.otsTarget.toLocaleString('en-IN')}\nStatus: ${caseItem.status}\n\nYou can track updates and chat with your advisor in the Borrower Portal.\n\nRegards,\nDebt Relief Counsel Team`;
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:20px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#141414;">
    <div style="max-width:500px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:10px;">
      <p style="margin:0 0 10px;font-size:16px;font-weight:700;color:#141414;">Case Registration Confirmed</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#333333;">Hi ${safeName}, your case has been registered.</p>
      <table width="100%" cellpadding="6" cellspacing="0" style="background:#f8f9fa;border:1px solid #e5e5e5;border-radius:8px;font-size:13px;margin-bottom:16px;">
        <tr><td style="color:#666666;">Case ID</td><td style="font-weight:700;text-align:right;">#${escapeHtml(caseItem.id)}</td></tr>
        <tr><td style="color:#666666;">Enrolled Debt</td><td style="font-weight:700;text-align:right;">₹${caseItem.debtAmount.toLocaleString('en-IN')}</td></tr>
        <tr><td style="color:#666666;">Estimated OTS Target</td><td style="font-weight:700;text-align:right;color:#1aa451;">₹${caseItem.otsTarget.toLocaleString('en-IN')}</td></tr>
        <tr><td style="color:#666666;">Current Status</td><td style="font-weight:700;text-align:right;">${safeStatus}</td></tr>
      </table>
      <p style="margin:0;font-size:12px;color:#555555;">
        Sign in to your Debt Relief Counsel Borrower Portal anytime to view timeline updates and message your advisor.
      </p>
    </div>
  </body>
</html>`;

  const resendKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM;
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (resendKey && resendFrom) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [recipient],
          subject,
          text,
          html,
          headers: { 'X-Entity-Ref-ID': crypto.randomUUID() },
        }),
      });
      return r.ok;
    } catch {
      return false;
    }
  }

  if (smtpUser && smtpPass) {
    try {
      const transporter = smtpHost
        ? nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass.replace(/\s+/g, '') },
          })
        : nodemailer.createTransport({
            service: 'gmail',
            auth: { user: smtpUser, pass: smtpPass.replace(/\s+/g, '') },
          });
      await transporter.sendMail({
        from: `"Debt Relief Counsel Desk" <${smtpUser}>`,
        replyTo: smtpUser,
        to: recipient,
        subject,
        text,
        html,
        headers: {
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'OOF, AutoReply',
          'X-Entity-Ref-ID': crypto.randomUUID(),
        },
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/', 'http://localhost');
  const action = url.searchParams.get('action') || '';

  if (action === 'health') {
    return sendJson(res, 200, {
      ok: true,
      storageMode: getStorageMode(),
      timestamp: new Date().toISOString(),
    });
  }

  if (action === 'all-chats') {
    if (!verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    const allCases = await loadCases();
    const extraChatIds = await dbGetJson<string[]>(CHAT_IDS_KEY, []);
    const mergedIds = Array.from(new Set([...allCases.map((c) => c.id), ...extraChatIds]));
    const threads = await Promise.all(
      mergedIds.map(async (cid) => {
        const msgs = await loadMessages(cid);
        const linked = allCases.find((c) => c.id === cid);
        return {
          caseId: cid,
          borrowerName: linked?.borrowerName || cid,
          contact: linked?.contact || '',
          status: linked?.status || 'NEW',
          messageCount: msgs.length,
          lastMessage: msgs[msgs.length - 1] || null,
          messages: msgs,
        };
      })
    );
    const aiMap = await dbGetJson<Record<string, AiChatSessionRecord>>(AI_CHATS_KEY, {});
    const aiChats = Object.values(aiMap).sort((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || '')
    );
    return sendJson(res, 200, {
      ok: true,
      storageMode: getStorageMode(),
      threads,
      aiChats,
    });
  }

  if (action === 'ai-chat') {
    if (req.method === 'GET') {
      const visitorKey = url.searchParams.get('visitorKey')?.trim() || '';
      const aiMap = await dbGetJson<Record<string, AiChatSessionRecord>>(AI_CHATS_KEY, {});
      if (visitorKey) {
        return sendJson(res, 200, {
          ok: true,
          session: aiMap[visitorKey] || null,
          messages: aiMap[visitorKey]?.messages || [],
        });
      }
      if (!verifyAdminHeader(req)) {
        return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
      }
      return sendJson(res, 200, {
        ok: true,
        aiChats: Object.values(aiMap),
      });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const visitorKey = String(body.visitorKey || '').trim().slice(0, 120);
      const userName = String(body.userName || 'Visitor').trim().slice(0, 60);
      const identifier = String(body.identifier || visitorKey).trim().slice(0, 100);
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      if (!visitorKey) {
        return sendJson(res, 400, { ok: false, error: 'visitorKey is required.' });
      }
      const messages: AiChatEntry[] = rawMessages
        .slice(-100)
        .map((m) => {
          const item = m as Partial<AiChatEntry>;
          return {
            id: String(item.id || `ai-${Date.now()}`),
            role: item.role === 'user' ? ('user' as const) : ('assistant' as const),
            text: String(item.text || '').slice(0, 3000),
            createdAt: String(item.createdAt || new Date().toISOString()),
          };
        });
      const aiMap = await dbGetJson<Record<string, AiChatSessionRecord>>(AI_CHATS_KEY, {});
      aiMap[visitorKey] = {
        visitorKey,
        userName,
        identifier,
        updatedAt: new Date().toISOString(),
        messages,
      };
      await dbSetJson(AI_CHATS_KEY, aiMap);
      return sendJson(res, 200, { ok: true, savedCount: messages.length });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (action === 'export-backup') {
    if (!verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    const allCases = await loadCases();
    const extraChatIds = await dbGetJson<string[]>(CHAT_IDS_KEY, []);
    const mergedIds = Array.from(new Set([...allCases.map((c) => c.id), ...extraChatIds]));
    const chats: Record<string, CaseMessage[]> = {};
    for (const cid of mergedIds) {
      chats[cid] = await loadMessages(cid);
    }
    const accounts = await dbGetJson<unknown[]>(ACCOUNTS_KEY, []);
    const aiChats = await dbGetJson<Record<string, AiChatSessionRecord>>(AI_CHATS_KEY, {});
    return sendJson(res, 200, {
      ok: true,
      exportedAt: new Date().toISOString(),
      storageMode: getStorageMode(),
      cases: allCases,
      accounts,
      chats,
      aiChats,
    });
  }

  if (action === 'import-backup') {
    if (req.method !== 'POST' || !verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin POST authorization required.' });
    }
    const body = await readBody(req);
    if (Array.isArray(body.cases)) {
      await saveCases(body.cases as DebtCase[]);
    }
    if (Array.isArray(body.accounts)) {
      await dbSetJson(ACCOUNTS_KEY, body.accounts);
    }
    if (body.chats && typeof body.chats === 'object') {
      const chatEntries = Object.entries(body.chats as Record<string, CaseMessage[]>);
      for (const [cid, msgs] of chatEntries) {
        if (Array.isArray(msgs)) {
          await saveMessages(cid, msgs);
        }
      }
    }
    if (body.aiChats && typeof body.aiChats === 'object') {
      await dbSetJson(AI_CHATS_KEY, body.aiChats);
    }
    return sendJson(res, 200, { ok: true, storageMode: getStorageMode() });
  }

  if (action === 'messages') {
    const caseId = url.searchParams.get('caseId')?.trim() || '';
    if (!caseId) {
      return sendJson(res, 400, { ok: false, error: 'caseId is required.' });
    }

    const isAdmin = verifyAdminHeader(req);
    const userToken = verifyBearerToken(req);
    const allCasesForAuth = await loadCases();
    const targetCase = allCasesForAuth.find((c) => c.id === caseId);
    const expectedDirectId = userToken
      ? `USER-${userToken.identifier.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24)}`
      : '';
    const isAuthorized =
      isAdmin ||
      (Boolean(userToken) &&
        ((targetCase && tokenOwnsCase(userToken!, targetCase)) ||
          (expectedDirectId && caseId === expectedDirectId)));

    if (!isAuthorized) {
      return sendJson(res, 401, { ok: false, error: 'Authorization required for case messages.' });
    }

    if (req.method === 'GET') {
      const list = await loadMessages(caseId);
      return sendJson(res, 200, { ok: true, messages: list });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const text = String(body.text || '').trim().slice(0, 2000);
      if (!text) {
        return sendJson(res, 400, { ok: false, error: 'Message text is required.' });
      }

      const requestedCounselor = body.sender === 'counselor' || body.sender === 'admin';
      const sender: 'user' | 'counselor' = isAdmin && requestedCounselor ? 'counselor' : 'user';
      const senderName = String(
        body.senderName || (sender === 'counselor' ? 'Paras Kumar (Admin)' : 'Borrower')
      )
        .trim()
        .slice(0, 60);

      const msg: CaseMessage = {
        id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        sender,
        senderName,
        text,
        createdAt: new Date().toISOString(),
      };

      const existing = await loadMessages(caseId);
      const next = [...existing, msg];
      await saveMessages(caseId, next);
      return sendJson(res, 201, { ok: true, message: msg });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const cases = await loadCases();

  if (req.method === 'GET') {
    const contact = url.searchParams.get('contact')?.trim().toLowerCase();
    const isAdmin = verifyAdminHeader(req);
    const userToken = verifyBearerToken(req);
    const storageMode = getStorageMode();

    if (contact) {
      if (!isAdmin && (!userToken || !tokenMatchesContact(userToken, contact))) {
        return sendJson(res, 401, { ok: false, error: 'Authorization required for this account.' });
      }
      const matched = cases.filter((c) => {
        if (isAdmin) {
          return (
            c.contact.toLowerCase() === contact ||
            (c.email && c.email.toLowerCase() === contact) ||
            (c.phone && c.phone.toLowerCase() === contact)
          );
        }
        return userToken ? tokenOwnsCase(userToken, c) : false;
      });
      return sendJson(res, 200, { ok: true, storageMode, cases: matched });
    }

    if (!isAdmin) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    return sendJson(res, 200, { ok: true, storageMode, cases });
  }

  if (req.method === 'POST') {
    const isAdmin = verifyAdminHeader(req);
    const userToken = verifyBearerToken(req);
    if (!isAdmin && !userToken) {
      return sendJson(res, 401, { ok: false, error: 'Sign in with OTP before enrolling a case.' });
    }
    const body = await readBody(req);
    const borrowerName = String(body.borrowerName || '').trim().slice(0, 60);
    const contact = String(body.contact || '').trim().slice(0, 80);
    const email = body.email ? String(body.email).trim().slice(0, 80) : undefined;
    const phone = body.phone ? String(body.phone).trim().slice(0, 30) : undefined;
    const alternatePhone = body.alternatePhone
      ? String(body.alternatePhone).trim().slice(0, 30)
      : undefined;
    const city = String(body.city || 'India').trim().slice(0, 40);
    const profession = body.profession ? String(body.profession).trim().slice(0, 80) : undefined;
    const recoveryHarassment =
      body.recoveryHarassment === 'Yes' || body.recoveryHarassment === 'No'
        ? body.recoveryHarassment
        : undefined;
    const queries = body.queries ? String(body.queries).trim().slice(0, 500) : undefined;
    const debtAmount = Math.max(50000, Number(body.debtAmount || 500000));
    const missedEmis = Math.max(0, Number(body.missedEmis || 0));
    const loanTypes = String(body.loanTypes || 'Unsecured Loans').trim().slice(0, 120);
    const lenders = body.lenders ? String(body.lenders).trim().slice(0, 200) : undefined;
    const monthlyIncome = body.monthlyIncome ? Math.max(0, Number(body.monthlyIncome)) : undefined;
    const settlementBudget = body.settlementBudget
      ? Math.max(0, Number(body.settlementBudget))
      : undefined;
    const cibilScore = body.cibilScore ? Math.min(900, Math.max(300, Number(body.cibilScore))) : undefined;
    const hardshipReason = body.hardshipReason
      ? String(body.hardshipReason).trim().slice(0, 240)
      : undefined;
    const harassmentNotes = body.harassmentNotes
      ? String(body.harassmentNotes).trim().slice(0, 400)
      : undefined;
    const assignedCounselor = body.assignedCounselor
      ? String(body.assignedCounselor).trim().slice(0, 80)
      : 'Paras Kumar (Senior Advisor)';
    const rbiTicketId = body.rbiTicketId ? String(body.rbiTicketId).trim().slice(0, 60) : undefined;
    const nextActionDate = body.nextActionDate ? String(body.nextActionDate).trim().slice(0, 30) : undefined;
    const nextActionTitle = body.nextActionTitle ? String(body.nextActionTitle).trim().slice(0, 140) : undefined;
    const documentsStatus = body.documentsStatus
      ? String(body.documentsStatus).trim().slice(0, 160)
      : 'Pending Document Audit';

    if (!borrowerName || !contact) {
      return sendJson(res, 400, { ok: false, error: 'Name and contact are required.' });
    }

    const otsTarget =
      body.otsTarget !== undefined
        ? Math.max(0, Number(body.otsTarget))
        : Math.round(debtAmount * 0.48);

    let generatedId = `LM-${crypto.randomInt(10000, 99999)}`;
    while (cases.some((c) => c.id === generatedId)) {
      generatedId = `LM-${crypto.randomInt(10000, 99999)}`;
    }

    const newCase: DebtCase = {
      id: generatedId,
      ...(body.ownerUid ? { ownerUid: String(body.ownerUid).slice(0, 80) } : {}),
      borrowerName,
      contact,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      ...(alternatePhone ? { alternatePhone } : {}),
      city,
      ...(profession ? { profession } : {}),
      ...(recoveryHarassment ? { recoveryHarassment } : {}),
      ...(queries ? { queries } : {}),
      debtAmount,
      missedEmis,
      loanTypes,
      ...(lenders ? { lenders } : {}),
      ...(monthlyIncome !== undefined ? { monthlyIncome } : {}),
      ...(settlementBudget !== undefined ? { settlementBudget } : {}),
      ...(cibilScore !== undefined ? { cibilScore } : {}),
      ...(hardshipReason ? { hardshipReason } : {}),
      ...(harassmentNotes ? { harassmentNotes } : {}),
      ...(rbiTicketId ? { rbiTicketId } : {}),
      assignedCounselor,
      ...(nextActionDate ? { nextActionDate } : {}),
      ...(nextActionTitle ? { nextActionTitle } : {}),
      documentsStatus,
      stageIndex: 0,
      status: 'NEW',
      priority: recoveryHarassment === 'Yes' || missedEmis >= 2 || debtAmount >= 500000 ? 'HOT' : 'WARM',
      otsTarget,
      savedSoFar: 0,
      counselorNote: body.counselorNote
        ? String(body.counselorNote).trim().slice(0, 500)
        : 'New case enrolled via portal. Initial review queued.',
      updatedAt: new Date().toISOString(),
    };

    const updated = [newCase, ...cases];
    await saveCases(updated);
    const emailSent = await sendCaseReceiptEmail(newCase);
    return sendJson(res, 201, { ok: true, caseItem: newCase, emailSent });
  }

  if (req.method === 'PATCH') {
    const isAdmin = verifyAdminHeader(req);
    const userToken = verifyBearerToken(req);
    const body = await readBody(req);
    const id = String(body.id || '');
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { ok: false, error: 'Case not found.' });
    }

    const existing = cases[idx];
    const isOwner = Boolean(userToken) && tokenOwnsCase(userToken!, existing);

    if (!isAdmin && !isOwner) {
      return sendJson(res, 401, { ok: false, error: 'Authorization required to update this case.' });
    }

    const updatedCase: DebtCase = {
      ...existing,
      // Borrower + Admin editable profile & hardship fields
      ...(body.borrowerName !== undefined
        ? { borrowerName: String(body.borrowerName).trim().slice(0, 60) }
        : {}),
      ...(body.city !== undefined ? { city: String(body.city).trim().slice(0, 40) } : {}),
      ...(body.email !== undefined ? { email: String(body.email).trim().slice(0, 80) } : {}),
      ...(body.phone !== undefined ? { phone: String(body.phone).trim().slice(0, 30) } : {}),
      ...(body.alternatePhone !== undefined
        ? { alternatePhone: String(body.alternatePhone).trim().slice(0, 30) }
        : {}),
      ...(body.profession !== undefined
        ? { profession: String(body.profession).trim().slice(0, 80) }
        : {}),
      ...(body.recoveryHarassment === 'Yes' || body.recoveryHarassment === 'No'
        ? { recoveryHarassment: body.recoveryHarassment }
        : {}),
      ...(body.queries !== undefined ? { queries: String(body.queries).trim().slice(0, 500) } : {}),
      ...(body.debtAmount !== undefined
        ? { debtAmount: Math.max(50000, Number(body.debtAmount)) }
        : {}),
      ...(body.missedEmis !== undefined
        ? { missedEmis: Math.max(0, Number(body.missedEmis)) }
        : {}),
      ...(body.loanTypes !== undefined
        ? { loanTypes: String(body.loanTypes).trim().slice(0, 120) }
        : {}),
      ...(body.lenders !== undefined ? { lenders: String(body.lenders).trim().slice(0, 200) } : {}),
      ...(body.monthlyIncome !== undefined
        ? { monthlyIncome: Math.max(0, Number(body.monthlyIncome)) }
        : {}),
      ...(body.settlementBudget !== undefined
        ? { settlementBudget: Math.max(0, Number(body.settlementBudget)) }
        : {}),
      ...(body.cibilScore !== undefined
        ? { cibilScore: Math.min(900, Math.max(300, Number(body.cibilScore))) }
        : {}),
      ...(body.hardshipReason !== undefined
        ? { hardshipReason: String(body.hardshipReason).trim().slice(0, 240) }
        : {}),
      ...(body.harassmentNotes !== undefined
        ? { harassmentNotes: String(body.harassmentNotes).trim().slice(0, 400) }
        : {}),
      ...(body.documentsStatus !== undefined
        ? { documentsStatus: String(body.documentsStatus).trim().slice(0, 160) }
        : {}),
      // Admin-only operational fields
      ...(isAdmin && body.contact !== undefined
        ? { contact: String(body.contact).trim().slice(0, 80) }
        : {}),
      ...(isAdmin && body.priority !== undefined && (body.priority === 'HOT' || body.priority === 'WARM')
        ? { priority: body.priority }
        : {}),
      ...(isAdmin && body.otsTarget !== undefined
        ? { otsTarget: Math.max(0, Number(body.otsTarget)) }
        : {}),
      ...(isAdmin && body.rbiTicketId !== undefined
        ? { rbiTicketId: String(body.rbiTicketId).trim().slice(0, 60) }
        : {}),
      ...(isAdmin && body.assignedCounselor !== undefined
        ? { assignedCounselor: String(body.assignedCounselor).trim().slice(0, 80) }
        : {}),
      ...(isAdmin && body.nextActionDate !== undefined
        ? { nextActionDate: String(body.nextActionDate).trim().slice(0, 30) }
        : {}),
      ...(isAdmin && body.nextActionTitle !== undefined
        ? { nextActionTitle: String(body.nextActionTitle).trim().slice(0, 140) }
        : {}),
      ...(isAdmin && body.stageIndex !== undefined
        ? { stageIndex: Math.min(5, Math.max(0, Number(body.stageIndex))) }
        : {}),
      ...(isAdmin &&
      (body.status === 'NEW' ||
        body.status === 'SHIELD_ACTIVE' ||
        body.status === 'OTS_NEGOTIATING' ||
        body.status === 'CLOSED')
        ? { status: body.status }
        : {}),
      ...(isAdmin && body.savedSoFar !== undefined
        ? { savedSoFar: Math.max(0, Number(body.savedSoFar)) }
        : {}),
      ...(isAdmin && body.counselorNote !== undefined
        ? { counselorNote: String(body.counselorNote).slice(0, 500) }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...cases];
    updated[idx] = updatedCase;
    await saveCases(updated);
    return sendJson(res, 200, { ok: true, caseItem: updatedCase });
  }

  if (req.method === 'DELETE') {
    if (!verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    const id = url.searchParams.get('id')?.trim() || '';
    if (!id) {
      return sendJson(res, 400, { ok: false, error: 'Case id is required.' });
    }
    const next = cases.filter((c) => c.id !== id);
    if (next.length === cases.length) {
      return sendJson(res, 404, { ok: false, error: 'Case not found.' });
    }
    await saveCases(next);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}
