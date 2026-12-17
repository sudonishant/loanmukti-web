/**
 * Security Engineering Utilities — Debt Relief Counsel
 * Follows OWASP Input Validation, DPDP Act 2023 Consent Logging, & PII Masking.
 */

export function sanitizeText(input: string, maxLength = 500): string {
  return input
    .replace(/[<>]/g, '') // Strip angle brackets to neutralize HTML/XSS injection
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPAN(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim().toUpperCase());
}

/**
 * Masks PAN before display or storage in non-encrypted logs (e.g., ABCDE1234F -> XXXXX1234F)
 */
export function maskPAN(pan: string): string {
  const clean = pan.trim().toUpperCase();
  if (clean.length !== 10) return 'XXXXXXXXXX';
  return `XXXXX${clean.slice(5)}`;
}

export interface ConsentAuditRecord {
  consentVersion: string;
  acceptedAt: string;
  purpose: string;
  dpdpCompliant: boolean;
}

export function createConsentRecord(purpose: string): ConsentAuditRecord {
  return {
    consentVersion: 'LM-DPDP-2026-v1.0',
    acceptedAt: new Date().toISOString(),
    purpose: sanitizeText(purpose, 120),
    dpdpCompliant: true,
  };
}

/**
 * Client-side rate limiter to prevent accidental spam/double-submissions
 */
const actionTimestamps: Record<string, number> = {};
export function checkRateLimit(actionKey: string, cooldownMs = 3000): boolean {
  const now = Date.now();
  const last = actionTimestamps[actionKey] || 0;
  if (now - last < cooldownMs) return false;
  actionTimestamps[actionKey] = now;
  return true;
}
