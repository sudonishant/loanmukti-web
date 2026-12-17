import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';
import { dbGetJson, dbSetJson, getStorageMode } from './_db.js';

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

const ACCOUNTS_KEY = 'loanmukti_accounts';
const CASES_KEY = 'loanmukti_cases';

interface CaseLookupRecord {
  borrowerName?: string;
  contact?: string;
  email?: string;
  phone?: string;
}

const SECRET =
  process.env.AUTH_SECRET ||
  process.env.VITE_AUTH_SECRET ||
  'loanmukti-preview-hmac-secret-2026';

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
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

interface OtpChallengePayload {
  identifier: string;
  role: 'user' | 'admin';
  otpHash: string;
  exp: number;
}

interface AdminCaptchaPayload {
  kind: 'admin-captcha';
  answerHash: string;
  exp: number;
}

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createAdminCaptchaSvg(): { code: string; svgDataUri: string } {
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += CAPTCHA_CHARS[crypto.randomInt(0, CAPTCHA_CHARS.length)];
  }
  const letters = code
    .split('')
    .map((ch, i) => {
      const x = 22 + i * 32;
      const y = 33 + (crypto.randomInt(-5, 6));
      const rot = crypto.randomInt(-18, 19);
      const colors = ['#141414', '#1f3dff', '#0f5132', '#7c2d12'];
      const fill = colors[i % colors.length];
      return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="25" font-weight="800" fill="${fill}">${ch}</text>`;
    })
    .join('');

  const line1Y1 = crypto.randomInt(10, 40);
  const line1Y2 = crypto.randomInt(10, 40);
  const line2Y1 = crypto.randomInt(12, 42);
  const line2Y2 = crypto.randomInt(12, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="184" height="48" viewBox="0 0 184 48"><rect width="184" height="48" rx="10" fill="#fafaf9"/><path d="M8 ${line1Y1} Q 92 ${crypto.randomInt(4, 44)} 176 ${line1Y2}" stroke="#1f3dff" stroke-width="1.6" stroke-opacity="0.35" fill="none"/><path d="M10 ${line2Y1} Q 96 ${crypto.randomInt(6, 42)} 174 ${line2Y2}" stroke="#141414" stroke-width="1.3" stroke-opacity="0.28" fill="none"/>${letters}</svg>`;
  return {
    code,
    svgDataUri: `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`,
  };
}

interface SessionPayload {
  identifier: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'user' | 'admin';
  exp: number;
}

function b64url(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function fromB64url(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function sign(data: string): string {
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
}

function hashOtp(identifier: string, otp: string): string {
  return crypto
    .createHmac('sha256', SECRET)
    .update(`${identifier}:${otp}`)
    .digest('hex');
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

function verifyAdminHeader(req: IncomingMessage): boolean {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (sign(encoded) !== sig) return false;
  try {
    const payload = JSON.parse(fromB64url(encoded)) as { role?: string; exp?: number };
    return payload.role === 'admin' && typeof payload.exp === 'number' && Date.now() < payload.exp;
  } catch {
    return false;
  }
}

async function recordAccountActivity(params: {
  identifier: string;
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  approxDebt?: number;
  loanTypes?: string;
  harassmentActive?: boolean;
  role: 'user' | 'admin';
  provider: 'otp-api' | 'firebase-phone' | 'admin-password';
  isPing?: boolean;
}): Promise<UserAccount | null> {
  const normalized = params.identifier.trim().toLowerCase();
  if (!normalized) return null;
  const now = new Date().toISOString();
  const list = await dbGetJson<UserAccount[]>(ACCOUNTS_KEY, []);
  const idx = list.findIndex((a) => a.identifier.toLowerCase() === normalized);

  let savedEntry: UserAccount;
  let updated: UserAccount[];
  if (idx === -1) {
    savedEntry = {
      identifier: normalized,
      name: (params.name || '').trim().slice(0, 60) || 'Borrower',
      ...(params.email ? { email: params.email.trim().toLowerCase() } : normalized.includes('@') ? { email: normalized } : {}),
      ...(params.phone ? { phone: params.phone.trim() } : !normalized.includes('@') ? { phone: normalized } : {}),
      ...(params.city ? { city: params.city.trim().slice(0, 50) } : {}),
      ...(params.approxDebt !== undefined ? { approxDebt: Number(params.approxDebt) } : {}),
      ...(params.loanTypes ? { loanTypes: params.loanTypes.trim().slice(0, 120) } : {}),
      ...(params.harassmentActive !== undefined ? { harassmentActive: Boolean(params.harassmentActive) } : {}),
      role: params.role,
      provider: params.provider,
      firstLoginAt: now,
      lastLoginAt: now,
      lastSeenAt: now,
      loginCount: 1,
    };
    updated = [savedEntry, ...list];
  } else {
    const prev = list[idx];
    savedEntry = {
      ...prev,
      name: (params.name || '').trim().slice(0, 60) || prev.name,
      ...(params.email ? { email: params.email.trim().toLowerCase() } : {}),
      ...(params.phone ? { phone: params.phone.trim() } : {}),
      ...(params.city ? { city: params.city.trim().slice(0, 50) } : {}),
      ...(params.approxDebt !== undefined ? { approxDebt: Number(params.approxDebt) } : {}),
      ...(params.loanTypes ? { loanTypes: params.loanTypes.trim().slice(0, 120) } : {}),
      ...(params.harassmentActive !== undefined ? { harassmentActive: Boolean(params.harassmentActive) } : {}),
      role: params.role === 'admin' ? 'admin' : prev.role,
      provider: params.provider || prev.provider,
      lastLoginAt: params.isPing ? prev.lastLoginAt : now,
      lastSeenAt: now,
      loginCount: params.isPing ? prev.loginCount : (prev.loginCount || 1) + 1,
    };
    updated = [savedEntry, ...list.filter((_, i) => i !== idx)];
  }

  await dbSetJson(ACCOUNTS_KEY, updated);
  return savedEntry;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/', 'http://localhost');
  const action = url.searchParams.get('action') || '';

  if (action === 'admin-captcha') {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }
    const { code, svgDataUri } = createAdminCaptchaSvg();
    const payload: AdminCaptchaPayload = {
      kind: 'admin-captcha',
      answerHash: hashOtp('admin-captcha', code.toUpperCase()),
      exp: Date.now() + 5 * 60 * 1000,
    };
    const encoded = b64url(JSON.stringify(payload));
    const challengeToken = `${encoded}.${sign(encoded)}`;
    return sendJson(res, 200, {
      ok: true,
      challengeToken,
      svgDataUri,
      expiresInSec: 300,
    });
  }

  if (action === 'accounts') {
    if (!verifyAdminHeader(req)) {
      return sendJson(res, 401, { ok: false, error: 'Admin authorization required.' });
    }
    if (req.method === 'GET') {
      const accounts = await dbGetJson<UserAccount[]>(ACCOUNTS_KEY, []);
      const cutoff = Date.now() - 15 * 60 * 1000;
      const activeNowCount = accounts.filter((a) => Date.parse(a.lastSeenAt) >= cutoff).length;
      return sendJson(res, 200, {
        ok: true,
        storageMode: getStorageMode(),
        totalAccounts: accounts.length,
        activeNowCount,
        accounts,
      });
    }
    if (req.method === 'DELETE') {
      const targetId = (url.searchParams.get('identifier') || '').trim().toLowerCase();
      if (!targetId) {
        return sendJson(res, 400, { ok: false, error: 'identifier is required.' });
      }
      const accounts = await dbGetJson<UserAccount[]>(ACCOUNTS_KEY, []);
      const next = accounts.filter((a) => a.identifier.toLowerCase() !== targetId);
      await dbSetJson(ACCOUNTS_KEY, next);
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const body = await readBody(req);

  if (action === 'record-login') {
    const identifier = String(body.identifier || '').trim().toLowerCase();
    const name = String(body.name || 'Borrower').trim().slice(0, 60);
    const provider =
      body.provider === 'firebase-phone'
        ? 'firebase-phone'
        : body.provider === 'admin-password'
        ? 'admin-password'
        : 'otp-api';
    const role: 'user' | 'admin' = verifyAdminHeader(req) && body.role === 'admin' ? 'admin' : 'user';
    if (!identifier || identifier.length < 3) {
      return sendJson(res, 400, { ok: false, error: 'Valid identifier required.' });
    }
    await recordAccountActivity({
      identifier,
      name,
      email: body.email ? String(body.email) : undefined,
      phone: body.phone ? String(body.phone) : undefined,
      role,
      provider,
      isPing: Boolean(body.isPing),
    });
    return sendJson(res, 200, { ok: true, storageMode: getStorageMode() });
  }

  if (action === 'send-otp') {
    const rawIdentifier = String(body.identifier || '').trim().toLowerCase();
    const rawPhone = body.phone ? String(body.phone).trim() : '';
    const phone10 = normalizePhone10(rawPhone);
    const mode = body.mode === 'signup' || body.mode === 'signin' ? body.mode : undefined;
    const userName = String(body.name || '').trim().slice(0, 60) || 'Borrower';
    const safeHtmlName = escapeHtml(userName);
    const role: 'user' | 'admin' = body.role === 'admin' ? 'admin' : 'user';

    if (!rawIdentifier || rawIdentifier.length < 4) {
      return sendJson(res, 400, { ok: false, error: 'Valid phone number or email required.' });
    }

    const [accounts, existingCases] = await Promise.all([
      dbGetJson<UserAccount[]>(ACCOUNTS_KEY, []),
      dbGetJson<CaseLookupRecord[]>(CASES_KEY, []),
    ]);

    const matchedAccount = accounts.find((a) => {
      const idMatch = a.identifier.toLowerCase() === rawIdentifier;
      const emailMatch = a.email?.toLowerCase() === rawIdentifier;
      const acctPhone10 = normalizePhone10(a.phone || (!a.identifier.includes('@') ? a.identifier : ''));
      const phoneMatch = Boolean(phone10 && acctPhone10 && acctPhone10 === phone10);
      return idMatch || emailMatch || phoneMatch;
    });

    const matchedCase = !matchedAccount
      ? existingCases.find((c) => {
          const idMatch = c.contact?.toLowerCase() === rawIdentifier;
          const emailMatch = c.email?.toLowerCase() === rawIdentifier;
          const casePhone10 = normalizePhone10(c.phone || (!c.contact?.includes('@') ? c.contact : ''));
          const phoneMatch = Boolean(phone10 && casePhone10 && casePhone10 === phone10);
          return idMatch || emailMatch || phoneMatch;
        })
      : undefined;

    const existingEmail =
      matchedAccount?.email ||
      (matchedAccount?.identifier.includes('@') ? matchedAccount.identifier : undefined) ||
      matchedCase?.email ||
      (matchedCase?.contact?.includes('@') ? matchedCase.contact : undefined);

    const knownName = matchedAccount?.name || matchedCase?.borrowerName;
    const accountExists = Boolean(matchedAccount || matchedCase);

    if (mode === 'signup' && accountExists) {
      return sendJson(res, 409, {
        ok: false,
        code: 'ACCOUNT_EXISTS',
        accountExists: true,
        knownName,
        existingEmail: existingEmail || rawIdentifier,
        error:
          'You already have a Debt Relief Counsel account with this email or mobile number. Redirecting you to the Sign In page...',
      });
    }

    if (mode === 'signin' && !accountExists) {
      return sendJson(res, 404, {
        ok: false,
        code: 'ACCOUNT_NOT_FOUND',
        accountExists: false,
        error:
          'No registered account found for this email. Redirecting you to New User Sign Up...',
      });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const payload: OtpChallengePayload = {
      identifier: rawIdentifier,
      role,
      otpHash: hashOtp(rawIdentifier, otp),
      exp: Date.now() + 5 * 60 * 1000,
    };

    const encoded = b64url(JSON.stringify(payload));
    const challengeToken = `${encoded}.${sign(encoded)}`;

    // Real Email OTP (Resend verified domain -> SMTP -> Resend fallback) or SMS OTP (Twilio)
    let deliveredExternally = false;
    let deliveryMethod: 'email' | 'sms' | null = null;
    let smtpError = '';
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const resendKey = process.env.RESEND_API_KEY;
    const resendFrom = process.env.RESEND_FROM;
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
    const isEmail = rawIdentifier.includes('@');

    const otpPlainText = `Hi ${userName},\n\nYour Debt Relief Counsel sign-in code is: ${otp}\n\nThis code is valid for 5 minutes. Do not share it with anyone.\n\nIf you did not request this code, you can safely ignore this message.\n\nRegards,\nDebt Relief Counsel Support`;

    const otpCleanHtml = `<!doctype html>
<html>
  <body style="margin:0;padding:20px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#141414;">
    <div style="max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:10px;">
      <p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#141414;">Debt Relief Counsel Account Verification</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#333333;">Hi ${safeHtmlName},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#333333;">
        Use this 6-digit verification code to sign in to your Debt Relief Counsel account:
      </p>
      <div style="background:#f5f7ff;border:1px solid #d6ddf8;border-radius:8px;padding:14px 18px;text-align:center;margin:0 0 16px;">
        <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:4px;color:#1f3dff;">${otp}</span>
      </div>
      <p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:#555555;">
        Valid for 5 minutes. For your security, never share this code with anyone.
      </p>
      <p style="margin:0;font-size:12px;color:#777777;">
        If you did not request this, please ignore this email.
      </p>
    </div>
  </body>
</html>`;

    if (!isEmail && twilioSid && twilioToken && twilioFrom) {
      try {
        const cleanedPhone = rawIdentifier.replace(/[\s-]/g, '');
        const e164Phone = cleanedPhone.startsWith('+')
          ? cleanedPhone
          : `+91${cleanedPhone.replace(/^0+/, '')}`;
        const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
        const formBody = new URLSearchParams({
          To: e164Phone,
          From: twilioFrom,
          Body: `Your Debt Relief Counsel verification OTP is ${otp}. Valid for 5 minutes. Do not share it.`,
        });
        const smsRes = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: `Basic ${authHeader}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formBody.toString(),
          }
        );
        deliveredExternally = smsRes.ok;
        if (deliveredExternally) deliveryMethod = 'sms';
      } catch {
        deliveredExternally = false;
      }
    } else if (isEmail && resendKey && resendFrom) {
      try {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [rawIdentifier],
            subject: `${otp} is your Debt Relief Counsel verification code`,
            text: otpPlainText,
            html: otpCleanHtml,
            headers: {
              'X-Entity-Ref-ID': crypto.randomUUID(),
            },
          }),
        });
        deliveredExternally = mailRes.ok;
        if (deliveredExternally) deliveryMethod = 'email';
      } catch {
        deliveredExternally = false;
      }
    } else if (isEmail && smtpUser && smtpPass) {
      try {
        const transporter = smtpHost
          ? nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: {
                user: smtpUser,
                pass: smtpPass.replace(/\s+/g, ''),
              },
            })
          : nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: smtpUser,
                pass: smtpPass.replace(/\s+/g, ''),
              },
            });
        await transporter.sendMail({
          from: `"Debt Relief Counsel Security" <${smtpUser}>`,
          replyTo: smtpUser,
          to: rawIdentifier,
          subject: `${otp} is your Debt Relief Counsel verification code`,
          text: otpPlainText,
          html: otpCleanHtml,
          headers: {
            'Auto-Submitted': 'auto-generated',
            'X-Auto-Response-Suppress': 'OOF, AutoReply',
            'X-Entity-Ref-ID': crypto.randomUUID(),
          },
        });
        deliveredExternally = true;
        deliveryMethod = 'email';
      } catch (err) {
        deliveredExternally = false;
        smtpError = err instanceof Error ? err.message : 'SMTP send failed';
        console.error('SMTP sendMail error:', smtpError);
      }
    } else if (isEmail && resendKey) {
      try {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Debt Relief Counsel <onboarding@resend.dev>',
            to: [rawIdentifier],
            subject: `${otp} is your Debt Relief Counsel verification code`,
            text: otpPlainText,
            html: otpCleanHtml,
          }),
        });
        deliveredExternally = mailRes.ok;
        if (deliveredExternally) deliveryMethod = 'email';
      } catch {
        deliveredExternally = false;
      }
    }

    if (!deliveredExternally) {
      const hasSmtp = Boolean(smtpUser && smtpPass);
      return sendJson(res, 503, {
        ok: false,
        error: isEmail
          ? hasSmtp
            ? `Email OTP failed via Gmail SMTP: ${smtpError || 'Check SMTP_USER / SMTP_PASS App Password.'}`
            : 'Email OTP service is not configured yet (SMTP_USER / SMTP_PASS missing on Vercel).'
          : 'Phone SMS OTP requires Firebase Phone Auth (VITE_FIREBASE_*) or Twilio env vars on Vercel.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      challengeToken,
      expiresInSec: 300,
      deliveryMode: deliveryMethod,
      accountExists,
      knownName,
    });
  }

  if (action === 'verify-otp') {
    const rawIdentifier = String(body.identifier || '').trim().toLowerCase();
    const otp = String(body.otp || '').trim();
    const name = String(body.name || '').trim().slice(0, 60);
    const challengeToken = String(body.challengeToken || '');

    const parts = challengeToken.split('.');
    if (parts.length !== 2) {
      return sendJson(res, 400, { ok: false, error: 'Invalid OTP challenge token.' });
    }

    const [encoded, sig] = parts;
    if (sign(encoded) !== sig) {
      return sendJson(res, 401, { ok: false, error: 'Tampered OTP token.' });
    }

    let payload: OtpChallengePayload;
    try {
      payload = JSON.parse(fromB64url(encoded)) as OtpChallengePayload;
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Malformed OTP challenge.' });
    }

    if (Date.now() > payload.exp) {
      return sendJson(res, 401, { ok: false, error: 'OTP expired. Please request a new code.' });
    }

    if (payload.identifier !== rawIdentifier) {
      return sendJson(res, 401, { ok: false, error: 'Identifier mismatch.' });
    }

    const expectedHash = Buffer.from(payload.otpHash, 'hex');
    const actualHash = Buffer.from(hashOtp(rawIdentifier, otp), 'hex');
    if (
      expectedHash.length !== actualHash.length ||
      !crypto.timingSafeEqual(expectedHash, actualHash)
    ) {
      return sendJson(res, 401, { ok: false, error: 'Incorrect 6-digit OTP.' });
    }

    const existingAccounts = await dbGetJson<UserAccount[]>(ACCOUNTS_KEY, []);
    const existingAcct = existingAccounts.find(
      (a) => a.identifier.toLowerCase() === rawIdentifier || a.email?.toLowerCase() === rawIdentifier
    );

    const resolvedEmail = body.email
      ? String(body.email).trim().toLowerCase()
      : existingAcct?.email || (rawIdentifier.includes('@') ? rawIdentifier : undefined);
    const resolvedPhone = body.phone
      ? String(body.phone).trim()
      : existingAcct?.phone || (!rawIdentifier.includes('@') ? rawIdentifier : undefined);

    const sessionPayload: SessionPayload = {
      identifier: rawIdentifier,
      name:
        name ||
        existingAcct?.name ||
        (payload.role === 'admin' ? 'Debt Relief Counsel Admin' : rawIdentifier.split('@')[0] || 'Borrower'),
      ...(resolvedEmail ? { email: resolvedEmail } : {}),
      ...(resolvedPhone ? { phone: resolvedPhone } : {}),
      role: payload.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    };

    const sessionEnc = b64url(JSON.stringify(sessionPayload));
    const token = `${sessionEnc}.${sign(sessionEnc)}`;

    const savedAcct = await recordAccountActivity({
      identifier: rawIdentifier,
      name: sessionPayload.name,
      email: resolvedEmail,
      phone: resolvedPhone,
      city: body.city ? String(body.city) : existingAcct?.city,
      approxDebt: body.approxDebt !== undefined ? Number(body.approxDebt) : existingAcct?.approxDebt,
      loanTypes: body.loanTypes ? String(body.loanTypes) : existingAcct?.loanTypes,
      harassmentActive:
        body.harassmentActive !== undefined
          ? Boolean(body.harassmentActive)
          : existingAcct?.harassmentActive,
      role: payload.role,
      provider: 'otp-api',
    });

    return sendJson(res, 200, {
      ok: true,
      token,
      isNewAccount: !existingAcct,
      user: {
        identifier: sessionPayload.identifier,
        name: savedAcct?.name || sessionPayload.name,
        email: savedAcct?.email,
        phone: savedAcct?.phone,
        city: savedAcct?.city,
        approxDebt: savedAcct?.approxDebt,
        loanTypes: savedAcct?.loanTypes,
        harassmentActive: savedAcct?.harassmentActive,
        role: sessionPayload.role,
      },
    });
  }

  if (action === 'admin-login') {
    const password = String(body.password || '');
    const captchaAnswer = String(body.captchaAnswer || '').trim().toUpperCase();
    const captchaToken = String(body.captchaToken || '');

    const cParts = captchaToken.split('.');
    if (cParts.length !== 2) {
      return sendJson(res, 400, { ok: false, error: 'Please complete the security CAPTCHA.' });
    }
    const [cEncoded, cSig] = cParts;
    if (sign(cEncoded) !== cSig) {
      return sendJson(res, 401, { ok: false, error: 'Invalid CAPTCHA challenge. Refresh and retry.' });
    }
    let cPayload: AdminCaptchaPayload;
    try {
      cPayload = JSON.parse(fromB64url(cEncoded)) as AdminCaptchaPayload;
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Malformed CAPTCHA challenge.' });
    }
    if (cPayload.kind !== 'admin-captcha' || Date.now() > cPayload.exp) {
      return sendJson(res, 401, { ok: false, error: 'Security code expired. Please refresh.' });
    }
    const expectedAnsHash = Buffer.from(cPayload.answerHash, 'hex');
    const actualAnsHash = Buffer.from(hashOtp('admin-captcha', captchaAnswer), 'hex');
    if (
      !captchaAnswer ||
      expectedAnsHash.length !== actualAnsHash.length ||
      !crypto.timingSafeEqual(expectedAnsHash, actualAnsHash)
    ) {
      return sendJson(res, 401, { ok: false, error: 'Incorrect security code. Please try again.' });
    }

    const expected = process.env.ADMIN_PASSWORD || 'paras@2026';
    if (!password || password !== expected) {
      return sendJson(res, 401, { ok: false, error: 'Incorrect admin password.' });
    }

    const sessionPayload: SessionPayload = {
      identifier: process.env.SMTP_USER || 'admin@loanmukti.in',
      name: 'Paras Kumar (Admin)',
      role: 'admin',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    };
    const sessionEnc = b64url(JSON.stringify(sessionPayload));
    const token = `${sessionEnc}.${sign(sessionEnc)}`;

    await recordAccountActivity({
      identifier: sessionPayload.identifier,
      name: sessionPayload.name,
      email: sessionPayload.identifier.includes('@') ? sessionPayload.identifier : undefined,
      role: 'admin',
      provider: 'admin-password',
    });

    return sendJson(res, 200, {
      ok: true,
      token,
      user: {
        identifier: sessionPayload.identifier,
        name: sessionPayload.name,
        role: 'admin',
      },
    });
  }

  return sendJson(res, 400, { ok: false, error: 'Unknown auth action' });
}
