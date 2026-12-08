import crypto from 'node:crypto';

export type StorageBackendMode =
  | 'upstash-kv'
  | 'firestore-admin'
  | 'firebase-rtdb'
  | 'supabase'
  | 'memory-ephemeral';

const globalMem = globalThis as unknown as {
  __lmKvMemory?: Record<string, string>;
  __lmFbToken?: { token: string; exp: number };
};

if (!globalMem.__lmKvMemory) {
  globalMem.__lmKvMemory = {};
}

function cleanEnv(val?: string): string {
  return (val || '').trim().replace(/^["']+|["']+$/g, '');
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url =
    cleanEnv(process.env.KV_REST_API_URL) ||
    cleanEnv(process.env.UPSTASH_REDIS_REST_URL);
  const token =
    cleanEnv(process.env.KV_REST_API_TOKEN) ||
    cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function getFirebaseServiceAccount(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: parsed.private_key.replace(/\\n/g, '\n'),
        };
      }
    } catch {
      // ignore invalid json
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '';
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || '';
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

async function getFirebaseAccessToken(sa: {
  clientEmail: string;
  privateKey: string;
}): Promise<string | null> {
  if (globalMem.__lmFbToken && Date.now() < globalMem.__lmFbToken.exp - 60_000) {
    return globalMem.__lmFbToken.token;
  }
  try {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claim = Buffer.from(
      JSON.stringify({
        iss: sa.clientEmail,
        scope: 'https://www.googleapis.com/auth/datastore',
        aud: 'https://oauth2.googleapis.com/token',
        iat: now,
        exp: now + 3600,
      })
    ).toString('base64url');
    const unsigned = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    const sig = signer.sign(sa.privateKey).toString('base64url');
    const jwt = `${unsigned}.${sig}`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }).toString(),
    });
    if (!tokenRes.ok) return null;
    const data = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;
    globalMem.__lmFbToken = {
      token: data.access_token,
      exp: Date.now() + (data.expires_in || 3600) * 1000,
    };
    return data.access_token;
  } catch {
    return null;
  }
}

export function getStorageMode(): StorageBackendMode {
  if (getUpstashConfig()) return 'upstash-kv';
  if (getFirebaseServiceAccount()) return 'firestore-admin';
  if (process.env.FIREBASE_DATABASE_URL) return 'firebase-rtdb';
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return 'supabase';
  return 'memory-ephemeral';
}

export async function dbGetJson<T>(key: string, fallback: T): Promise<T> {
  const mem = globalMem.__lmKvMemory!;

  // 1. Upstash / Vercel KV (canonical JSON command array)
  const kv = getUpstashConfig();
  if (kv) {
    try {
      const r = await fetch(kv.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['GET', key]),
      });
      if (r.ok) {
        const data = (await r.json()) as { result?: string | null };
        if (data.result) {
          let parsed = JSON.parse(data.result) as unknown;
          if (typeof parsed === 'string') {
            parsed = JSON.parse(parsed);
          }
          mem[key] = JSON.stringify(parsed);
          return parsed as T;
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Firebase Firestore (Service Account)
  const sa = getFirebaseServiceAccount();
  if (sa) {
    try {
      const token = await getFirebaseAccessToken(sa);
      if (token) {
        const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
          sa.projectId
        )}/databases/(default)/documents/loanmukti_kv/${encodeURIComponent(key)}`;
        const r = await fetch(docUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (r.ok) {
          const docData = (await r.json()) as {
            fields?: { json?: { stringValue?: string } };
          };
          const raw = docData.fields?.json?.stringValue;
          if (raw) {
            mem[key] = raw;
            return JSON.parse(raw) as T;
          }
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Firebase Realtime Database
  const rtdbUrl = process.env.FIREBASE_DATABASE_URL?.replace(/\/+$/, '');
  if (rtdbUrl) {
    try {
      const secret = process.env.FIREBASE_DATABASE_SECRET;
      const authQ = secret ? `?auth=${encodeURIComponent(secret)}` : '';
      const r = await fetch(`${rtdbUrl}/loanmukti_kv/${encodeURIComponent(key)}.json${authQ}`);
      if (r.ok) {
        const val = (await r.json()) as T | null;
        if (val !== null && val !== undefined) {
          mem[key] = JSON.stringify(val);
          return val;
        }
      }
    } catch {
      // fall through
    }
  }

  // 4. Supabase REST (`loanmukti_kv` table: key text primary key, value jsonb)
  const sbUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (sbUrl && sbKey) {
    try {
      const r = await fetch(
        `${sbUrl}/rest/v1/loanmukti_kv?key=eq.${encodeURIComponent(key)}&select=value`,
        {
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
          },
        }
      );
      if (r.ok) {
        const rows = (await r.json()) as Array<{ value?: T }>;
        if (rows[0]?.value !== undefined) {
          mem[key] = JSON.stringify(rows[0].value);
          return rows[0].value;
        }
      }
    } catch {
      // fall through
    }
  }

  if (mem[key]) {
    try {
      return JSON.parse(mem[key]) as T;
    } catch {
      // ignore
    }
  }
  return fallback;
}

export async function dbSetJson<T>(key: string, value: T): Promise<void> {
  const serialized = JSON.stringify(value);
  globalMem.__lmKvMemory![key] = serialized;

  // 1. Upstash / Vercel KV (canonical JSON command array)
  const kv = getUpstashConfig();
  if (kv) {
    try {
      const r = await fetch(kv.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['SET', key, serialized]),
      });
      if (!r.ok) {
        console.error(`Upstash KV SET failed for ${key}: HTTP ${r.status}`);
      }
    } catch (err) {
      console.error(`Upstash KV SET network error for ${key}:`, err instanceof Error ? err.message : 'unknown');
    }
  }

  // 2. Firebase Firestore (Service Account)
  const sa = getFirebaseServiceAccount();
  if (sa) {
    try {
      const token = await getFirebaseAccessToken(sa);
      if (token) {
        const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
          sa.projectId
        )}/databases/(default)/documents/loanmukti_kv/${encodeURIComponent(key)}`;
        await fetch(docUrl, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fields: {
              json: { stringValue: serialized },
              updatedAt: { stringValue: new Date().toISOString() },
            },
          }),
        });
      }
    } catch {
      // ignore
    }
  }

  // 3. Firebase Realtime Database
  const rtdbUrl = process.env.FIREBASE_DATABASE_URL?.replace(/\/+$/, '');
  if (rtdbUrl) {
    try {
      const secret = process.env.FIREBASE_DATABASE_SECRET;
      const authQ = secret ? `?auth=${encodeURIComponent(secret)}` : '';
      await fetch(`${rtdbUrl}/loanmukti_kv/${encodeURIComponent(key)}.json${authQ}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
      });
    } catch {
      // ignore
    }
  }

  // 4. Supabase REST
  const sbUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (sbUrl && sbKey) {
    try {
      await fetch(`${sbUrl}/rest/v1/loanmukti_kv`, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify([{ key, value, updated_at: new Date().toISOString() }]),
      });
    } catch {
      // ignore
    }
  }
}
