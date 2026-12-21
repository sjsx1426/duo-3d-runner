import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const manifestPath = fileURLToPath(new URL('../public/manifest.webmanifest', import.meta.url));
const workerPath = fileURLToPath(new URL('../public/sw.js', import.meta.url));

describe('PWA app shell', () => {
  it('declares installable icons at the referenced sizes', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

    expect(manifest.display).toBe('standalone');
    for (const icon of manifest.icons) {
      const iconPath = fileURLToPath(new URL(`../public/${icon.src.slice(2)}`, import.meta.url));
      const image = readFileSync(iconPath);
      expect(image.toString('ascii', 1, 4)).toBe('PNG');
      expect(image.readUInt32BE(16)).toBe(Number.parseInt(icon.sizes, 10));
      expect(image.readUInt32BE(20)).toBe(Number.parseInt(icon.sizes, 10));
    }
  });

  it('precaches the app shell and serves it for offline navigation', async () => {
    const runtime = createWorkerRuntime();
    await runtime.dispatch('install');
    runtime.setOnline(false);

    const responsePromise = runtime.dispatch('fetch', {
      request: {
        method: 'GET',
        mode: 'navigate',
        url: runtime.appUrl,
      },
    });
    const response = await responsePromise;

    expect(await response.text()).toContain('Temple Duo Run app shell');
    const cachedKeys = await runtime.cacheKeys();
    expect(cachedKeys).toContain(runtime.appUrl);
    expect(cachedKeys).toContain(`${runtime.appBase}assets/app.js`);
    expect(cachedKeys).toContain(`${runtime.appBase}assets/app.css`);

    const scriptResponse = await runtime.dispatch('fetch', {
      request: {
        method: 'GET',
        mode: 'cors',
        destination: 'script',
        url: `${runtime.appBase}assets/app.js`,
      },
    });
    expect(await scriptResponse.text()).toBe('cached asset');
  });

  it('removes only old game caches and leaves optional media uncached', async () => {
    const runtime = createWorkerRuntime();
    await runtime.addCache('other-app-cache');
    await runtime.addCache('temple-duo-shell-old');
    await runtime.addCache('temple-duo-shell-v1');
    await runtime.dispatch('activate');

    expect(await runtime.cacheNames()).toEqual(['other-app-cache', 'temple-duo-shell-v1']);

    const respondWith = vi.fn();
    runtime.dispatch('fetch', {
      request: {
        method: 'GET',
        mode: 'cors',
        destination: 'audio',
        url: `${runtime.appBase}assets/audio/lobby-bgm.mp3`,
      },
      respondWith,
    });
    expect(respondWith).not.toHaveBeenCalled();

    runtime.dispatch('fetch', {
      request: {
        method: 'GET',
        mode: 'cors',
        destination: 'script',
        url: 'https://game.example/shared/vendor.js',
      },
      respondWith,
    });
    expect(respondWith).not.toHaveBeenCalled();
  });
});

function createWorkerRuntime() {
  const workerUrl = 'https://game.example/app/sw.js';
  const appBase = 'https://game.example/app/';
  const appUrl = new URL('./', workerUrl).href;
  const appHtml =
    '<title>Temple Duo Run app shell</title><script src="./assets/app.js"></script><link href="./assets/app.css" rel="stylesheet">';
  const stores = new Map();
  const listeners = new Map();
  let online = true;

  const getRequestUrl = (request) => {
    const value = typeof request === 'string' || request instanceof URL ? request : request.url;
    return new URL(value, workerUrl).href;
  };
  const caches = {
    async open(name) {
      if (!stores.has(name)) {
        stores.set(name, new Map());
      }
      const store = stores.get(name);
      return {
        async put(request, response) {
          store.set(getRequestUrl(request), {
            response: response.clone(),
            vary: response.headers.get('vary'),
          });
        },
        async addAll(requests) {
          for (const request of requests) {
            const response = await networkFetch(request);
            if (!response.ok) {
              throw new Error(`Failed to cache ${getRequestUrl(request)}`);
            }
            await this.put(request, response);
          }
        },
        async match(request, options = {}) {
          const entry = store.get(getRequestUrl(request));
          if (entry?.vary && !options.ignoreVary) {
            return undefined;
          }
          return entry?.response.clone();
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name) {
      return stores.delete(name);
    },
  };
  const networkFetch = vi.fn(async (request) => {
    if (!online) {
      throw new TypeError('Network unavailable');
    }
    return new Response(getRequestUrl(request) === appUrl ? appHtml : 'cached asset', {
      status: 200,
      headers: { Vary: 'Origin' },
    });
  });
  const self = {
    location: { origin: 'https://game.example' },
    registration: { scope: appBase },
    clients: { claim: vi.fn() },
    skipWaiting: vi.fn(),
    addEventListener(name, callback) {
      listeners.set(name, callback);
    },
  };

  runInNewContext(readFileSync(workerPath, 'utf8'), { self, caches, fetch: networkFetch, URL, Response });

  return {
    appBase,
    appUrl,
    async addCache(name) {
      await caches.open(name);
    },
    async cacheKeys() {
      await caches.open('temple-duo-shell-v1');
      const store = stores.get('temple-duo-shell-v1');
      return [...store.keys()];
    },
    async cacheNames() {
      return caches.keys();
    },
    async dispatch(name, event = {}) {
      let promise;
      listeners.get(name)({
        ...event,
        waitUntil(value) {
          promise = value;
        },
        respondWith(value) {
          promise = value;
        },
      });
      return promise;
    },
    setOnline(value) {
      online = value;
    },
  };
}
