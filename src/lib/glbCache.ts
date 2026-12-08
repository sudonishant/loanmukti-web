import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const STORY_3D_MODEL_URLS = [
  '/models/father_male/The_Airline_Pilot.glb',
  '/models/agent/The_Bodyguard.glb',
  '/models/advocate/The_Corporate_High-Flier.glb',
  '/models/wife/The_Female_Executive.glb',
  '/models/borrower/The_Resort_Guest.glb',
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

function scheduleIdleWork(cb: () => void, timeout = 1800) {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as unknown as { requestIdleCallback: (fn: () => void, opts?: { timeout: number }) => void })
      .requestIdleCallback(cb, { timeout });
  } else {
    setTimeout(cb, Math.min(timeout, 900));
  }
}

/**
 * Quietly warms raw GLB binaries into persistent browser CacheStorage first,
 * and pre-parses the opening scene character rigs during idle browser slices so
 * scrolling into the 3D showcase renders smoothly without stutter.
 */
export function preloadAll3DModels(): void {
  if (preloadedStarted) return;
  preloadedStarted = true;

  const run = async () => {
    await cleanLegacyCaches();
    // 1. Sequentially download raw GLB buffers into CacheStorage
    for (const url of STORY_3D_MODEL_URLS) {
      try {
        await fetchModelBuffer(url);
      } catch {
        // ignore network hiccup; loadCachedGLTF retries on mount
      }
      await new Promise((r) => setTimeout(r, 120));
    }

    // 2. Pre-parse primary opening scene models in idle gaps (skip if low-memory device)
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : null;
    const isLowMemory = Boolean(nav?.deviceMemory && nav.deviceMemory <= 2);
    if (isLowMemory) return;

    const priorityUrls = STORY_3D_MODEL_URLS.slice(0, 3);
    for (const url of priorityUrls) {
      await new Promise<void>((resolve) => {
        scheduleIdleWork(async () => {
          try {
            await loadCachedGLTF(url);
          } catch {
            // ignore
          }
          resolve();
        }, 1200);
      });
    }
  };

  scheduleIdleWork(() => void run(), 1000);
}
