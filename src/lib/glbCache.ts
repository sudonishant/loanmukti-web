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
 * Quietly warms raw GLB binaries into persistent browser CacheStorage sequentially
 * and pre-parses them during idle slices so Scroll3DStory never stalls mid-animation.
 */
export function preloadAll3DModels(): void {
  if (preloadedStarted) return;
  preloadedStarted = true;

  const waitIdle = () =>
    new Promise<void>((resolve) => {
      scheduleIdleWork(() => resolve(), 600);
    });

  const run = async () => {
    await cleanLegacyCaches();
    for (const url of STORY_3D_MODEL_URLS) {
      try {
        await fetchModelBuffer(url);
      } catch {
        // ignore network hiccup; loadCachedGLTF retries on mount
      }
      await new Promise((r) => setTimeout(r, 120));
    }

    // Sequentially pre-parse into memory during idle time so chapter transitions never hitch
    for (const url of STORY_3D_MODEL_URLS) {
      await waitIdle();
      try {
        await loadCachedGLTF(url);
      } catch {
        // ignore; Scroll3DStory will retry if needed
      }
    }
  };

  scheduleIdleWork(() => void run(), 1000);
}
