import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  process.env.VITE_AUTH_SECRET ||
  'loanmukti-preview-hmac-secret-2026';

function verifyAdminHeader(req: IncomingMessage): boolean {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encoded)
    .digest('base64url');
  if (sig !== expectedSig) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && Date.now() < payload.exp;
  } catch {
    return false;
  }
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

const DEFAULT_CASES: DebtCase[] = [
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

let memoryCases: DebtCase[] = [...DEFAULT_CASES];
const memoryMessages: Record<string, Array<{
  id: string;
  sender: 'user' | 'counselor';
  senderName: string;
  text: string;
  createdAt: string;
}>> = {};

async function loadCases(): Promise<DebtCase[]> {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (kvUrl && kvToken) {
    try {
      const r = await fetch(`${kvUrl}/get/loanmukti_cases`, {
        headers: { Authorization: `Bearer ${kvToken}` },
      });
      if (r.ok) {
        const data = (await r.json()) as { result?: string | null };
        if (data.result) {
          return JSON.parse(data.result) as DebtCase[];
        }
      }
    } catch {
      // fallback to memoryCases
    }
  }
  return memoryCases;
}

async function saveCases(cases: DebtCase[]): Promise<void> {
  memoryCases = cases;
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;
  if (kvUrl && kvToken) {
    try {
      await fetch(`${kvUrl}/set/loanmukti_cases`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kvToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.stringify(cases)),
      });
    } catch {
      // fallback kept in memoryCases
    }
  }
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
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

  if (action === 'messages') {
    const caseId = url.searchParams.get('caseId')?.trim() || '';
    if (!caseId) {
      return sendJson(res, 400, { ok: false, error: 'caseId is required.' });
    }
    const kvUrl = process.env.KV_REST_API_URL;
    const kvToken = process.env.KV_REST_API_TOKEN;
    const kvKey = `loanmukti_chat_${caseId}`;

    if (req.method === 'GET') {
      if (kvUrl && kvToken) {
        try {
          const r = await fetch(`${kvUrl}/get/${kvKey}`, {
            headers: { Authorization: `Bearer ${kvToken}` },
          });
          if (r.ok) {
            const data = (await r.json()) as { result?: string | null };
            if (data.result) {
              return sendJson(res, 200, { ok: true, messages: JSON.parse(data.result) });
            }
          }
        } catch {
          // fallback
        }
      }
      const list = memoryMessages[caseId] || [
        {
          id: 'welcome-msg',
          sender: 'counselor' as const,
          senderName: 'LoanMukti Legal Desk',
          text: 'Welcome to your encrypted case room. Share any recovery call details, demand notices, or settlement questions here.',
          createdAt: new Date().toISOString(),
        },
      ];
      return sendJson(res, 200, { ok: true, messages: list });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const text = String(body.text || '').trim().slice(0, 2000);
      const senderName = String(body.senderName || 'Borrower').trim().slice(0, 60);
      if (!text) {
        return sendJson(res, 400, { ok: false, error: 'Message text is required.' });
      }
      const msg = {
        id: `msg-${Date.now()}`,
        sender: 'user' as const,
        senderName,
        text,
        createdAt: new Date().toISOString(),
      };
      const existing = memoryMessages[caseId] || [
        {
          id: 'welcome-msg',
          sender: 'counselor' as const,
          senderName: 'LoanMukti Legal Desk',
          text: 'Welcome to your encrypted case room. Share any recovery call details, demand notices, or settlement questions here.',
          createdAt: new Date().toISOString(),
        },
      ];
      const next = [...existing, msg];
      memoryMessages[caseId] = next;

      if (kvUrl && kvToken) {
        try {
          await fetch(`${kvUrl}/set/${kvKey}`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${kvToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(JSON.stringify(next)),
          });
        } catch {
          // fallback kept in memory
        }
      }
      return sendJson(res, 201, { ok: true, message: msg });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const cases = await loadCases();

  if (req.method === 'GET') {
    const contact = url.searchParams.get('contact')?.trim().toLowerCase();
    if (contact) {
      const matched = cases.filter((c) => c.contact.toLowerCase() === contact);
      return sendJson(res, 200, { ok: true, cases: matched });
    }
    return sendJson(res, 200, { ok: true, cases });
  }

  if (req.method === 'POST') {
    const body = await readBody(req);
    const borrowerName = String(body.borrowerName || '').trim().slice(0, 60);
    const contact = String(body.contact || '').trim().slice(0, 80);
    const city = String(body.city || 'India').trim().slice(0, 40);
    const debtAmount = Math.max(50000, Number(body.debtAmount || 500000));
    const missedEmis = Math.max(0, Number(body.missedEmis || 0));
    const loanTypes = String(body.loanTypes || 'Unsecured Loans').trim().slice(0, 80);

    if (!borrowerName || !contact) {
      return sendJson(res, 400, { ok: false, error: 'Name and contact are required.' });
    }

    const newCase: DebtCase = {
      id: `LM-${Math.floor(9050 + Math.random() * 900)}`,
      borrowerName,
      contact,
      city,
      debtAmount,
      missedEmis,
      loanTypes,
      stageIndex: 0,
      status: 'NEW',
      priority: missedEmis >= 2 || debtAmount >= 500000 ? 'HOT' : 'WARM',
      otsTarget: Math.round(debtAmount * 0.48),
      savedSoFar: 0,
      counselorNote: 'New case enrolled via portal. Initial review queued.',
      updatedAt: new Date().toISOString(),
    };

    const updated = [newCase, ...cases];
    await saveCases(updated);
    return sendJson(res, 201, { ok: true, caseItem: newCase });
  }

  if (req.method === 'PATCH') {
    if (!verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    const body = await readBody(req);
    const id = String(body.id || '');
    const idx = cases.findIndex((c) => c.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { ok: false, error: 'Case not found.' });
    }

    const existing = cases[idx];
    const updatedCase: DebtCase = {
      ...existing,
      stageIndex:
        body.stageIndex !== undefined
          ? Math.min(5, Math.max(0, Number(body.stageIndex)))
          : existing.stageIndex,
      status:
        body.status === 'NEW' ||
        body.status === 'SHIELD_ACTIVE' ||
        body.status === 'OTS_NEGOTIATING' ||
        body.status === 'CLOSED'
          ? body.status
          : existing.status,
      savedSoFar:
        body.savedSoFar !== undefined ? Math.max(0, Number(body.savedSoFar)) : existing.savedSoFar,
      counselorNote:
        body.counselorNote !== undefined
          ? String(body.counselorNote).slice(0, 300)
          : existing.counselorNote,
      updatedAt: new Date().toISOString(),
    };

    const updated = [...cases];
    updated[idx] = updatedCase;
    await saveCases(updated);
    return sendJson(res, 200, { ok: true, caseItem: updatedCase });
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}
