import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

const SECRET =
  process.env.AUTH_SECRET ||
  process.env.VITE_AUTH_SECRET ||
  'loanmukti-preview-hmac-secret-2026';

interface OtpChallengePayload {
  identifier: string;
  role: 'user' | 'admin';
  otpHash: string;
  exp: number;
}

interface SessionPayload {
  identifier: string;
  name: string;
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
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const action = url.searchParams.get('action') || '';
  const body = await readBody(req);

  if (action === 'send-otp') {
    const rawIdentifier = String(body.identifier || '').trim().toLowerCase();
    const role: 'user' | 'admin' = body.role === 'admin' ? 'admin' : 'user';

    if (!rawIdentifier || rawIdentifier.length < 4) {
      return sendJson(res, 400, { ok: false, error: 'Valid phone number or email required.' });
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

    // Real Email OTP (Gmail SMTP / Resend) or SMS OTP (Twilio)
    let deliveredExternally = false;
    let deliveryMethod: 'email' | 'sms' | null = null;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const resendKey = process.env.RESEND_API_KEY;
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
    const isEmail = rawIdentifier.includes('@');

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
          Body: `Your LoanMukti verification OTP is ${otp}. Valid for 5 minutes. Do not share it.`,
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
    } else if (isEmail && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: smtpUser,
            pass: smtpPass.replace(/\s+/g, ''),
          },
        });
        await transporter.sendMail({
          from: `LoanMukti Security <${smtpUser}>`,
          to: rawIdentifier,
          subject: `Your LoanMukti OTP: ${otp}`,
          text: `Your 6-digit LoanMukti verification code is ${otp}. Valid for 5 minutes.`,
          html: `<div style="font-family:Inter,sans-serif;max-width:460px;margin:0 auto;padding:24px;border:2px solid #141414;border-radius:18px;">
            <h2 style="margin:0 0 8px;color:#141414;">LoanMukti Verification</h2>
            <p style="color:#6b6b66;font-size:14px;">Use this 6-digit OTP to sign in to your ${role === 'admin' ? 'Admin CRM' : 'User Portal'}:</p>
            <div style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:6px;color:#1f3dff;background:#eef1ff;padding:14px 20px;border-radius:12px;text-align:center;margin:16px 0;">${otp}</div>
            <p style="color:#6b6b66;font-size:12px;margin:0;">Expires in 5 minutes. Do not share this code with anyone.</p>
          </div>`,
        });
        deliveredExternally = true;
        deliveryMethod = 'email';
      } catch {
        deliveredExternally = false;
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
            from: process.env.RESEND_FROM || 'LoanMukti <onboarding@resend.dev>',
            to: [rawIdentifier],
            subject: `Your LoanMukti OTP: ${otp}`,
            text: `Your 6-digit LoanMukti verification code is ${otp}. Valid for 5 minutes.`,
          }),
        });
        deliveredExternally = mailRes.ok;
        if (deliveredExternally) deliveryMethod = 'email';
      } catch {
        deliveredExternally = false;
      }
    }

    if (!deliveredExternally) {
      return sendJson(res, 503, {
        ok: false,
        error: isEmail
          ? 'Email OTP service is not configured yet (SMTP_USER / SMTP_PASS missing on Vercel).'
          : 'Phone SMS OTP requires Firebase Phone Auth (VITE_FIREBASE_*) or Twilio env vars on Vercel.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      challengeToken,
      expiresInSec: 300,
      deliveryMode: deliveryMethod,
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

    const sessionPayload: SessionPayload = {
      identifier: rawIdentifier,
      name: name || (payload.role === 'admin' ? 'LoanMukti Admin' : rawIdentifier.split('@')[0] || 'Borrower'),
      role: payload.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    };

    const sessionEnc = b64url(JSON.stringify(sessionPayload));
    const token = `${sessionEnc}.${sign(sessionEnc)}`;

    return sendJson(res, 200, {
      ok: true,
      token,
      user: {
        identifier: sessionPayload.identifier,
        name: sessionPayload.name,
        role: sessionPayload.role,
      },
    });
  }

  return sendJson(res, 400, { ok: false, error: 'Unknown auth action' });
}
