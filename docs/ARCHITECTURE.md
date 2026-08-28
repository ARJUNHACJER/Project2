# CampusConnect architecture

CampusConnect is a **Vite + React + TypeScript** app. `src/` is the only application source tree used by the Vite build.

## Structure

- `src/pages/` — route-level screens
- `src/pages/admin/` — admin route screens
- `src/components/` — reusable UI and feature components
  - `auth/` — route guards
  - `cards/` — reusable entity cards
  - `landing/` — landing-page sections
  - `layout/` — navigation/layout/theme primitives
  - `admin/` — admin-only UI primitives
  - `skeletons/` — loading states
  - `ui/` — low-level UI primitives
- `src/hooks/` — React hooks
- `src/lib/` — Supabase client, auth, utility functions and admin configuration
- `src/types/` — shared domain/database types
- `supabase/migrations/` — database migrations
- `supabase/functions/` — Supabase Edge Functions
- `public/` — static assets
- `docs/` — project notes and route documentation

## Routing

All browser routes are wired in `src/App.tsx` using `react-router-dom`.

## Important cleanup

The original archive contained a second, unconnected Next.js App Router implementation under root-level `app/`, `components/`, and `lib/`, while `package.json` is configured for Vite. Those two application structures could not be built together without changing the framework and adding Next.js dependencies. The unconnected draft was removed from the runnable project so there is one authoritative source tree instead of two conflicting implementations.

The original Vite implementation remains the active application and all of its route-level features are now organized under `src/pages/`.
