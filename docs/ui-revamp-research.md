# eBusiness CRM — Glass + Motion Research

Status: research input for `docs/ui-revamp-plan.md` (branch `feat/ui-glass-motion-revamp`).
Owner: design-research. Scope: **research + recipes only** — no runtime dependencies added, no source changes.
Companion doc: [ui-revamp-plan.md](./ui-revamp-plan.md) §1, §3, §4.

---

## 1. Per-tweet takeaways

### Tweet 1 — [@halfxai: 8 open-source UI motion libraries](https://x.com/halfxai/status/2137719526162858209)

- **Liquid Glass React** ([rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react), ~7.3k★): edge bending/refraction, blur, saturation, chromatic aberration, elasticity. It renders SVG displacement filters and the README itself warns Safari/Firefox only partially support displacement. **Take the visual idea (lens edge, top highlight, frost, inner shadow), not the dependency** — SVG `feDisplacementMap` per card is expensive and inconsistent, and we have tables, dialogs and dark mode to keep readable.
- **Motion** ([motiondivision/motion](https://github.com/motiondivision/motion)): spring physics, layout animations (`layout`, `layoutId`), variants + orchestration (`stagger`, `delayChildren`, `when`), gestures, `MotionConfig`. We already have `framer-motion@12` — same API surface, imported from `framer-motion` (not `motion/react`). This is our motion engine.
- **NumberFlow** ([barvian/number-flow](https://github.com/barvian/number-flow), ~8.3k★): per-digit rolling numbers, `Intl.NumberFormat`-based formatting, respects `prefers-reduced-motion` via `useCanAnimate`. **Emulate** with `requestAnimationFrame` + `EASE_OUT_EXPO` + `tabular-nums` (see §3.6); do not add the custom-element dep.
- **dnd-kit**: realistic drag/reorder. **Skip** — no product need; drag reorder on CRM tables/forms is a regression risk.
- **Animate UI / React Bits / Magic UI**: copy-paste component galleries (shadcn-style). **Skip the packages**, but adopt the *patterns*: layoutId active pill, staggered reveal, number ticker, spotlight hover. We rebuild these in `src/components/motion/**`.
- **bezier-easing** ([npm](https://www.npmjs.com/package/bezier-easing)): cubic-bezier curve evaluator equivalent to CSS `cubic-bezier(...)`. **Skip the dep** — CSS custom properties for CSS animations, `[x1,y1,x2,y2]` arrays for framer-motion tweens (verified in Motion's [transitions docs](https://motion.dev/docs/react-transitions)).

### Tweet 2 — [@tivollem: 147k★ design-token repo](https://x.com/tivollem/status/2137520187469427037)

- Public coverage points to the "DESIGN.md" family of agent-readable token files ([awesome-design-md](https://pickopensource.com/project/awesome-design-md)): plain-text palette, typography, radii, spacing, component recipes; drop the file in a repo and the agent applies it consistently.
- **Takeaway: consistency comes from tokens, not per-component taste.** For us that means every glass tint, radius, easing and duration is declared once in `src/app/globals.css` and `src/lib/motion.ts`, and components consume the variable — never a raw hex, never a bespoke `cubic-bezier`, never a one-off `bg-white`.
- **Reject:** copying another brand's palette. Our neutral base + blue/indigo/emerald accents stay (plan §2.1, §3.1). We are writing the token file for *this* app, not importing one.

### Tweet 3 — [@heyyashd: motion skill + interactive widget animations](https://x.com/heyyashd/status/2138344840064807409)

Public write-ups of the skill ([Wink Pings](https://wink.run/pings/content/245815), [Voltable](https://www.voltable.com/blog/posts/2026-12-14-heyyashd-motion-design-skill)) summarise the argument as **four "AI animation" tells** — fade-in + translateY(20px), pulsing neon glows, drifting keyframe loops, counters that jump the layout — and **five rules**: springs over symmetric ease-in-out; cross-fade state changes instead of hard swaps; fix geometry/radii before animating; cut anything hitting two tells; keep motion deterministic, not timer-driven.

- **Adopt:** spring hover/press with damping (not `ease-in-out`), cross-faded label/state changes, concentric radii and fixed-width digits, one focus action per beat, pointer-following spotlight driven by pointer position.
- **Adapt to a data app:** the tweet's "fade + 12px rise" is not banned, it is *rationed* — used once per section entrance, paired with our easing, staggered and capped, never on every element on every filter change.
- **Reject:** purple glow, full-page choreography, bouncy overshoot on dense tables, "guided cursor" demo tricks.

---

## 2. Library-by-library decision

| Library | What it gives | Decision | How we get it |
| --- | --- | --- | --- |
| `liquid-glass-react` | SVG-displacement liquid glass, elasticity, chromatic aberration | **No** | CSS `backdrop-filter` + gradient fill + inset highlight + `::before` sheen. No SVG filters (perf, Safari/Firefox partial support, a11y). |
| `motion` (as `framer-motion` 12) | Springs, layout/layoutId, variants, stagger, `MotionConfig`, `useReducedMotion` | **Yes (existing)** | Import from `framer-motion`. Tokens in `src/lib/motion.ts`; `MotionConfig reducedMotion="user"` in providers (shell owner). |
| `@number-flow/react` | Rolling digit odometer, Intl formatting | **No** | `AnimatedNumber` rAF tween from previous to next value (§3.6). |
| `dnd-kit` | Sortable/draggable lists | **No** | Out of scope. |
| Animate UI / React Bits / Magic UI | Copy-paste animated components | **No** | Re-implement the 4 useful patterns in `src/components/motion/**` with CSS/framer. |
| `bezier-easing` | JS bezier evaluation | **No** | CSS `--ease-*` tokens + framer cubic-bezier arrays. |
| `@radix-ui` / shadcn primitives | Dialog, sheet, popover, dropdown, tooltip | **Yes (existing)** | Keep behavior; add data-state CSS entrance + `.glass-panel` (foundation owner). |

**Import rule:** `framer-motion` only. Do not import `motion/react` (not installed). Do not add `"use client"` to files that don't need it; every new `src/components/motion/*` is a client component.

---

## 3. Recipes for THIS app

### 3.1 Glass CSS layers (globals.css — foundation owner)

Tokens already exist (`--glass-bg`, `--glass-bg-subtle`, `--glass-border`, `--glass-shadow`, `--glass-highlight`). Extend with the tiers in plan §3.2. Reference implementation shape:

```css
.glass .glass-surface {
  background: linear-gradient(135deg, var(--glass-bg) 0%, var(--glass-bg-subtle) 100%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow), inset 0 1px 0 var(--glass-highlight);
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  position: relative;
  isolation: isolate;
}
/* solid fallback: glass OFF */
:root:not(.glass) .glass-surface { background: var(--card); border-color: var(--border); box-shadow: 0 1px 2px oklch(0 0 0 / 0.05); }

/* tiers: panel = 24px blur, card = 16px, subtle = 8px, pill = 12px */
.glass-sheen::before { /* diagonal specular, pointer-events:none, opacity .5, only on .glass */ }

.spotlight { --spot-x: 50%; --spot-y: 0%;
  background: radial-gradient(260px circle at var(--spot-x) var(--spot-y),
    oklch(0.62 0.16 255 / 0.10), transparent 65%); pointer-events: none; }
```

Rules: one blur layer per surface, never nested; no blur on table rows/cells (blur on the panel, not 200 rows); text always sits on `--card`-level contrast (light: ≥0.65 alpha fill; dark: `oklch(0.2 0 0 / .55)`); `@supports not (backdrop-filter: blur(1px))` falls back to solid; disable blur under `prefers-reduced-transparency: reduce`; add a 250–300ms `background/border/box-shadow` transition for the Glass Mode toggle (already present).

### 3.2 Spring + easing presets (src/lib/motion.ts — foundation owner)

Use the exact exports in plan §4; this is how they map to intent:

| Token | Value | Use for |
| --- | --- | --- |
| `EASE_OUT_EXPO` | `[0.16, 1, 0.3, 1]` | Entrances, reveals, AnimatedNumber, chart fade |
| `EASE_OUT_QUINT` | `[0.22, 1, 0.36, 1]` | Hover/expand, dropdown/popover, accordion |
| `--ease-spring` (CSS only) | `cubic-bezier(0.34, 1.4, 0.64, 1)` | Active press feedback (`scale(0.97)`) — small elements only |
| `SPRING_SNAPPY` | `{type:"spring", stiffness:420, damping:34, mass:0.8}` | Button/card hover, nav pill, small toggles |
| `SPRING_GENTLE` | `{type:"spring", stiffness:260, damping:28, mass:0.9}` | Dialog/sheet, large panel expand |

Never pass `bounce`-style overshoot to table rows, KPI numbers or page containers. Durations: micro 120–180ms, enter 350–500ms, section 500–700ms; stagger 40–70ms, capped so the last item starts ≤ 400ms after the first.

### 3.3 Stagger (`Stagger` / `StaggerItem`)

`staggerContainer(0.05, 0.05)` for card grids (6–8 KPI cards); `0.07` for activity/list rows. `viewportOnce = { once: true, amount: 0.2 }`. Cap the number of staggered children (slice or `Math.min(index, 8) * stagger`) so long tables don't cascade for seconds. **Do not re-key or remount the container on filter/search/pagination** — animate the container once, let rows update in place.

### 3.4 Hover / press micro-interactions

- **Button:** `transition-colors` for surfaces; `active:scale-[0.97]` with `transition-transform duration-150` (or framer `whileTap={{scale:0.97}}`), `focus-visible:ring-[3px]` unchanged. No hover scale on buttons (only shadow/background shift) — scale on hover moves neighbors' perception and hurts dense toolbars.
- **GlassCard interactive:** `whileHover={{ y: -2 }}` with `SPRING_SNAPPY`; shadow deepens; no `scale`. Press on clickable cards only: `whileTap={{ scale: 0.99 }}`.
- **Table row:** background tint only (`hover:bg-accent/50`), 150ms; no transform, no shadow.
- **Icon buttons:** background + icon color; optional 1.05 icon scale, 150ms.
- **Reduced motion:** `MotionConfig reducedMotion="user"` covers framer; CSS `@media (prefers-reduced-motion: reduce) { *, ::before, ::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }` plus `transform: none` for hover lifts.

### 3.5 Pointer spotlight (`GlassCard spotlight` / `.spotlight`)

- Attach `onPointerMove` on the card; write `--spot-x`/`--spot-y` in px or % via a ref style (no React state per move). Throttle with `requestAnimationFrame`; reset on `onPointerLeave` (`opacity: 0`).
- Only for `(hover: hover) and (pointer: fine)` — guard with `window.matchMedia` or a CSS `@media` so touch devices skip the listener. Skip entirely when `prefers-reduced-motion: reduce`.
- Opacity 0.08–0.12, neutral or blue only (`oklch(0.62 0.16 255 / .10)`), radius ~260px, `pointer-events: none`, above the glass background but below content (`z-index` within the isolated card).
- Apply only to large cards (KPI, chart cards, stat panels), not to tables, inputs or rows.

### 3.6 Animated numbers (`AnimatedNumber`)

- Keep a `displayValue` ref; on `value` change animate from the previous displayed value over `duration` (default ~700ms) with easeOutExpo: `1 - Math.pow(1 - t, 4)` (close to the token curve) — or use framer `animate()` with `EASE_OUT_EXPO`. Update via rAF; cancel on unmount.
- Format with `Intl.NumberFormat` unless `format` is passed; apply `prefix`/`suffix`/`decimals` after rounding. Render `font-variant-numeric: tabular-nums` and a stable `min-width` (e.g. `ch` based or the formatted final string) so the counter never shifts the layout.
- Render the final value immediately when `prefers-reduced-motion: reduce`; expose `aria-label` with the final value and `aria-live="off"` (avoid screen-reader spam every frame) — `ariaLabel` prop carries the full string.
- On first mount animate 0 → value only if the card is entering; when data refetches, tween old → new. Never animate from 0 on every refetch.

### 3.7 Page-header entrance (`PageHeader`)

- Title: `opacity 0→1`, `y 8→0`, 400ms `EASE_OUT_EXPO`, delay 0. Description: same, delay 0.06. Actions: same, delay 0.1. No scale, no blur. Wrap in `Reveal`/`motion.div` with `initial`/`animate` (not `whileInView`; it's above the fold).
- Icon chip: 28–32px rounded-xl glass-subtle, optional one-shot scale 0.96→1 on mount only.
- Header must remain a single row at desktop; actions wrap on mobile; animation must not change measured height (animate transform/opacity only).

### 3.8 Chart entrance

- Recharts `isAnimationActive` once per mount: `animationDuration={600}`, `animationEasing="ease-out"`, `animationBegin={0}`; keep the chart's `key` stable across filter/date changes so it does not replay. If the data set changes, let Recharts transition or remount only when the chart type changes.
- Wrap the chart card in `Reveal`/`StaggerItem` (opacity + 12px rise); do not animate axis/labels individually.
- Chart theming: replace `hsl(var(--...))` with `var(--card)`, `var(--border)`, `var(--foreground)`, `var(--chart-1..5)` per plan §4; tooltip cursor `fill-muted`.

### 3.9 Shell / overlay motion

- Sidebar active item: one `layoutId="nav-active"` pill with `SPRING_SNAPPY`; `.glass-pill` background. Must not move when the sidebar collapses (no `layout` on the container).
- Dialog/Sheet/Popover/Dropdown/Tooltip: CSS `data-[state=open]:animate-in fade-in-0 zoom-in-95` / `data-[state=closed]:animate-out fade-out-0 zoom-out-95`, `duration-150`–`200`, `ease-out`; `transform-origin` from Radix's CSS vars where available. Keep Radix focus trap, escape/outside-click and `aria-*` untouched. No spring bounce on dialogs (they contain forms).
- Skeleton: slow shimmer (1.5–2s) or pulse; no skeleton that shifts layout when real content arrives — match the final height.
- Loading route (`loading.tsx`): glass skeleton blocks with the same grid as the real dashboard; no spinner takeover.

### 3.10 Ambient background

Fixed, `pointer-events: none`, `aria-hidden`, `-z-10` behind content; 2–3 blobs in existing blue/indigo/emerald at low opacity (≤ 0.10 light, ≤ 0.16 dark), 30–60s slow drift or static; disable drift under reduced motion. Never place blobs behind table text at high opacity; the glass panels already carry the frosted look.

---

## 4. Anti-patterns (reject in review)

1. **Purple/violet glow.** No `shadow-[0_0_40px_rgba(139,92,246,...)]`, no gradient borders in purple. The existing `violet` KPI icon tint in `dashboard.css` is a pre-existing semantic icon color and may stay, but it must not become a glow or a surface wash.
2. **The same transition everywhere.** One `ease-in-out` on buttons, cards and menus is the #1 tell. Buttons use `--ease-spring`/`SPRING_SNAPPY`, entrances `EASE_OUT_EXPO`, overlays `EASE_OUT_QUINT`.
3. **Fade + 20px rise on everything.** Our rise is 12–16px and appears once per section, staggered and capped — not on every row on every render.
4. **Layout shift while animating.** No animated width/height on counters, no scale on cards that changes hit areas, no content reflow on hover. Numbers use tabular-nums + reserved width; skeletons match final dimensions.
5. **Low contrast on glass.** Glass must never lower text contrast; never reduce card alpha below the tokens; no white text on light glass. Check light + dark + Glass OFF.
6. **Over-animation.** One focus action per beat; no continuous loops except ambient background; no parallax, no page transitions, no marquee.
7. **Overshoot on data.** No spring bounce on tables, pagination, form fields, KPI numbers, dialogs.
8. **Perf traps.** No `backdrop-filter` on rows or on many stacked elements; no `feDisplacementMap`; no animating `box-shadow`/`filter` on scroll; no `will-change` left on permanently; keep listeners rAF-throttled and pointer-only.
9. **Breaking interaction.** Motion wrappers must keep `pointer-events` and z-index sane; overlays are `pointer-events: none`; never delay a click handler for an exit animation; keep Radix behavior and keyboard focus.
10. **Re-animating on state change.** Filter, search, sort, pagination and refetch must not replay entrance animations; viewport reveals use `once: true`.
11. **Hard-cut state swaps.** Toggle labels ("Monthly"/"Lifetime") and badges cross-fade (150–200ms) rather than swapping at frame 0.
12. **Reduced motion forgotten.** Every transform-based recipe needs the CSS kill switch; framer gets `reducedMotion="user"`; AnimatedNumber renders final value.

---

## 5. Implementation checklist (mapped to plan §4)

| Plan §4 component | Recipe to apply | Owner |
| --- | --- | --- |
| `src/lib/motion.ts` | §3.2 tokens exactly (`EASE_OUT_EXPO`, `EASE_OUT_QUINT`, `SPRING_SNAPPY`, `SPRING_GENTLE`, `fadeUp`, `staggerItem`, `staggerContainer`, `viewportOnce`) | foundation |
| `Reveal` / `Stagger` / `StaggerItem` | §3.3, §3.7; `once` default true, capped stagger, reduced-motion safe | foundation |
| `AnimatedNumber` | §3.6 rAF + Intl + tabular-nums + reduced-motion immediate | foundation |
| `GlassCard` | §3.1 `.glass-card`, §3.4 hover −2px, §3.5 spotlight overlay | foundation |
| `PageHeader` | §3.7 staggered title/description/actions, icon chip | foundation |
| `AmbientBackground` | §3.10 fixed, pointer-events-none, blue/indigo/emerald, static under reduced motion | foundation |
| `card.tsx` | `rounded-2xl`, `glass-surface` (solid fallback) | foundation |
| `button.tsx` | §3.4 press scale only, 150ms, variants unchanged | foundation |
| `input/textarea/select/combobox` | `glass-subtle` field, consistent focus ring, no motion beyond focus transition | foundation |
| `table.tsx` | `glass-subtle` header, hover row tint only, no transforms | foundation |
| `badge.tsx` | `rounded-full` glass tint, variants unchanged | foundation |
| `dialog/alert-dialog/sheet/dropdown/popover/tooltip` | §3.9 data-state enter/exit 150–200ms, `.glass-panel`, no bounce | foundation |
| `skeleton.tsx` | §3.9 shimmer, dimensions match final content | foundation |
| `tabs/switch/accordion/separator/avatar` | layoutId/thumb spring or 150ms color, `.glass-pill`, no behavior change | foundation |
| `chart.tsx` | §3.8 CSS-var theming (`var(--card)` etc.), no `hsl(var(--...))` | foundation |
| `Providers.tsx` | `MotionConfig reducedMotion="user"` wrapper | shell |
| `sidebar.tsx` / layout | §3.9 nav active pill with `layoutId`, `.glass-panel` sidebar/topbar, active-state transitions | shell |
| `LoginForm.tsx` / `page.tsx` | `PageHeader`-style entrance, glass card, no gimmicks | shell |
| `dashboard/page.tsx` + dashboard components | §3.6 KPI numbers, §3.8 chart entrance once, `GlassCard` grid stagger, CSS-var chart colors | dashboard |
| Leads list / categories / sources | `PageHeader`, `glass-surface` table panel, row hover, no re-animation on filter/page | leads-list |
| Leads detail / new / modals | `glass-panel` dialogs, state cross-fades, `Reveal` on sections, keep form focus behavior | leads-detail |
| Admin module pages | `PageHeader`, `glass-surface` panels, replace raw `bg-white dark:bg-zinc-950` with `glass-surface`, CSS-var charts | admin |

**Definition of done for each owner:** no raw palette/hex in touched components, no new deps, `prefers-reduced-motion` path verified, light + dark + Glass OFF checked, and the existing handlers/props/`data-*` untouched.

---

## Sources

- [@halfxai — 8 open-source UI motion libraries](https://x.com/halfxai/status/2137719526162858209)
- [@tivollem — brand design token files](https://x.com/tivollem/status/2137520187469427037) · [awesome-design-md coverage](https://pickopensource.com/project/awesome-design-md)
- [@heyyashd — motion skill / widget animations](https://x.com/heyyashd/status/2138344840064807409) · [Wink Pings summary](https://wink.run/pings/content/245815) · [Voltable summary](https://www.voltable.com/blog/posts/2026-12-14-heyyashd-motion-design-skill)
- [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) · [barvian/number-flow](https://github.com/barvian/number-flow) · [NumberFlow docs](https://number-flow.barvian.me/) · [@number-flow/react](https://www.npmjs.com/package/@number-flow/react)
- [Motion — layout animations](https://motion.dev/docs/react-layout-animations) · [Motion — transitions](https://motion.dev/docs/react-transitions)
- [bezier-easing on npm](https://www.npmjs.com/package/bezier-easing)
