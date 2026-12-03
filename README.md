# DGA Community

A global, women-led time-banking platform from Digital Girl Africa. 1 hour = 1 time credit.

## Status
Phase 1 complete: project setup, design system, public homepage, navigation/footer, routing, Supabase client stub.
Other routes are placeholders. **No credit or auth logic exists yet.**

## Develop
```
npm install
cp .env.example .env   # add Supabase URL + anon key (never the service-role key)
npm run dev
npm run build
```

## Deploy
Use **Cloudflare Pages** (not GitHub Pages, which restricts transactional apps): build command `npm run build`, output `dist`, set the two `VITE_` env vars. `public/_redirects` handles SPA routing.

## Roadmap
See the product brief: Phase 2 public pages, 3 Supabase auth, 4 profiles, 5 services, 6 exchanges, 7 credit ledger, 8 admin, 9 security/tests, 10 deploy.
