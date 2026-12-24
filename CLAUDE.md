# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Vite dev server on port 3000 (host: true, exposed on LAN)
pnpm build      # Production build to dist/
pnpm preview    # Preview production build
pnpm lint       # ESLint over the repo
pnpm typecheck  # TypeScript, no emit
pnpm test       # Node's built-in test runner over tests/
```

Use pnpm, not npm. Copy [.env.example](.env.example) to `.env`: `VITE_TMDB_API_KEY` is read by [src/api.ts](src/api.ts), `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` by [src/lib/supabase.ts](src/lib/supabase.ts).

## Architecture

Single-page React 19 app (strict TypeScript) that streams movies/TV by embedding third-party player iframes. Branded as "Noir".

**Data flow:** TMDB API ([src/api.ts](src/api.ts)) supplies metadata (search, movie/tv/season details, home page lists). The user picks a title; the page renders an `<iframe>` whose `src` is built by one of the providers in [src/sources.ts](src/sources.ts) keyed by TMDB id (and season/episode for TV). Sources are interchangeable — each exports `movie(id)` and `tv(id, s, e)` URL builders. `DEFAULT_SOURCE` controls the initial pick. A player's origin must also be in the `frame-src` policy in [index.html](index.html); `pnpm test` checks that they match.

**Accounts and library:** Supabase handles sign-in ([src/auth/](src/auth/)) and stores the watchlist and history in one `library` table ([src/library/](src/library/)). Save only the columns that changed, through `writeChange`, and clear them through `clearChange`: the local copy of a row can be stale or not loaded yet. Table definitions and access rules live only in the Supabase dashboard.

**Routing:** [src/App.tsx](src/App.tsx) uses `react-router-dom` v7 with `/`, `/movie/:id`, `/tv/:id`, `/person/:id`, `/search`, `/discover`, `/auth` and `/library` (signed-in only). The home page has two versions, signed-in and guest, both in [src/pages/Home.tsx](src/pages/Home.tsx). [Topbar](src/components/Topbar.tsx) is the navigation on every page but `/auth`; on phones (600px and under) its links move to [TabBar](src/components/TabBar.tsx). Pages live in [src/pages/](src/pages/); shared components in [src/components/](src/components/).

**PWA:** [src/sw.ts](src/sw.ts) is a custom service worker registered via `vite-plugin-pwa` in `injectManifest` strategy ([vite.config.ts](vite.config.ts)). It precaches the app shell and falls back to it offline. It can't block ad redirects from the player iframes: browsers don't show a service worker navigations to other origins. Iframe `sandbox` attributes don't work either, because most players refuse to run in one (see commit e54e98d). [SourceSelector](src/components/SourceSelector.tsx) recommends an ad blocker instead. The rewrite in [vercel.json](vercel.json) must skip `/assets/`: a missing script has to be a 404, not the HTML page, or open tabs break after a deploy.

**Build/deploy:** Vercel (see [vercel.json](vercel.json)), with `@vercel/analytics` and `@vercel/speed-insights` wired in.

## Notes

- The repo-root [/Users/batyrakmyradov/CLAUDE.md](../../CLAUDE.md) describes a different project (Tuum monorepo) and does **not** apply here — this project is a plain Vite + React app, no NX, no Tanstack Query.
- PWA icons were generated with `@vite-pwa/assets-generator`, which is not installed; use `pnpm dlx @vite-pwa/assets-generator` to regenerate them.
