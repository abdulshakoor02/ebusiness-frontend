# eBusiness CRM — UI Revamp QA Report

- Branch: `feat/ui-glass-motion-revamp`
- Base commit: `a26703d` (Merge PR #15)
- QA date: 2026-12-31
- Scope: verify tasks 2–7 + 9 (all complete), fix only build/type/lint errors introduced by the revamp, review diffs for functional/style regressions.
- Result: **PASS** — no revamp-introduced type, build, or lint errors; no fixes were required.

## 1. Commands and results

| # | Command | Result |
| --- | --- | --- |
| 1 | `./node_modules/.bin/tsc --noEmit --incremental false` | **PASS** — exit 0, no output. |
| 2 | `bun run lint` | **Exit 1, pre-existing only** — 92 problems (52 errors, 40 warnings). Baseline at HEAD: 93 problems (52 errors, 41 warnings). Same 52 errors, one *fewer* warning. Details in §2. |
| 3 | `bun run build` | **PASS** — exit 0, Next.js 16.1.6 (Turbopack), compiled in 23.2s, 18/18 static pages generated. All routes built, including `/`, `/dashboard`, `/dashboard/leads`, `/dashboard/leads/[id]`, `/dashboard/leads/new`, admin and access-management routes. |
| 4 | `git diff --stat` | 65 tracked files changed, +2235 / −926. Untracked: `docs/`, `remediation-log/`, `src/components/motion/`, `src/lib/motion.ts`. |
| 5 | Production smoke test (`next start -p 4317`) | **PASS** — `/` → 200 (13,958 bytes, title `eBusiness CRM`, `glass-mode` boot script present); `/dashboard` → 307 to `/api/auth/signin?callbackUrl=%2Fdashboard`; `/dashboard/leads` → 307 to signin; no runtime/compile errors in server log. Server stopped afterward (port 4317 closed). |
| 6 | `git status --short` | Only expected `src/**` modifications plus untracked `docs/`, `remediation-log/`, `src/components/motion/`, `src/lib/motion.ts`. Nothing staged (`git diff --cached` empty). No `.env` tracked or staged. |

Note: `bun run start` hardcodes port 4000, so the smoke test used `./node_modules/.bin/next start -p 4317` on a free port. The root page is a client component with a pre-existing `mounted` guard, so the login form is client-rendered; the 200 response confirms the route compiles and serves the shell.

## 2. Lint attribution (pre-existing vs new)

Attribution was done without `git stash`: a clean detached worktree at HEAD was created (`git worktree add --detach /tmp/qa-baseline HEAD`, `node_modules` symlinked) and ESLint JSON output was compared file-by-file, rule-by-rule, line-by-line against the working tree.

- Current: **52 errors, 40 warnings** (32 files).
- Baseline: **52 errors, 41 warnings** (same 32 files).
- New errors: **0**. New warnings: **0**.
- All line-level differences are line-number shifts caused by added imports/wrappers (e.g. `leads/page.tsx` `set-state-in-effect` moved from L72 to L105; `sidebar.tsx` `purity` moved L611 → L614).
- One warning disappeared in `src/app/dashboard/leads/[id]/page.tsx` (9 → 8 messages), an improvement from removed unused imports.

Pre-existing error breakdown (identical at baseline):

| Rule | Count | Examples |
| --- | --- | --- |
| `@typescript-eslint/no-explicit-any` | 38 | `src/hooks/**`, `src/lib/pdf-generator.ts`, `ai-chat/page.tsx`, `role-permissions/page.tsx`, `tenants/components/TenantForm.tsx` |
| `react-hooks/set-state-in-effect` | 10 | `leads/page.tsx`, `company-info/page.tsx`, `EditInvoiceModal.tsx`, `EditReceiptModal.tsx`, `TenantForm.tsx`, `ThemeToggle.tsx`, `src/app/page.tsx`, `role-permissions/page.tsx` (×2), `PermissionsContext.tsx` |
| `react/no-unescaped-entities` | 2 | `ai-chat/page.tsx` |
| `react-hooks/purity` | 1 | `src/components/ui/sidebar.tsx` (pre-existing `Math.random` in skeleton) |
| `@typescript-eslint/no-empty-object-type` | 1 | `src/hooks/usePermissions.ts` |

No lint errors exist in the new files (`src/lib/motion.ts`, `src/components/motion/**`).

## 3. Diff review

Token counts for every changed tracked file were compared against `git show HEAD:<file>` to detect removed behavior without relying on diff line context (re-indentation can make removed lines look like deletions).

| Check | Result | Evidence |
| --- | --- | --- |
| Removed handlers (`onClick`, `onChange`, `onSubmit`, `onValueChange`, `onSelect`) | **None** | Per-file token counts never decreased vs HEAD. |
| Removed `mutate(`, `router.push`, `hasPermission` | **None** | Per-file token counts never decreased vs HEAD. |
| Removed `data-glass` attributes | **None** | `data-glass=` count never decreased in any changed file (29 removed lines were re-indented/rebuilt with the attribute retained; 62 added). `data-glass="ambient"` moved from `dashboard/layout.tsx` into `AmbientBackground`, which renders `data-glass="ambient"` and `aria-hidden="true"`. |
| Hook / API / auth / schema files changed | **None** outside allowed scopes | `git diff --name-only` contains no `src/hooks/**`, `src/context/**`, `src/lib/pdf-generator.ts`, `src/lib/permissions/**`, API routes, or schema files. `src/components/auth/LoginForm.tsx` is the only auth-adjacent change and is in the shell write scope. `src/lib/motion.ts` is a new foundation file explicitly allowed by plan §4/§5. |
| Hardcoded `bg-white dark:bg-zinc-950` regressions | **No new panels** | 7 files removed occurrences. Two existing lines (`leads/[id]/page.tsx` Accordion, `InvoiceCard.tsx`) gained `glass-surface` but already carried the raw classes in HEAD. Remaining occurrences are pre-existing — see §5. |
| `hsl(var(--...))` regressions | **None added** | Only new occurrence is a comment in `ui/chart.tsx` explaining the unwrap helper. `chart.tsx` now normalizes legacy wrappers to bare `var(--token)`. One pre-existing occurrence remains in `ui/sidebar.tsx:486` (see §5). |
| Purple/violet glow additions | **None** | Diff grep for `purple|violet|139,92,246|#8b5cf6|#a855f7|#7c3aed` in added lines found no glow/surface additions. Existing violet KPI icon tint in `dashboard.css` is unchanged. |
| `motion/react` imports | **None** | All motion imports use `framer-motion` (already a dependency). |
| New dependencies | **None** | `package.json`, `bun.lock`, `package-lock.json` unchanged. |
| `aria-*` attributes | **Preserved** | Only change is `aria-hidden` moving with the ambient element into `AmbientBackground`. |

## 4. CSS / component consistency

- `src/app/light-glass.css`: additions only (+46 lines, no deletions or weakened rules). New rules are scoped to `html:not(.dark)` for the sidebar active pill, hover tint, sidebar header sheen, and topbar shadow. Light-mode glass architecture remains intact.
- `src/app/dashboard/dashboard.css`: additions/refinements only; existing `[data-glass="overview"]` selectors and palette preserved. The shared `.dashboard-error-card, .dashboard-loading` margin rule was split so loading skeletons get their own layout; no existing visual rule was removed for error cards. Reduced-motion block expanded to cover the new hover transitions.
- `src/app/globals.css`: new glass tiers have solid fallbacks (`.glass-surface`, `.glass-card`, `.glass-panel`, `.glass-subtle`, `.glass-pill`) and glass-on variants under `.glass`; tokens added without changing existing `:root`/`.dark` colors. Reduced-motion kill switch added.
- Import order in `src/app/layout.tsx` is `globals.css` then `light-glass.css`; light-glass selectors such as `html:not(.dark) [data-slot="card"]` are more specific than `.glass .glass-surface`, so light mode keeps its palette even though the root script now adds `html.glass` by default.
- `src/components/ui/**` primitives consistently compose existing `data-slot` hooks with `glass-*` classes; no duplicate selectors or conflicting light-mode overrides found.
- Root boot script: adds `glass` unless `localStorage["glass-mode"] === "false"`; removes it on explicit `"false"`. `ThemeToggle` persists the toggle, updates the class, and dispatches `glassModeChange`; in light mode it shows a disabled "Blue Glass · On" state, matching "light mode is always glass".
- Reduced motion: `MotionConfig reducedMotion="user"` in `Providers`; `Reveal`/`Stagger`/`GlassCard`/`AnimatedNumber` use `useReducedMotion`; `AnimatedNumber` renders the final value immediately under reduced motion; CSS `@media (prefers-reduced-motion: reduce)` in `globals.css`, `dashboard.css`, and `light-glass.css`.

## 5. Residual issues (all pre-existing or out of QA scope)

1. **52 pre-existing lint errors** remain (breakdown in §2). They exist identically at HEAD and are not in revamp-owned new code. `bun run lint` therefore still exits 1.
2. **Pre-existing raw panel classes** remain in touched files: `leads/[id]/page.tsx` (3: Accordion panel + appointment/follow-up inset rows), `components/InvoiceCard.tsx` (1), `components/InvoicePreviewModal.tsx` (1), `components/ReceiptPreviewModal.tsx` (1). The two preview modals intentionally use a solid background for document fidelity; the others are redundant with `data-glass`/`glass-surface` and predate the revamp. Acceptance criterion §7.4 is therefore **partial**.
3. **Pre-existing invalid color wrapper**: `src/components/ui/sidebar.tsx:486` uses `shadow-[0_0_0_1px_hsl(var(--sidebar-border))]` / `hsl(var(--sidebar-accent))`. The tokens are `oklch`/hex, so the shadow may not render; unchanged from HEAD.
4. **No browser visual QA**: light/dark, glass-off, reduced-motion, and overflow/contrast were not verified visually (no browser/screenshot tooling in this QA pass). Recommended manual check before merge.
5. **Untracked `remediation-log/`** contains `backups/package.json.20260411-223541.bak`; it is not staged and must not be committed. No `.env*` is tracked or staged.
6. **Server warnings** (pre-existing, unrelated): `next start` warns that it does not work with `output: standalone`; build warns the `middleware` convention is deprecated in favor of `proxy`.
7. **PR not opened**: QA was instructed not to commit or push; opening the PR against `main` is the Lead's integration step.

## 6. Fixes made

None. No type, build, or lint errors were introduced by the revamp, so no source changes were made by QA.

## 7. Acceptance criteria (plan §7)

| Criterion | Status | Notes |
| --- | --- | --- |
| Glass Mode on by default unless opted out; toggle persists/works in light + dark | **PASS** | Root boot script defaults `.glass` on; `ThemeToggle` persists `glass-mode`, updates class, emits event; light mode stays glass (toggle shown as always-on). Verified by code review and SSR script presence. |
| Sidebar/topbar/cards/tables/modals/forms share one glass + motion language; no purple glow takeover | **PASS** | Shell, primitives, and motion components use the shared tokens/classes; no purple/violet glow additions. |
| Dashboard KPI numbers animate; charts use valid CSS-variable theming; no overflow light/dark | **PASS (code/build)** | `AnimatedNumber` wired into dashboard primitives; `chart.tsx` normalizes `hsl(var(...))`; `dashboard.css` stagger geometry preserves grid. Overflow/contrast not visually verified — see §5.4. |
| Every module page has a consistent `PageHeader`; tables/panels use `glass-surface`; no raw `bg-white dark:bg-zinc-950` panels remain in touched pages | **PARTIAL** | `PageHeader` present on all module pages (access-management pages get it from `layout.tsx`; dashboard keeps its existing hero; `permissions/page.tsx` is a redirect). Tables/panels use `glass-surface`. Pre-existing raw panels remain in 4 touched files (§5.2); no new ones were introduced. |
| Routes, permission checks, filters, pagination, modals, CRUD, API calls unchanged | **PASS** | No handler/permission/mutate/router token decreases; no hooks/API/schema edits; build succeeds; `/dashboard` auth redirect verified. Static review, not full click-through. |
| `prefers-reduced-motion` disables non-essential animation | **PASS** | Global CSS kill switch + `MotionConfig reducedMotion="user"` + per-primitive `useReducedMotion` + final-value rendering in `AnimatedNumber`. |
| `tsc`, `lint`, `build` pass (or only pre-existing failures documented) | **PASS** | `tsc` and `build` clean; `lint` has only the 52 pre-existing errors, identical to baseline. |
| PR opened against `main` from `feat/ui-glass-motion-revamp` | **N/A (Lead)** | QA instructed not to commit/push. |
