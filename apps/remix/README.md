# gs-remix

The main site (React Router, Vite+). See the repository README for the overall
setup.

## Accessibility and Lighthouse checks (local and CI)

CI runs these in `.github/workflows/quality.yaml` against a production build
served locally with a seeded SQLite database. They need no secrets and never
touch Firestore, Turso or R2. The server runs with fixture content
(`e2e/seed.mjs`), dummy credentials and `DISABLE_CLOUD_LOGGING=1`
(`e2e/with-server.sh`).

```sh
pnpm install --frozen-lockfile
pnpm --filter gs-remix build

# axe sweep + mobile navigation smoke test. Any finding fails the run.
pnpm --filter gs-remix ci:a11y

# Lighthouse CI (lighthouserc.json): a11y = 1, best practices and SEO >= 0.95
# (errors), performance >= 0.85 (warning only). Reports: apps/remix/.lighthouseci
pnpm --filter gs-remix ci:lhci
```

Requirements:

- Chromium for Playwright: `pnpm --filter gs-remix exec playwright install
chromium` (CI also passes `--with-deps`). Without it, point
  Playwright at an existing browser as usual.
- Chrome for Lighthouse: any local Chrome/Chromium, or set `CHROME_PATH`.
- `openssl` (generates a throwaway Firebase key so the server starts).

The server listens on port 3721 (`PORT` to change it; update the URLs in
`lighthouserc.json` too). `pnpm --filter gs-remix ci:seed` only (re)creates the
database at `apps/remix/.ci/e2e.db`. Use `--collect.numberOfRuns=1` after
`lhci autorun` for a quicker local Lighthouse run.
