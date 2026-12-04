// Production build (served by the `web` nginx container, see ../Dockerfile + ../nginx.conf):
// the API is reverse-proxied under `/api/v1` on this same origin, so the session cookie is
// first-party and the API's CORS allow-list is never involved for browser traffic. `window`
// is safe here: this is a browser-only SPA (no SSR), and `environment.ts` is only ever
// evaluated in a browser/jsdom context (bundled client code, or Vitest + jsdom).
export const environment = {
  production: true,
  apiBaseUrl: `${window.location.origin}/api/v1`,
};
