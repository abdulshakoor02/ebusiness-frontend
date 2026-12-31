# eBusiness CRM — Glassmorphism + Motion UI Revamp Plan

Status: execution plan for branch `feat/ui-glass-motion-revamp`
Owner: Lead + agent team
Scope: **UI/UX only**. No API, auth, permission, data-flow, route, or business-logic changes.

---

## 1. Inputs (the three reference tweets)

| Reference | What it contributes | What we adopt | What we reject |
| --- | --- | --- | --- |
| [@halfxai — 8 open-source UI motion libraries](https://x.com/halfxai/status/2137719526162858209) | Liquid Glass React, Motion (spring + layout), NumberFlow, dnd-kit, Animate UI, React Bits, Magic UI, Bézier easing | Layered glass surfaces with edge highlight + lens sheen; spring/layout motion; animated KPI numbers; precise easing curves | Drag-and-drop reordering and decorative text/background effects are out of scope (no functional need; risk to tables/forms) |
| [@tivollem — brand design token files](https://x.com/tivollem/status/2137520187469427037) | Consistency comes from tokens, not ad-hoc styling | Single source of truth in `globals.css`: color, glass tiers, radii, easing, durations. No component invents its own palette | Copying another brand's palette; our neutral + blue/indigo/emerald tone stays |
| [@heyyashd — motion skill](https://x.com/heyyashd/status/2138344840064807409) | Real spring physics, natural cursor interactions, seamless transitions; avoid "AI slop" (same transitions, unnecessary purple glows, robotic movement) | Subtle pointer spotlight on cards, spring hover/press, staggered reveals, `prefers-reduced-motion` support | Purple glow takeover, gratuitous full-page animation, bouncy overshoot on data-dense screens |

## 2. Non-negotiable constraints

1. **Keep the color tone.** Light/dark neutral base (zinc/oklch neutral), primary near-black/white, accent hues blue / indigo / emerald (plus existing amber/orange/pink semantic icon tints). No new dominant hue, no purple glow theme.
2. **Functionality must not break.** Every existing handler, hook, query key, permission check, route, form schema, modal flow, pagination, filter, export/print action, and API call stays intact. UI-only refactor.
3. **Glass is a layer, not a replacement.** Every glass surface has a solid fallback when Glass Mode is off. Content contrast must remain readable in light and dark.
4. **Accessibility.** Respect `prefers-reduced-motion`; keep focus rings, labels, keyboard behavior, and `aria-*`; don't animate large layout shifts; text contrast unchanged.
5. **No new runtime dependencies** unless explicitly approved by Lead. Use existing `framer-motion` (v12), Tailwind v4, Radix, `tw-animate-css`.
6. **Existing Next.js 16 + React 19 + React Compiler** build must stay green. Client components need `"use client"`.

### 2.1 Existing glass architecture on this branch (important)

`main` already ships a glass implementation that the revamp must **extend, not replace**:

- `src/app/light-glass.css` (imported by `src/app/layout.tsx`): light mode is *always* glass, with its own blue light palette (`--primary: #0075c9`) and rules keyed on `html:not(.dark)`, `[data-slot="card"]`, `[data-glass="panel"]`, `[data-glass="table-panel"]`, `[data-glass="auth-panel"]`, portals, etc. Dark mode uses `.dark` + `.glass`.
- `src/app/dashboard/dashboard.css` + `[data-glass="overview"]`: the dashboard has its own scoped visual language (`dashboard-hero`, `dashboard-card`, `dashboard-metric-*`, chart variables). Keep its palette and class names; add motion on top.
- `data-glass="..."` attributes are the existing hooks for surfaces (`canvas`, `ambient`, `panel`, `table-panel`, `toolbar`, `inset`, `table`, `auth-panel`, `brand`, `filters`, `overview`, ...). **Preserve every existing `data-glass` attribute and its CSS.** New polish should compose with them.
- Light mode must keep working without `html.glass`; the Glass Mode toggle is primarily a dark-mode switch today and must remain functional/persisted. Dark mode should default to glass unless the user opted out.
- New foundation primitives (`.glass-card`, `.glass-panel`, `.glass-subtle`, `GlassCard`, etc.) layer on top; do not delete or weaken the light-glass/dashboard rules.

## 3. Design language

### 3.1 Color (unchanged)
Keep all existing `:root` / `.dark` tokens in `globals.css`. Accent usage remains:
- blue `#3b82f6` → primary data/KPI accent
- indigo `#6366f1` → secondary accent
- emerald `#10b981` → positive/success
- amber/orange/pink → existing semantic icon tints only.

### 3.2 Glass tiers
Defined in `globals.css` and activated by `html.glass`:
- **Glass Mode default ON.** Root script adds `.glass` unless `localStorage["glass-mode"] === "false"`. Toggle in `ThemeToggle` still works and persists.
- `.glass-panel` — large surfaces (sidebar, topbar, dialogs, sheets, popovers): strongest blur + border + inset highlight.
- `.glass-card` — cards/KPI panels: medium blur, gradient fill, 1px inner top highlight, soft shadow.
- `.glass-subtle` — table headers, toolbars, inputs, badges: light blur and low-alpha fill.
- `.glass-pill` — nav active states, chips, segmented controls.
- `.glass-sheen` — optional diagonal specular highlight overlay (`::before`), pointer-events none.
- `.glass-surface` — adaptive: solid `var(--card)` when glass off, glass gradient when on (used by base `Card`, table containers, form panels).
- `.spotlight` — pointer-tracked radial highlight using `--spot-x` / `--spot-y`, low opacity, neutral/blue only.
- Light mode: white alpha fills + dark low-alpha borders; Dark mode: near-black alpha fills + white low-alpha borders. Never reduce text contrast.

### 3.3 Motion tokens
- `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)` (primary enter/exit)
- `--ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1)` (hover/expand)
- `--ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1)` (small press/active feedback only)
- Durations: micro 120–180ms, enter 350–500ms, page/section 500–700ms.
- Springs (framer-motion): `SPRING_SNAPPY { stiffness: 420, damping: 34, mass: 0.8 }`, `SPRING_GENTLE { stiffness: 260, damping: 28, mass: 0.9 }`.
- Page/section entrance: opacity + 12–16px rise, no scale on dense data.
- Lists/cards: stagger 40–70ms, capped; never re-animate on every filter change (use `once: true` for viewport reveals).
- Hover: lift ≤ 2px or shadow only; active press scale ≥ 0.98; no layout jump.
- Respect `prefers-reduced-motion`: all transforms/animations disabled via CSS media query and `MotionConfig reducedMotion="user"`.

### 3.4 UX principles
- Clear page hierarchy: `PageHeader` (title + one-line description + primary action) on every module.
- Consistent surfaces: page panels use `glass-surface`; KPI cards use `GlassCard`; tables sit inside a rounded glass panel with a glass header and hover rows.
- Keep density for data tables; increase breathing room on dashboard cards.
- Feedback: buttons show press state; loading uses glass skeletons; charts animate once.
- Natural cursor interaction: pointer spotlight only on large cards, subtle and neutral.

## 4. Shared component contracts (foundation — do not rename)

All new components live under `src/components/motion/` and are client components.

```ts
// src/lib/motion.ts
export const EASE_OUT_EXPO: [number, number, number, number];   // [0.16, 1, 0.3, 1]
export const EASE_OUT_QUINT: [number, number, number, number];  // [0.22, 1, 0.36, 1]
export const SPRING_SNAPPY: { type: "spring"; stiffness: 420; damping: 34; mass: 0.8 };
export const SPRING_GENTLE: { type: "spring"; stiffness: 260; damping: 28; mass: 0.9 };
export const fadeUp: Variants;
export const staggerItem: Variants;
export function staggerContainer(stagger?: number, delayChildren?: number): Variants;
export const viewportOnce: { once: true; amount: 0.2 };
```

```tsx
// src/components/motion/reveal.tsx
<Reveal delay? y? once? className?>{children}</Reveal>
<Stagger delay? stagger? once? className?>{children}</Stagger>
<StaggerItem className? y?>{children}</StaggerItem>
```

```tsx
// src/components/motion/animated-number.tsx
<AnimatedNumber
  value={number}
  format?={(n: number) => string}
  prefix? suffix? decimals? duration? className? ariaLabel?
/>
```
- Animates from previous value to new value with `EASE_OUT_EXPO`; formats with `Intl.NumberFormat` when `format` is absent; renders final value immediately under reduced motion.

```tsx
// src/components/motion/glass-card.tsx
<GlassCard interactive? spotlight? className? {...CardProps}>{children}</GlassCard>
```
- Wraps `Card`; adds `.glass-card`, hover lift/shadow, optional pointer spotlight overlay. Children remain `CardHeader/CardContent/CardFooter`.

```tsx
// src/components/motion/page-header.tsx
<PageHeader title description? icon?: LucideIcon actions?: ReactNode className? />
```

```tsx
// src/components/motion/ambient-background.tsx
<AmbientBackground />
```
- Fixed, pointer-events-none, slow blue/indigo/emerald blobs (same tone as today), static under reduced motion.

```ts
// src/components/motion/index.ts — barrel exporting all of the above
```

Base UI (`src/components/ui/**`, foundation-owned):
- `card.tsx`: rounded-2xl, `glass-surface`, refined border/shadow.
- `button.tsx`: add active press scale and smooth transitions; variants/sizes unchanged.
- `input.tsx`, `textarea.tsx`, `select.tsx`, `combobox.tsx`: glass-subtle fields, consistent focus ring.
- `table.tsx`: glass header (`glass-subtle`), row hover, consistent borders; structure unchanged.
- `badge.tsx`: rounded-full, glass tint; variants unchanged.
- `dialog.tsx`, `alert-dialog.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `popover.tsx`, `tooltip.tsx`: `.glass-panel` surfaces, soft entrance/exit motion via data-state classes; behavior unchanged.
- `skeleton.tsx`: subtle shimmer; `tabs.tsx`, `switch.tsx`, `accordion.tsx`, `separator.tsx`, `avatar.tsx`: motion/glass polish, behavior unchanged.
- `chart.tsx`: use CSS variables (`var(--card)`, `var(--border)`, `var(--foreground)`) instead of `hsl(var(--...))`.

## 5. File ownership (disjoint write scopes)

| Owner | Write scope | Deliverable |
| --- | --- | --- |
| design-research | `docs/ui-revamp-research.md` | Library/pattern research, do/don't, per-tweet takeaways |
| foundation | `src/app/globals.css`, `src/lib/motion.ts`, `src/components/motion/**`, `src/components/ui/**` except `sidebar.tsx` | Design tokens, motion primitives, base UI glass polish |
| shell | `src/components/layout/**`, `src/components/ui/sidebar.tsx`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/loading.tsx`, `src/app/page.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/providers/Providers.tsx`, `src/app/layout.tsx`, `src/app/light-glass.css` | Glass shell, animated nav, login, loading, MotionConfig, default-on dark glass, light-glass refinements |
| dashboard | `src/app/dashboard/page.tsx`, `src/app/dashboard/dashboard.css`, `src/components/dashboard/**` | Add motion + animated numbers + stagger to existing dashboard primitives; preserve data/logic and `data-glass="overview"` styling |
| leads-list | `src/app/dashboard/leads/page.tsx`, `src/app/dashboard/leads/categories/**`, `src/app/dashboard/leads/sources/**` | Leads list + categories + sources revamp |
| leads-detail | `src/app/dashboard/leads/new/**`, `src/app/dashboard/leads/[id]/**`, `src/app/dashboard/leads/components/**` | Lead detail/new + modals revamp |
| admin | `src/app/dashboard/products/**`, `tenants/**`, `users/**`, `company-info/**`, `ai-chat/**`, `permissions/**`, `access-management/**` | Admin module pages revamp |
| qa | `docs/ui-revamp-qa.md` + minimal fixes after all others complete | Build/lint/typecheck, diff review, regression check |

Rules:
- Only edit files in your scope. Need a shared primitive change? Message the Lead instead of editing another owner's file.
- Never touch hooks, API routes, `src/lib` (except `motion.ts`), schemas, auth, or permission logic.
- Keep all existing `data-*`, handlers, props, and component exports.
- Run `bunx tsc --noEmit` (or at least verify your files parse) before completing.

## 6. Execution phases

1. **Foundation (blocking):** tokens + motion primitives + base UI polish. Lead reviews exports against contracts.
2. **Fan-out (parallel):** shell, dashboard, leads-list, leads-detail, admin.
3. **QA (after all):** `bunx tsc --noEmit`, `bun run lint`, `bun run build`; grep for hardcoded `bg-white`/`hsl(var(--`/purple glow regressions; verify routes and handlers untouched; smoke-test login page and dashboard shell.
4. **Lead integration:** review `git diff`, fix conflicts, commit, push branch, open PR against `main` with summary + screenshots/verification notes.

## 7. Acceptance criteria

- [ ] Glass Mode is on by default (unless user opted out) and toggle still persists/works in light + dark.
- [ ] Sidebar/topbar/cards/tables/modals/forms share one glass + motion language; no purple glow takeover.
- [ ] Dashboard KPI numbers animate; charts render with valid CSS-variable theming; no visual overflow in light/dark.
- [ ] Every module page has a consistent `PageHeader`; tables/panels use `glass-surface`; no raw `bg-white dark:bg-zinc-950` panels remain in touched pages.
- [ ] All routes, permission checks, filters, pagination, modals, CRUD flows, and API calls are unchanged in behavior.
- [ ] `prefers-reduced-motion` disables non-essential animation.
- [ ] `bunx tsc --noEmit`, `bun run lint`, and `bun run build` pass (or only pre-existing failures remain, documented).
- [ ] PR opened against `main` from `feat/ui-glass-motion-revamp`.
