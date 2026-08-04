# DealCockpit — Design System (Master)

Global source of truth for the M&A deal cockpit UI. Derived with the
**ui-ux-pro-max** design database, then adjusted against measured contrast in
the running app.

Stack detected: **React 19 + Vite + Tailwind CSS v4** (no `tailwind.config`;
theme lives in `src/index.css`).

---

## 1. Resolved pattern & style

| Dimension | Decision | Source row |
|---|---|---|
| Product type | B2B Service × Financial Dashboard × Legal Services | `products.csv` #5, #6, #40 |
| Pattern | Executive Dashboard + Data-Dense | `ui-reasoning.csv` #6, #7 |
| Style | Trust & Authority + Minimalism / Swiss | `styles.csv` #26, #1, #30 |
| Colour focus | Professional navy + trust blue, gold for advisory accents | `colors.csv` #5, #40 |
| Typography | **IBM Plex Sans** — "conveys trust and professionalism. Excellent for data." | `typography.csv` #31 (Financial Trust) |
| Motion | Subtle: 200ms transitions, no decorative loops | `ux-guidelines.csv` #8, #12 |

**Anti-patterns the database flags for this product type, and how they are handled:**

- *AI purple/pink gradients* → all indigo/violet folded into the trust-blue brand; the three decorative gradients removed.
- *Light mode by default for financial dashboards* → both themes are first-class; dark mode is fully supported rather than patched.
- *Ornate design / excessive animation* → cards are separated by borders, not stacked shadows; no infinite decorative animation.
- *Colour alone conveying meaning* → every RAG state carries a text label or icon beside the tint.

---

## 2. Token contract

Components reference **semantic tokens only** — never a raw palette step
(`bg-slate-200`) and never a raw hex. If a colour is missing, add a token.

Tokens are declared in `src/index.css` under `@theme inline`, which inlines
`var(--x)` into each utility so the value resolves at the element and picks up
`.dark` scope. A plain `@theme` would freeze the value at `:root` and dark mode
would not switch.

### Surfaces
| Token | Role |
|---|---|
| `canvas` | Page background |
| `surface` | Card / panel |
| `subtle` → `strong` | Nested panel, then hover step |
| `inverse` / `inverse-raised` | Neutral-primary button fill — **flips with the theme** |
| `chrome` / `chrome-raised` / `chrome-line` | App header, footer, modal title bars, login, timeline band — **deliberately does NOT flip** |
| `scrim` | Modal backdrop — stays a dark scrim in both themes |

### Text
`ink` → `ink-soft` → `ink-muted`, plus `on-inverse` / `on-inverse-muted` and
`on-chrome` / `on-chrome-muted` for the two non-standard surfaces.

### Lines
`line` (default) and `line-strong` (inputs, dividers needing weight).

### Brand & status
Each of `brand`, `pos`, `caution`, `crit` exposes:

- `<token>` — solid fill, paired with `on-<token>` for its label
- `<token>-surface` / `<token>-border` / `<token>-ink` — tinted panel and badge

Plus `gold` / `gold-ink` for advisory accents, and `neutral-*` for the "no status" case.

> **Light vs dark fills invert deliberately.** In light mode a solid fill is a
> deep colour with white text; in dark mode it is a bright colour with dark text.
> White-on-`sky-700` measures 4.1:1 and white-on-`emerald-700` 3.77:1 — both
> under the 4.5:1 floor — so light mode uses `sky-800` / `emerald-800`, and dark
> mode flips to `sky-400` / `emerald-400` with a dark `on-*` label.

### Type scale
`2xs` 11px (micro-labels only) · `xs` 12px · `sm` 14px · `base` 15px (body).
The `2xs` step exists so nothing needs `text-[9px]`/`text-[10px]`/`text-[11px]`.
Weights are limited to 400/500/600/700 — no `font-black`.

### Radii
Cards `rounded-xl` (12px), controls `rounded-lg` (8px), badges `rounded-md`.
`rounded-2xl` is aliased to 12px so it cannot drift back to a bubbly 16px.

---

## 3. Primitives

`src/components/ui/primitives.tsx` owns surface treatment, status colour and
interaction feedback. Prefer these over hand-rolled markup:

`Card` · `CardHeader` · `SectionHeading` · `Badge` · `StatusDot` · `Button` ·
`IconButton` (label required) · `StatTile` · `MetricStrip` · `EmptyState` ·
`Dialog` · `OverlayHeader` · `useOverlay` · `useEscapeKey` ·
`statusTone` / `severityTone`.

**When NOT to use hero KPI cards.** The database scopes Executive-Dashboard
styling (48px numerals, one card per metric) to "C-suite dashboards, business
summary reports, decision-maker dashboards" and explicitly excludes
*"operational monitoring"*. Counts that merely describe the list on the page —
"5 streams covered", "8 insiders" — are metadata, not decisions. Use
`MetricStrip` (one ~46px bordered row at Data-Dense density) instead; reserve
`StatTile` grids for figures a reader acts on. Watch for supporting badges that
only restate their own label ("Active Log" under "Total MAR Insiders") — that is
the tell that a card is padding rather than informing.

Tailwind scans source text for class names, so a composed name like
`` `text-${tone}-ink` `` is never generated. Tone → class maps are written out
in full inside the primitives.

---

## 4. Rules that are checked, not assumed

Verified by script against the running app across 7 tabs × 2 themes:

- **Contrast** — every text node meets 4.5:1 (3:1 for large text).
- **Accessible names** — 0 unnamed interactive controls; ~52 visual labels wired to their field via `htmlFor`/`id`, the rest via `aria-label`.
- **Keyboard** — no mouse-only controls; list rows and disclosures are real `<button>`s, document cards are `<a>`.
- **Dialogs** — all 16 overlays carry `role="dialog"`, `aria-modal`, a linked title, Escape-to-close, and (for `Dialog`) focus trap + focus restore.
- **Headings** — `h1` per page, no skipped levels.
- **Touch** — every control ≥44px at 375px, tightening from `sm:` up.
- **Layout** — 0px horizontal overflow at 375px.
- **Motion** — global `prefers-reduced-motion` block; no infinite decorative animation.

Re-run the audit by pasting the checks in the session transcript, or re-derive
them from the list above.

---

## 5. Known gaps

- `src/components/DigestBanner.tsx` is on-system but **not rendered anywhere** — dead code until something mounts it.
- Deep links cover the tab only, not the selected deal (`#/risks`, not `#/project-titan/risks`).
