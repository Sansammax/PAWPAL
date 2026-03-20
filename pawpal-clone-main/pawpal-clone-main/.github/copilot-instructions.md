<!--
Repository: pawpal-clone
Purpose: Guidance for AI coding assistants (Copilot-like agents) to be productive in this codebase.
Do not include secrets; env usage is documented below.
-->

# Copilot instructions — PawPal (desktop / web)

Goal: Make small, safe, and testable changes that follow this project's architecture and conventions. Prioritize fixes that keep the app startable (npm run dev) and ensure Firebase env validation stays intact.

- Project entry: `src/main.tsx` -> `src/App.tsx`. Routing is in `App.tsx` and protected by `src/components/auth/ProtectedRoute.tsx`.
- Firebase is initialized in `src/lib/firebase.ts` and reads config from Vite env vars (`import.meta.env.VITE_*`). The file will throw when env vars are missing — preserve this behavior for early feedback in dev.
- Auth context: `src/contexts/AuthContext.tsx` (wraps app, exposes `useAuth()`). Use this for user state; do not bypass.
- Data access: Firestore helpers live in `src/lib/posts.ts`. Prefer reusing these helpers for reading/writing posts. They convert Firestore timestamps to JS Dates and avoid requiring composite indexes by client-side sorting in some places.

Quick commands (developer workflows)

- Install: `npm install`
- Dev server: `npm run dev` (Vite, default port 5173)
- Build: `npm run build`
- Preview production build: `npm run preview`
- Lint: `npm run lint`

Key patterns and conventions

- TypeScript + React + MUI. Keep component props typed; types live in `src/types/index.ts` (e.g., `Post`, `User`).
- File aliases: `@` -> `src/` (see `vite.config.ts`). Use `@/...` imports in new files.
- Global state: Small set of contexts (Auth only). Use React Contexts instead of lifting state to App unless cross-cutting (e.g., theming uses ColorModeContext in `App.tsx`).
- Data consistency: Firestore timestamps are stored as serverTimestamp(); helpers convert them with `.toDate()` when present. When adding new read helpers, follow the pattern in `src/lib/posts.ts`.
- Real-time vs one-off reads: functions named `subscribe*` (e.g., `subscribeFeedPosts`) return an unsubscribe function and use Firestore `onSnapshot`.

Safety rules for agents (do not change these without human sign-off)

- Never commit or print raw secrets or `.env.local` contents. The repo expects Vite env vars — reference them as `import.meta.env.VITE_*` only.
- Preserve the Firebase env-vars runtime validation in `src/lib/firebase.ts` (it throws on missing keys). If you need to relax it for tests, add a guarded flag behind a clearly named env var and document it.
- Keep UI routing guarded with `ProtectedRoute` for pages that call `useAuth()` or depend on `auth` state.
- Avoid changing package.json scripts without confirming the developer workflow.

Where to make common changes (examples)

- Fix a UI bug in the home feed: `src/components/screens/HomeFeedScreen.tsx` and reuse `src/lib/posts.ts` helpers.
- Add a small API helper: put it under `src/lib/` and export named functions. Example: `src/lib/posts.ts`.
- New page: add file to `src/pages/` and add route in `App.tsx` inside the `<Routes>` list; wrap with `<ProtectedRoute>` if it requires auth.

Tests & verification

- There are no automated tests in the repo. Validate changes locally by running `npm run dev` and exercising the related UI.
- Quick static checks: `npx tsc --noEmit` and `npm run lint`.

Files worth reading first

- `src/lib/firebase.ts` — env handling and initialization (critical)
- `src/contexts/AuthContext.tsx` — authentication state and hooks
- `src/lib/posts.ts` — Firestore read/write patterns and timestamp handling
- `src/App.tsx` — routing, theming, and overall app structure
- `vite.config.ts` — alias mapping (`@`)
- `package.json` — scripts & deps

When you need to ask the human

- Missing Firebase credentials or unusual env requirements
- Adding or changing public API keys or CI scripts
- Introducing new persistent storage or third-party services beyond Firebase

If you update this file, leave a brief note at the top describing what changed.
