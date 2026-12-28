# QLearn AI — Scientific Editorial Design System

## 1. Color Tokens (CSS Custom Properties → Tailwind Semantic Classes)

| Token | Light (Default) | Dark (Matte Toggle) | Tailwind Class | Usage |
|---|---|---|---|---|
| `--bg` | `#FAFAFA` | `#0C0E12` | `bg-canvas` | Page background (flat, zero dots/blobs) |
| `--surface` | `#FFFFFF` | `#13161C` | `bg-surface` | Panels, top bar, inputs, tables |
| `--surface-subtle` | `#F3F4F6` | `#1A1E26` | `bg-subtle` | Muted panels, table headers, hover fills |
| `--ink` | `#111827` | `#ECEEF2` | `text-ink` | Primary headings & body text |
| `--ink-muted` | `#4B5563` | `#A1A9B8` | `text-ink-muted` | Secondary prose, descriptions |
| `--ink-subtle` | `#6B7280` | `#7A8291` | `text-ink-subtle` | Metadata, axis ticks, captions |
| `--line` | `#E5E7EB` | `#252A34` | `border-line` | Default 1px structural hairline |
| `--line-strong` | `#D1D5DB` | `#343B48` | `border-line-strong` | Inputs, buttons, emphasized dividers |
| `--accent` | `#2457C5` | `#5B8DEF` | `bg-accent` / `text-accent` | ONE disciplined scientific accent |
| `--accent-hover` | `#1D46A0` | `#73A0F5` | `hover:bg-accent-hover` | Accent button hover |
| `--accent-soft` | `#EFF4FF` | `#172238` | `bg-accent-soft` | Active nav, subtle highlights |
| `--accent-fg` | `#FFFFFF` | `#0C0E12` | `text-accent-fg` | Text on solid accent buttons |
| `--ok` / `--ok-soft` | `#16803C` / `#ECFDF3` | `#4ADE80` / `#10261A` | `text-ok` / `bg-ok-soft` | Verified / passed / pure states |
| `--warn` / `--warn-soft` | `#B45309` / `#FFFBEB` | `#FBBF24` / `#291F0C` | `text-warn` / `bg-warn-soft` | Stale / offline / entangled notes |
| `--err` / `--err-soft` | `#B42318` / `#FEF3F2` | `#F87171` / `#2B1414` | `text-err` / `bg-err-soft` | Errors / validation refusals |
| `--code-bg` / `--code-fg` | `#111827` / `#E5E7EB` | `#090B0E` / `#E5E7EB` | `bg-code` / `text-code-fg` | Matte monospace code/DSL surfaces |

## 2. Typography (Maximum 3 Font Families via `next/font/google`)
- **Display / Editorial Headings:** `Newsreader` (`--font-newsreader`) — used for editorial `h1`/`h2` on Home, Learn, Algorithm articles, Skill Passport. Crisp sans headings inside dense utility toolbars (`Circuit Lab`, `Code Lab`).
- **Body / UI:** `IBM Plex Sans` (`--font-plex-sans`, weights `400`, `500`, `600`, `700`) — `14px–16px` readable UI & `68ch` article measure (`line-height: 1.68`).
- **Math / Code / Coordinates:** `IBM Plex Mono` (`--font-plex-mono`, weights `400`, `500`, `600`, `tabular-nums`) — Dirac notation (`|0⟩`, `|1⟩`, `|ψ⟩`, `⟨ψ|`, `α|0⟩ + β|1⟩`), Qiskit DSL, counts, statevectors, Bloch tuples.

## 3. Shape, Elevation & Motion Rules
- **Borders over shadows:** `1px solid var(--line)`; NO `box-shadow` glows, NO `backdrop-blur` glassmorphism, NO purple-cyan gradients.
- **Border radius:** Restrained architectural radii (`rounded` `4px`, `rounded-md` `6px`, `rounded-lg` `8px`); pills reserved strictly for tiny semantic dots or step indicators.
- **Motion:** Subtle `150ms` border/color transitions and `@media (prefers-reduced-motion: reduce)` compliance.

## 4. Layout Grid & Breakpoints
- Editorial routes (`/`, `/learn/[slug]`, `/mentor`, `/offline`, `/auth`, `/passport`): centered `max-w-6xl` (articles `max-w-[68ch]`).
- Workspace routes (`/circuit-lab`, `/code-lab`): full-bleed viewport width (`max-w-none`, compact padding), collapsible tabbed panels below `lg` (`1024px`).
- Responsive targets: `1440×900`, `1280×800`, `768×1024`, `390×844` — zero horizontal page overflow.

## 5. Accessibility
- Light mode contrast ratio ≥ `4.5:1` (`#111827` on `#FAFAFA` ≈ `17:1`, `#4B5563` on `#FFFFFF` ≈ `7.5:1`, `#2457C5` on `#FFFFFF` ≈ `6.6:1`).
- Visible `2px` cobalt focus-visible ring on all interactive controls, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, `aria-label` on inputs/buttons/dropdowns, `aria-current="page"` on active nav links.
