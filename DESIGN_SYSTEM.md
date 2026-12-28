# QLearn AI — Linear Precision Dark Design System

> Updated after user selected **Direction A — Linear Precision Dark** (inspired by Linear, Vercel, Raycast, and Supabase).

## 1. Color Tokens (Stepped Surface Ladder — Default Dark + Optional Light)

| Token | Dark (Default) | Light (`.light` toggle) | Tailwind Class | Usage |
|---|---|---|---|---|
| `--bg` | `#08090A` | `#F6F7F9` | `bg-canvas` | Main viewport canvas |
| `--rail` | `#0C0D0F` | `#FFFFFF` | `bg-rail` | Left persistent sidebar & secondary headers |
| `--surface` | `#0F1011` | `#FFFFFF` | `bg-surface` | Primary cards & panels |
| `--surface-subtle` | `#151618` | `#EFF1F4` | `bg-subtle` | Active nav rows, inputs, hover fills |
| `--surface-elevated` | `#1A1C1F` | `#FFFFFF` | `bg-elevated` | `⌘K` Command Palette & elevated menus |
| `--ink` | `#F7F8F8` | `#111214` | `text-ink` | Primary headings & text |
| `--ink-muted` | `#8A8F98` | `#555B66` | `text-ink-muted` | Secondary prose & metadata |
| `--ink-subtle` | `#62666D` | `#747B87` | `text-ink-subtle` | Labels, placeholders, keycaps |
| `--line` | `rgba(255,255,255,0.08)` | `rgba(17,18,20,0.09)` | `border-line` | Signature 1px translucent hairlines |
| `--line-strong` | `rgba(255,255,255,0.16)` | `rgba(17,18,20,0.18)` | `border-line-strong` | Focus/active borders & inputs |
| `--accent` | `#5E6AD2` | `#5E6AD2` | `bg-accent` / `text-accent` | Single disciplined Linear lavender-blue |
| `--ok` / `--warn` / `--err` | `#4ADE80` / `#FBBF24` / `#F87171` | `#16803C` / `#B45309` / `#B42318` | `text-ok` / `text-warn` / `text-err` | Scientific & validation status only |

## 2. Typography (2 Families Only)
- **UI, Headings & Prose:** `Inter` (`--font-inter`, weights `400/500/600/700`, `cv01`/`ss03` features, `-0.022em` to `-0.03em` heading tracking).
- **Code, Dirac Notation & Metrics:** `IBM Plex Mono` (`--font-plex-mono`, `tabular-nums`).

## 3. Navigation & Workspace Architecture
- **Persistent Left Sidebar Rail (`228px`, collapsible to `56px`):** Grouped into `WORKSPACE`, `BUILD & SIMULATE`, `LEARN & ASSESS`, and `PLATFORM` with live `Qiskit Aer ready` indicator, Dark/Light toggle, and Auth block.
- **Global `⌘K` / `Ctrl+K` Command Palette:** Arrow-key navigable fuzzy jump across all routes, 6 quantum algorithms, theme switching, and auth actions.
- **Slim `48px` Sticky Breadcrumb Header:** Mobile drawer trigger, route breadcrumb, quick `Ask QT` and `Open Lab` actions.
- **Full-Bleed Workbench Mode:** `/circuit-lab` and `/code-lab` sit flush beside the rail without wasteful outer margins.
