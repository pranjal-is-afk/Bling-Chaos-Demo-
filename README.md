# Bling Chaos — Frontend Demo (`deployment` branch)

Presentable static frontend for Bling Chaos, configured for GitHub Pages (`output: "export"` under `/Bling-Chaos-Demo-/`).

- **WhatsApp ordering:** Works end-to-end with prefilled order and custom-request messages (`src/lib/whatsapp.ts`).
- **Under development:** Backend-dependent features (online payment gateway, account sign-in, order tracking, wishlist, and cloud photo uploads) are labelled as under development in the UI.
- **Full project branch:** `main` holds the full app repository separately.

## Local commands

```bash
npm ci --legacy-peer-deps
npm run dev
```

Build the GitHub Pages static export into `./out`:

```bash
GITHUB_PAGES=true npm run build
```

## GitHub Pages deployment

Pushing to the `deployment` branch triggers [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
