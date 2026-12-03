# EduConnect Frontend — Agent Guide

**Maintainer:** frontend core team. Update this file when team conventions change.
**Read first:** `docs/FRONTEND_CONVENTIONS.md` (full standard; this contract is Part I), `components/patterns/README.md` (design-system contracts), `docs/FRONTEND_EXPERIENCE_BLUEPRINT.md` (UX direction).

## What this repo is

- Installable PWA for a multi-tenant School Information System.
- Vite 7, React 19, React Router 7, Tailwind 4, shadcn/Radix, Axios.
- ESM, 4-space indentation, single quotes.
- Roles: admin (desktop-first), teacher and parent (phone-first), student (later).

## Non-negotiables

- Call the API only through `utils/axiosConfig.js` and a feature `services/*APIs.js` module.
- Unwrap the backend envelope with `data.data`; map errors with a local `unwrap()`.
- Use `components/patterns` for tables, status chips, detail pages, wizards, empty states, and skeletons.
- No one-off table, badge, detail modal, or spinner.
- Routes live in `App.jsx` and are wrapped in `ProtectedRoute`.
- Components are `PascalCase.jsx`; helpers are `camelCase.js`; hooks are `useX.js`.
- Tailwind + tokens first. Do not add Chakra usage; it is legacy.
- `VITE_` only for public config. Never put a secret in a `VITE_` variable.
- Feedback through `notify`/`pushToast` and the single `ToastHost`.
- No new dependency without approval.
- Branch off `dev`, PR into `dev`, never commit to `main`.
- No co-author lines.

## Where things go

| Task | Location |
|---|---|
| New screen | `src/pages/application/<Role>Dashboard/pages/` |
| New route | `src/App.jsx` + `ProtectedRoute` |
| Feature API calls | `<Role>Dashboard/services/<domain>APIs.js` |
| Shared UI primitive | `src/components/patterns/` |
| shadcn/Radix primitive | `src/components/ui/` |
| App-wide state | `src/contexts/` |
| Reusable hook | `src/hooks/` |
| HTTP/auth/theme/format helpers | `src/utils/` |
| Pure logic test | `tests/<unit>.test.mjs` |

## Commands

```bash
npm run dev                      # Vite dev server
npm test                         # node:test suite
npm run lint                     # ESLint
npm run build                    # production build
node --test tests/gradingMath.test.mjs   # targeted (preferred while working)
```

## Work protocol

1. Restate the scope in 2–3 lines.
2. List the files you intend to touch.
3. Make the smallest diff; match the surrounding style.
4. Show the diff before applying, unless told to apply.
5. Run targeted checks, then `npm test`, `npm run lint`, and `npm run build` for a broad change.
6. Report: changed files, checks run, risks, and anything left open.

## Stop and ask before

- Adding a dependency or changing `package.json`.
- Adding a new design primitive or changing the pattern library.
- Changing routes or information architecture.
- Changing auth, permissions, payments, or PII handling.
- Touching more than 5 files.
- Anything ambiguous about which role owns a screen.

## Done means

- `npm test`, `npm run lint`, and `npm run build` pass for a broad change.
- No new ESLint warnings or errors.
- Loading, empty, and error states are handled.
- Mobile width (360 px) and dark mode checked for a user-facing screen.
- No secrets, no `.env` edits, no co-author lines.

## Do not touch

`node_modules/`, `dist/`, `public/sw.js` (edit deliberately, then bump the version), `.env`, `package-lock.json` (except through `npm`), generated assets.
