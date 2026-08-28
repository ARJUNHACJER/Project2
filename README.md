# CampusConnect

CampusConnect is a Vite + React + TypeScript student platform backed by Supabase.

## Run locally

```bash
npm install
cp .env.example .env
# Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npm run dev
```

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

`npm run check` runs type-checking and linting together.

## Project structure

```text
src/
  components/       reusable UI
    admin/          admin table/form/access-control UI
    auth/           protected-route guards
    cards/          reusable entity cards
    landing/        landing-page sections
    layout/         navbar, theme, containers
    skeletons/      loading states
    ui/             low-level UI primitives
  hooks/            React hooks
  lib/              Supabase, auth, utilities, admin configuration
  pages/            route-level screens
    admin/          admin screens
  types/            shared domain/database types
supabase/
  migrations/       database schema + RLS migrations
  functions/        Edge Functions
public/              static assets
docs/                architecture and route map
```

## Supabase setup

1. Create a Supabase project.
2. Put the project URL and publishable/anon key in `.env` using the names in `.env.example`.
3. Run the SQL files in `supabase/migrations/` in order.
4. Configure Google OAuth in Supabase if Google sign-in is required.
5. Add your local and production URLs to Supabase Authentication URL configuration.

## Notes

The original project archive contained two different application implementations: a Vite/React app under `src/` and an unconnected Next.js App Router draft under root-level `app/`, `components/`, and `lib/`. The package configuration was for Vite, so keeping both implementations made the project ambiguous and introduced imports for packages that were not installed. The final project uses the Vite implementation as the single source of truth and removes the unlinked draft.
