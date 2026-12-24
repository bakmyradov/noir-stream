<img width="5088" height="3664" alt="Noir" src="https://github.com/user-attachments/assets/0d6fb68a-f050-4918-8001-dec874ddeb41" />

# Noir

A dark, cinematic streaming front-end for movies and TV shows. Search any title, pick from multiple embed providers, and watch — installable as a PWA.

> **Disclaimer:** Noir is a thin metadata + iframe shell. It does not host, transcode, or distribute any video content. All playback comes from third-party embed providers; the legality of streaming via those providers depends on your jurisdiction. Use at your own risk.

## Features

- **TMDB-powered search** — instant multi-search across films and TV with debounced TMDB queries.
- **Multi-source playback** — five swappable embed providers (Videasy, VidFast, VidSrc, VidLink, MultiEmbed) with an automatic fallback if a source's host is unreachable or the player doesn't load within 12s.
- **Episode browser** — full season/episode grid for TV shows with stills and runtimes.
- **PWA + offline shell** — installable on iOS/Android/desktop; pre-cached app shell via a custom service worker.

## Stack

- React 19 + React Router 7
- TypeScript (strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`)
- Vite 8 + `@vitejs/plugin-react`
- Tailwind CSS v4 (via `@tailwindcss/vite`, design tokens declared with `@theme`)
- `vite-plugin-pwa` (`injectManifest` strategy, custom SW)
- Vercel Analytics + Speed Insights
- Supabase (accounts, watchlist, history)
- Deployed on Vercel

## Getting started

```bash
# 1. Install
pnpm install

# 2. Add your TMDB and Supabase keys
cp .env.example .env

# 3. Run
pnpm dev             # dev server on http://localhost:3000
```

Get a free TMDB API key at <https://www.themoviedb.org/settings/api>. Sign-in, the watchlist and history need a Supabase project; browsing and playback work without one.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Vite dev server (port 3000, exposed on LAN) |
| `pnpm build` | Type-check (`tsc -b`) then production build |
| `pnpm preview` | Preview the production build |
| `pnpm typecheck` | Run TypeScript in no-emit mode |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests (`node --test`) |

## Project layout

```
src/
├── api.ts                  # TMDB client (typed, AbortSignal-aware)
├── sources.ts              # Embed provider definitions + URL builders
├── sw.ts                   # Custom service worker (app shell cache)
├── types.ts                # TMDB + domain types
├── auth/                   # Supabase sign-in
├── library/                # Watchlist and history, stored in Supabase
├── hooks/
│   └── useEmbedFallback.ts # Host check + 12s watchdog → auto-rotate to next source
├── components/             # Shared UI (player, search, posters, filters, top bar…)
└── pages/                  # One file per route
tests/                      # Unit tests
```

## Architecture notes

**Data flow.** TMDB metadata (`api.ts`) is fetched per route with `AbortController` cancellation so stale responses can't overwrite fresh ones. The user picks a title; the page renders an `<iframe>` whose `src` is built by one of the providers in `sources.ts` from the TMDB id (and season/episode for TV). Sources are interchangeable — each exports `movie(id)` and `tv(id, s, e)` URL builders.

**Ads are not blocked.** The players are third-party and may show ads, popups or redirects. A service worker can't stop them, because browsers don't show it navigations to other origins, and most players refuse to run in a sandboxed iframe. The player pages recommend an ad blocker instead.

**Source fallback.** When an iframe is mounted, `useEmbedFallback` sends the player's host a small request and starts a 12-second watchdog. If the host is unreachable, or the iframe doesn't fire `onLoad` in time (or fires `onError`), it advances to the next untried source. It can't detect a player that loads but shows its own error page. Manual selection via the `<SourceSelector>` clears the "tried" set so the user's choice is honoured.
