# EduConnect Frontend — Conventions & Agent Guide

One document for the frontend team: the short agent contract first, the full code style and naming standard second.

**Maintainer:** frontend core team. Update this file when team conventions change.
**Related:** `components/patterns/README.md` (design-system contracts), `docs/FRONTEND_EXPERIENCE_BLUEPRINT.md` (product/UX direction).

---

## Agent Contract

### What this repo is

- Installable PWA for a multi-tenant School Information System.
- Vite 7, React 19, React Router 7, Tailwind 4, shadcn/Radix, Axios.
- ESM, 4-space indentation, single quotes.
- Roles: admin (desktop-first), teacher and parent (phone-first), student (later).

### Non-negotiables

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

### Where things go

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

### Commands

```bash
npm run dev                      # Vite dev server
npm test                         # node:test suite
npm run lint                     # ESLint
npm run build                    # production build
node --test tests/gradingMath.test.mjs   # targeted (preferred while working)
```

### Work protocol

1. Restate the scope in 2–3 lines.
2. List the files you intend to touch.
3. Make the smallest diff; match the surrounding style.
4. Show the diff before applying, unless told to apply.
5. Run targeted checks, then `npm test`, `npm run lint`, and `npm run build` for a broad change.
6. Report: changed files, checks run, risks, and anything left open.

### Stop and ask before

- Adding a dependency or changing `package.json`.
- Adding a new design primitive or changing the pattern library.
- Changing routes or information architecture.
- Changing auth, permissions, payments, or PII handling.
- Touching more than 5 files.
- Anything ambiguous about which role owns a screen.

### Done means

- `npm test`, `npm run lint`, and `npm run build` pass for a broad change.
- No new ESLint warnings or errors.
- Loading, empty, and error states are handled.
- Mobile width (360 px) and dark mode checked for a user-facing screen.
- No secrets, no `.env` edits, no co-author lines.

### Do not touch

`node_modules/`, `dist/`, `public/sw.js` (edit deliberately, then bump the version), `.env`, `package-lock.json` (except through `npm`), generated assets.

---

## Code Style & Naming Guide

**Audience:** frontend engineers and AI agents working in `educonnect-application`.
**Status:** prescriptive. Where today's code disagrees, the rule is the target and the deviation is listed in §19.

Legend: **MUST** = required · **SHOULD** = default, deviate with a reason · **Current** = what the repo does today · **Legacy** = do not copy.

### 1. Stack and runtime

- Vite 7, React 19, React Router 7.
- Tailwind CSS 4 + shadcn/Radix primitives; Chakra is legacy (2 files remain).
- Axios for HTTP, Framer Motion for motion, Recharts for charts.
- Tests use Node's built-in `node:test`; no Jest in this repo.
- ESM only (`import` / `export`).

### 2. Directory layout

| Path | Holds |
|---|---|
| `src/App.jsx` | Route table, lazy page imports, providers |
| `src/main.jsx` | React root, Sentry, `BrowserRouter` |
| `src/pages/auth/` | Sign-in, registration, verification |
| `src/pages/application/<Role>Dashboard/` | Admin, teacher, parent, student features |
| `src/pages/application/<Role>Dashboard/pages/` | Routable screens for that role |
| `src/pages/application/<Role>Dashboard/services/` | That feature's API modules |
| `src/components/patterns/` | Shared design-system primitives (the pattern library) |
| `src/components/ui/` | shadcn/Radix primitives |
| `src/components/auth/`, `brand/`, `pwa/`, `notifications/` | Cross-feature components |
| `src/contexts/` | Auth, PWA, academic, locale context |
| `src/hooks/` | Reusable hooks |
| `src/utils/` | Axios, auth bridge, formatting, theme, CSV, push |
| `src/lib/` | Small shared helpers (`utils.js`) |
| `tests/` | `node:test` files |

**MUST** put a feature screen under the role that owns it. **MUST** put a shared primitive in `components/patterns/` or `components/ui/`, not in a page folder.

### 3. Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Page / component file | PascalCase `.jsx` | `TeacherDashboard.jsx`, `StatusChip.jsx` |
| Hook | `useX.js` | `use-mobile.js` |
| Context | `XContext.jsx` | `AuthContext.jsx` |
| API module | `<domain>APIs.js` | `schoolSettingsAPIs.js` |
| Utility | camelCase `.js` | `axiosConfig.js`, `schoolLocale.js` |
| Function / variable | camelCase, verb-first | `getTeacherClasses`, `saveDraft` |
| Component | PascalCase | `WorkbenchTable` |
| Constant | UPPER_SNAKE_CASE | `API_BASE_URL`, `SIGNED_OUT_ENDPOINTS` |
| CSS class | kebab-case or utility | `page_bg`, `cta-section-bg` |
| Test file | `<unit>.test.mjs` in `tests/` | `gradingMath.test.mjs` |
| Route path | kebab-case | `/dashboard/admin/finance/invoices` |
| Branch | `<type>/<slug>` | `fix/teacher-invitation` |

