# DGA Community

A global, women-led time-banking platform from Digital Girl Africa. **30 minutes = 1 time credit.** Credits are non-monetary and cannot be redeemed for cash.

## Status
Front-end prototype: community-first homepage, three-step welcome, Discover, Share a skill, Request support and time balance screens.
Accounts, saved listings and the credit ledger are **not built yet** (they need Supabase, Phases 3 to 7). Publish and request forms open a "Join to publish" prompt and save nothing.

## Live preview
Deployed automatically to GitHub Pages on every push to `main` (hash routes, single-file build).

## Develop
```
npm install
cp .env.example .env   # Supabase URL + anon key (never the service-role key)
npm run dev            # local dev server
npm run build          # production build to dist/
npm run build:single   # standalone single-file build to dist-single/
```

## Deploy the real app
Use **Cloudflare Pages** once accounts and credits exist (GitHub Pages restricts transactional apps): build command `npm run build`, output `dist`, set the two `VITE_` env vars. `public/_redirects` handles SPA routing.

## Roadmap
Phase 2 public pages, 3 Supabase auth, 4 profiles, 5 services, 6 exchanges, 7 credit ledger, 8 admin, 9 security and tests, 10 deploy.
