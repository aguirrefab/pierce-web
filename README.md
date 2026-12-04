# pierce-web

Operator UI for PIRCE (Portal Inteligente de Revistas Científicas y Editoriales de la
UNNE): Angular rewrite of the `PIRCE-RELEASE-CANDIDATE-002` monolith's frontend
(`_reference/PIRCE-RELEASE-CANDIDATE-002/app/web`). This feature slice (`pierce-foundation`)
covers the app scaffold, shell layout, and the auth/admin-users/audit features; everything
else (projects, journals, search) is still the "Próximamente" placeholder.

## Stack

- **Angular 22** (standalone components, signals, `resource()`, new control flow,
  zone-based change detection — the CLI's default for `ng new` in this version).
- **Angular Material 3** (`mat.theme()` in `src/styles.scss`) + CDK.
- **Vitest** as the unit test runner (`@angular/build:unit-test`, the CLI's default builder
  for `ng test` in Angular 22).
- `angular-eslint` for linting; Prettier for formatting.

## Scripts

```bash
npm install    # first-time setup
npm start      # ng serve — dev server on http://localhost:4200
npm run build  # ng build — production bundle into dist/
npm test       # ng test — Vitest, single run (CI-friendly; no --watch flag)
npm run lint   # ng lint
```

## Pointing to the backend (`pierce-core`)

The API base URL is `http://localhost:8000/api/v1` by default, set in
`src/environments/environment.ts` / `environment.development.ts`
(`environment.apiBaseUrl`, injected via the `API_BASE_URL` token in
`src/app/shared/api/api-base-url.token.ts`).

In the production Docker image (`Dockerfile`), this becomes a relative, same-origin
`apiBaseUrl` instead: nginx reverse-proxies `/api/` to the `api` service, so the session
cookie is first-party and no CORS config is needed. `ng serve` dev is unaffected.

## Structure

Screaming architecture + container/presentational, grouped by business capability under
`src/app/`:

```
src/app/
  auth/           # login, session bootstrap, forced password-change flow, guards
  admin/
    users/        # admin-only user list, create/edit, reset password, activate/deactivate
    audit/        # superadmin-only audit log (client-side paginated table)
  shell/          # nav items + the "Próximamente" placeholder route
  shared/
    api/          # API_BASE_URL token, ApiError model, HTTP interceptors
    notifications/# ToastService
    ui/           # atoms/molecules: badge, confirm-dialog, empty-state
```

Each feature follows:

- `data-access/` — typed models and `HttpClient`-based services (tested with
  `HttpTestingController` against the contract's shapes).
- `components/` — presentational components: inputs/outputs only, no injected services.
- `containers/` — route-level smart components; the only place that injects data-access
  services and composes presentational components.

UI copy is centralized per feature in a `*.copy.ts` constant (Spanish, es-AR voseo); code,
identifiers, comments and commit messages are in English.

## Auth model

Role hierarchy `editor < admin < superadmin`, per-journal scope (`global_scope` or
`journal_slugs`), session cookie + `X-Requested-With` header (CSRF defense-in-depth),
forced password change (`must_change_password`) — mirrors the monolith's
`acceso.html`/`sesion.js`. See `src/app/auth/guards/` (`authGuard`, `guestGuard`,
`adminGuard`, `superadminGuard`) and `src/app/auth/data-access/auth.service.ts`.

## Testing

```bash
npm test
```

Covers: data-access services (HTTP shapes against the `pierce-core` API contract),
guards, interceptors, presentational components, and container logic (login, forced
password change, admin users list/create/edit/reset/activate, audit log). No e2e suite.

## Docker / deploy

`Dockerfile` (multi-stage: `npm run build` → nginx serving the compiled SPA) and
`nginx.conf` (SPA fallback, gzip, cached hashed assets, reverse proxy for `/api/`). No
standalone compose file here — the full stack (db + api + web) is defined in
`pierce-core`'s compose file, with this repo as a sibling checkout.