**MUST** use one name for one concept across the app. A student is a student, not a `pupil` or `learner` in new code.

### 4. Modules and formatting

- **MUST** use ESM imports/exports.
- **MUST** use 4-space indentation, single quotes, and semicolons in new and edited code.
- **SHOULD** follow the file you are editing. The repo has some mixed quote/self-closing styles; do not reformat unrelated lines.
- **MUST** keep ESLint clean: `npm run lint` (0 errors). The config warns on unused vars; do not add new warnings.

### 5. Routing

- **MUST** declare routes in `src/App.jsx` with `lazy()` imports and a `Suspense` fallback.
- **MUST** wrap protected pages in `<ProtectedRoute requiredRole="…">`.
- **MUST** use `/dashboard/<role>/<area>/<resource>` and keep the role prefix.
- **MUST** add a redirect from an old URL when you move a page, instead of deleting the old path.
- **MUST** keep the route table readable: one route per line, grouped by area with a comment.

### 6. Pages and components

- **MUST** use function components and hooks. No class components.
- **MUST** keep one component per file; pages default-export, shared components may use named exports.
- **SHOULD** keep a page responsible for data loading and layout, and move repeated UI into `components/patterns/` or a local `components/` folder.
- **MUST** colocate feature-only components under the feature folder, not in the global `components/`.
- **MUST NOT** duplicate a pattern that already exists (table, badge, detail shell, wizard, empty state, skeleton).

### 7. Imports

- **SHOULD** use the `@/` alias for cross-cutting imports: `import { StatusChip } from '@/components/patterns'`.
- **SHOULD** use relative imports for nearby files in the same feature.
- **MUST** import the pattern library from its barrel (`@/components/patterns`), not from individual files.
- **MUST** include the file extension in relative imports (`./Foo.jsx`, `./utils.js`) to match the repo.

### 8. API layer

- **MUST** call the backend through `src/utils/axiosConfig.js`; never use `fetch` directly in a component.
- **MUST** put endpoint functions in a feature `services/<domain>APIs.js` module.
- **MUST** unwrap the backend envelope with `data.data` and map errors with the module's `unwrap()` helper.
- **MUST** use `LONG_REQUEST_TIMEOUT_MS` for downloads, uploads, and report generation.
- **SHOULD** keep auth/session calls in `AuthContext` and the bridge, not scattered.
- **MUST NOT** hardcode a backend URL; `API_BASE_URL` comes from `utils/apiConfig.js`.

```js
// services/exampleAPIs.js
import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (err, fallback) => {
    const data = err?.response?.data;
    return new Error(data?.errors?.[0]?.msg || data?.message || fallback);
};

export async function getThings() {
    try {
        const { data } = await apiClient.get('/api/things');
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load things'); }
}
```

### 9. State and contexts

- **MUST** use React context for app-wide state that already has one: `AuthContext`, `PWAContext`, `AcademicContext`, `LocaleReadyContext`.
- **MUST** keep screen state local unless another screen genuinely needs it.
- **MUST NOT** add Redux, MobX, or a new global store without agreement.
- **SHOULD** expose a typed hook (`useAuth`) and throw a clear error when used outside its provider.

### 10. Styling and design system

- **MUST** prefer Tailwind utilities and the tokens in `src/index.css`.
- **MUST** use the brand colour `#002684` (or `--color-brand`) for primary actions.
- **MUST** support dark mode through the existing `.dark` class and `utils/theme.js`.
- **MUST** use shadcn/Radix primitives in `components/ui/` for dialogs, inputs, labels, tooltips, and sheets.
- **MUST NOT** add a new Chakra usage. Chakra is legacy; do not expand it.
- **MUST NOT** inline a one-off status colour, badge, or button system. Use `StatusChip` and the pattern library.
- **SHOULD** keep spacing and radius on the existing scale; do not invent new values per screen.

### 11. Pattern library

Import from `@/components/patterns`. The contracts are in `components/patterns/README.md`.

| Pattern | Rule |
|---|---|
| `StatusChip` | One colour vocabulary; map new statuses in `STATUS_TONES` |
| `WorkbenchTable` | The list page: sort, search, filters, bulk actions, pagination, skeletons; row click opens a detail page, never a modal |
| `DetailPage` | The detail layout: header, stat strip, tabs, right rail |
| `Wizard` | Multi-step flows with resume and a review step |
| `ApprovalInbox` | Approvals as a destination with history |
| `EmptyState` | First-use, filtered, and error states; no blank screens |
| `FormKit` | Field, FormSection, Drawer, validation and drafts |
| `useKeyboardGrid` | Spreadsheet-style score/attendance entry |
| `ConfirmDestructiveDialog` | Confirm + type the record name + reason |
| `Timeline` | Lifecycle trail with user, time, action |
| `ToastHost` / `notify` / `pushToast` | Toasts confirm; critical errors render inline |
| `Skeletons` | Skeleton-first loading; the brand loader is app-boot only |

