/**
 * Service Worker — Card Game Tracker PWA
 *
 * Strategy: network-first with cache fallback.
 * The app always tries to reach the server (scores change frequently);
 * if offline, the last-cached version of each page is served instead.
 *
 * Cache name is versioned so that a new deploy automatically evicts stale
 * entries on the next activation.
 */

const CACHE_NAME = "cgt-v1";

// Resources pre-cached on install so the shell works offline immediately.
const PRECACHE_URLS = [
  "/",
  "/history",
  "/static/js/match-form.js",
  "/static/js/trend-chart.js",
  "/static/manifest.json",
  "/static/icons/icon-192.png",
  "/static/icons/icon-512.png",
];

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// ── Activate (clean up old caches) ───────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ── Fetch (network-first) ─────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  // Only intercept same-origin GET requests (never POST — form submissions
  // must always hit the server).
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache a fresh copy of successful responses.
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        // Network failed — serve from cache if available.
        caches.match(request)
      )
  );
});
