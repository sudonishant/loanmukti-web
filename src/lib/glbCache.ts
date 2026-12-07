import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const STORY_3D_MODEL_URLS = [
  '/models/father_male/The_Airline_Pilot.glb',
  '/models/borrower/The_Resort_Guest.glb',
  '/models/advocate/The_Corporate_High-Flier.glb',
  '/models/agent/The_Bodyguard.glb',
  '/models/wife/The_Female_Executive.glb',
] as const;

const CACHE_NAME = 'loanmukti-3d-models-v2';
const LEGACY_CACHES = ['loanmukti-3d-models-v1'];
const parsedCache = new Map<string, GLTF>();
const inflightLoads = new Map<string, Promise<GLTF>>();
const loader = new GLTFLoader();

async function cleanLegacyCaches(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    await Promise.all(LEGACY_CACHES.map((name) => caches.delete(name)));
  } catch {
    // ignore
  }
}

async function fetchModelBuffer(url: string): Promise<ArrayBuffer> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        return await cached.arrayBuffer();
      }
      const networkRes = await fetch(url, { cache: 'force-cache' });
      if (!networkRes.ok) {
        throw new Error(`Failed to fetch ${url}: ${networkRes.status}`);
      }
      const clone = networkRes.clone();
      cache.put(url, clone).catch(() => {
        // ignore quota errors
      });
      return await networkRes.arrayBuffer();
    } catch {
      // fall through to plain fetch
    }
  }

  const res = await fetch(url, { cache: 'force-cache' });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return await res.arrayBuffer();
}

export function loadCachedGLTF(url: string): Promise<GLTF> {
  const existing = parsedCache.get(url);
  if (existing) {
    return Promise.resolve(existing);
  }

  const inflight = inflightLoads.get(url);
  if (inflight) {
    return inflight;
  }

  const promise = (async () => {
    const buffer = await fetchModelBuffer(url);
    const gltf = await loader.parseAsync(buffer, '');
    parsedCache.set(url, gltf);
    inflightLoads.delete(url);
    return gltf;
  })().catch((err) => {
    inflightLoads.delete(url);
    throw err;
  });

  inflightLoads.set(url, promise);
  return promise;
}

let preloadedStarted = false;

/**
 * Quietly warms CacheStorage first (zero main-thread block), then parses models
 * one-by-one during idle slices so scrolling remains completely smooth.
 */
export function preloadAll3DModels(): void {
  if (preloadedStarted) return;
  preloadedStarted = true;

  const run = async () => {
    await cleanLegacyCaches();
    // 1. Download all buffers into persistent CacheStorage in parallel (off main thread)
    await Promise.all(
      STORY_3D_MODEL_URLS.map((url) => fetchModelBuffer(url).catch(() => undefined))
    );
    // 2. Parse into GLTF scene templates sequentially with generous idle yield
    for (const url of STORY_3D_MODEL_URLS) {
      if (!parsedCache.has(url)) {
        try {
          await loadCachedGLTF(url);
        } catch {
          // continue
        }
        await new Promise((r) => setTimeout(r, 220));
      }
    }
  };

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback(() => void run(), { timeout: 3000 });
  } else {
    setTimeout(() => void run(), 1400);
  }
}