**MUST NOT** build a one-off table, status badge, detail modal, or spinner when a pattern exists.

### 12. Forms

- **MUST** use `FormKit` (`Field`, `FormSection`, `Drawer`) for new forms; keep errors beside fields.
- **SHOULD** validate on blur and show field-level errors, not a toast.
- **SHOULD** autosave long forms with `useFormDraft` and restore with `DraftRestoredNotice`.
- **MAY** use `react-hook-form` + `zod` (both installed) for complex new forms, but they are not the current default; match the surrounding form first.
- **MUST** use `ConfirmDestructiveDialog` for destructive actions and record the reason.

### 13. Feedback and loading

- **MUST** use `notify.success`, `notify.error`, or `notify.info` (or `pushToast`) and always pass a type.
- **MUST** keep exactly one `ToastHost`, mounted in `App.jsx`.
- **MUST** use the skeleton patterns for loading states; the branded full-screen loader is for app boot only.
- **MUST** render critical errors inline on the page, not only as a toast.

### 14. Responsive, PWA, and accessibility

- **MUST** design parent and teacher surfaces phone-first; admin is desktop-first.
- **MUST** keep the PWA install prompt, update banner, and offline banner working.
- **MUST** use semantic elements, labels, and alt text; keep keyboard navigation for grids and dialogs.
- **SHOULD** test the main flow at 360 px wide and with the keyboard.

### 15. Tests

- **MUST** use `node:test` + `node:assert/strict`, in `tests/<unit>.test.mjs`.
- **MUST** test pure logic (grading, CSV, password rules, service worker version) directly.
- **SHOULD** add a test for a bug fix that can be isolated.
- **MUST** run `npm test`, `npm run lint`, and `npm run build` before declaring a broad change done.

### 16. Environment and secrets

- **MUST** use the `VITE_` prefix only for values that are safe to ship in the browser bundle.
- **MUST NOT** put a secret in a `VITE_` variable. `SENTRY_AUTH_TOKEN` is build-only and never `VITE_`-prefixed.
- **MUST** read the backend URL from `VITE_API_URL`; `utils/apiConfig.js` intentionally throws when it is missing.
- **MUST NOT** commit `.env` or real credentials.

### 17. Git and pull requests

- **MUST** branch from `dev` and PR back into `dev`. `main` is promoted, not opened directly.
- **MUST** use Conventional Commits: `type(scope): summary` (`feat(...)`, `fix(...)`, `chore(...)`, `docs(...)`, `perf(...)`, `test(...)`, `ci: ...`).
- **MUST NOT** add co-author lines.
- **MUST** show the diff before applying a change; TeD pushes or approves pushes.
- **SHOULD** keep one logical change per PR and say what was checked (tests, lint, build, browser flow).

### 18. Checklists

**New page**
1. Add a lazy route in `App.jsx` under the correct role prefix.
2. Wrap it in `ProtectedRoute`.
3. Put the screen under `pages/application/<Role>Dashboard/`.
4. Use the pattern library for tables, detail, empty states, and loading.
5. Add an API module under the feature `services/`.
6. Check mobile, dark mode, and the loading/empty/error states.

**New API module**
1. Import `apiClient` from `utils/axiosConfig.js`.
2. Add a local `unwrap()` for error messages.
3. Return `data.data`, not the raw axios response.
4. Use `LONG_REQUEST_TIMEOUT_MS` for long operations.
5. Handle the failure path in the screen.

**PR**
1. Branch off `dev`.
2. `npm test`, `npm run lint`, `npm run build` pass.
3. No secrets, no `.env`, no co-author lines.
4. Diff reviewed before push.

### 19. Known deviations — do not copy

| Deviation | What to do instead |
|---|---|
| Chakra still used in 2 files | Use Tailwind + shadcn for new UI |
| `MockAPIswithLive.js` at the repo root | Keep it out of new work; it is a fixture |
| Relative `../../` imports dominate over `@/` | Prefer `@/` for cross-feature imports |
| Mixed quote and self-closing styles | Match the file; do not reformat unrelated lines |
| Four hand-rolled modal styles being migrated | Use `DetailPage` + `Drawer`/`ConfirmDestructiveDialog` |
| `react-hook-form` and `zod` installed but rarely used | Use `FormKit` first; RHF/zod only for complex new forms |
| One pre-existing lint warning in `SchoolProfilePage.jsx` | Do not add new warnings; fix that one only if you touch it |
