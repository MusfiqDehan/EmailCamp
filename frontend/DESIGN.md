# EmailCampaign Design System

## Direction

- **Product:** A web app where small businesses and organisations send email campaigns to their contacts and see what happened.
- **Use:** At a desk, often by non-technical and older people, a few times a week. Needs large type, high contrast and labelled everything.
- **Character:** Plain-spoken, steady, postal.
- **Bright spot:** Campaign status and results (sent, opened, bounced). Color goes there. Chrome stays quiet.
- **Signature:** The airmail stripe (alternating red and blue diagonal bars, `.airmail-stripe`). Use it **only** in:
  1. The brand logo (`logo.svg`)
  2. The top edge of the auth / unsubscribe card
  3. A 4px stripe at the top of the sidebar (and above the final CTA on the landing page)
  Nowhere else.

---

## Color Roles (Tokens)

Use semantic Tailwind token classes only. Never hard-code purple, violet, indigo, fuchsia, pink, or raw status hues (`text-green-500`, `bg-red-500/10`, `text-orange-500`, etc.).

| Role | Token / Class | Purpose |
|---|---|---|
| Page background | `bg-background` | Warm paper surface in light mode, deep ink in dark mode |
| Elevated surface | `bg-card` | Panels, dialogs, cards, top bar |
| Body text | `text-foreground` | Primary readable text (≥ 7:1 contrast) |
| Secondary text | `text-muted-foreground` | Descriptions, metadata, table headers (≥ 7:1 on paper) |
| Primary action | `bg-primary text-primary-foreground` | Post-office blue; primary buttons and active indicators |
| Quiet surface | `bg-muted` / `bg-secondary` | Subtle grouping, hover backgrounds, secondary buttons |
| Borders | `border-border` / `border-input` | Card dividers and 3:1 input outlines |
| Focus ring | `outline-ring` | Global 3px `:focus-visible` outline |
| Success | `text-success` / `bg-success/10` / `border-success/30` | Sent, delivered, verified, active |
| Info | `text-info` / `bg-info/10` / `border-info/30` | Sending, in progress, informational notices |
| Warning | `text-warning` / `bg-warning/10` / `border-warning/30` | Scheduled, pending, attention needed |
| Destructive | `text-destructive` / `bg-destructive/10` / `border-destructive/30` | Failed, bounced, rejected, delete actions |
| Sidebar | `bg-sidebar text-sidebar-foreground border-sidebar-border` | Navigation rail; active item uses `bg-sidebar-accent text-sidebar-accent-foreground` |
| Charts | `--chart-1` .. `--chart-5` | Blue, teal, amber, red, slate |

---

## Typography

- **Font family:** `Atkinson Hyperlegible Next` (`--font-atkinson`) for UI and body, `Atkinson Hyperlegible Mono` (`--font-atkinson-mono`) for DNS records, codes, and API snippets.
- **Page title (`h1`, one per page):** `text-3xl font-bold tracking-tight` (via `<PageHeader>`)
- **Section title (`h2`):** `text-xl font-semibold`
- **Body:** `text-base` (16px, line-height 1.6)
- **Secondary / captions / labels / table headers:** `text-sm` (14px) — **never smaller than `text-sm`**. No `text-xs`, `text-[10px]`, `text-[11px]`, or `text-[12px]`.
- **Numbers & counts:** always include `tabular-nums`.
- **Casing:** sentence case everywhere. Never ALL-CAPS status badges or tracked-uppercase eyebrows.
- **User text-size preference:** controlled via `html[data-text-size="large"]` (112.5%) and `html[data-text-size="xlarge"]` (125%). Always use rem-based Tailwind utilities so everything scales cleanly.

---

## Spacing, Radius & Targets

- **Spacing scale:** Tailwind `2`, `3`, `4`, `6`, `8` only. Related elements closer (`gap-2` / `space-y-2`) than unrelated sections (`space-y-6` / `space-y-8`).
- **Radius:** `rounded-md` for inputs, buttons, badges, and interactive items; `rounded-lg` for cards and panels.
- **Touch & click targets:** ≥ 44px height (`h-11` default for buttons, inputs, select triggers, nav links, dropdown items; `h-14` table rows).

---

## Phase-5 Screen Sweep Rules

1. No purple, violet, indigo, fuchsia or pink classes. No `bg-gradient-*`, `from-*`/`via-*`/`to-*`, `gradient-bg`, `gradient-text`, `blur-*` blobs, `backdrop-blur` decoration, `hover:scale-*`, `hover:-translate-y-*`, `group-hover:scale-*`, `transition-all` (use `transition-colors`), or decorative `animate-pulse`/`animate-ping`. Skeleton loaders may keep `animate-pulse`.
2. Hard-coded status colors (`text-green-500`, `bg-red-500/10`, `text-orange-500`, etc.) become tokens: `text-success`, `text-destructive`, `text-warning`, `text-info`, `bg-*/10`. Status is always text plus an icon, never color or a dot alone. Use `<StatusBadge>` for campaign, contact and log statuses. No ALL-CAPS status text.
3. No icon inside a tinted rounded square. Either an inline icon in the current text color or no icon.
4. No tracked-capitals eyebrow labels (`uppercase tracking-wider text-xs`). Use sentence-case `text-sm font-semibold text-muted-foreground`.
5. No `text-xs`, `text-[10px]`, `text-[11px]` or `text-[12px]`. The minimum is `text-sm`.
6. Every page starts with `<PageHeader title description actions>` (one h1, at most one primary button in actions). Raw `<h1>`/`<h2>` page titles become PageHeader.
7. Every form input has a visible `<Label htmlFor>`. Search/filter inputs may use `aria-label` plus a visible search icon instead.
8. Icon-only buttons need `aria-label` (and a `title`). Prefer icon plus text for row actions ("Edit", "Delete"). Destructive confirmation dialogs say what will happen in plain words.
9. Loading → `<LoadingState label="Loading campaigns…"/>` (a specific noun). Fetch failures that currently only `console.error` and fall through to empty/zero UI → show `<ErrorState message=… onRetry={refetch}/>` using an `error` state variable. This adds UI state only, no logic change to the API calls.
10. Remove emoji and Sparkles/Wand icons used as decoration. For AI actions, label them plainly ("Write with AI").
11. Prefer a table or list for collections (campaigns, contacts, logs, domains, senders, orgs). Cards only for template thumbnails. Fewer containers: no card around a single table if PageHeader is above it.
12. Plain words:
    - "Delivery Logs" → "Reports"; "Inbox" → "Replies"
    - "Global Templates" → "Shared templates"; "Packages" → "Plans"
    - "Oops…"/"Something went wrong" → cause plus next step
13. Delete invented numbers (e.g. "+0% vs last month", hard-coded trends). Show only API data.
14. Delete `app/dashboard/campaigns/example-with-realtime.tsx` and `example-list-with-realtime.tsx` **only if** `grep -rn "example-with-realtime\|example-list-with-realtime" app components` shows nothing imports them. Otherwise just restyle them.

---

## Accepted Waivers

- Skeleton placeholders may use `animate-pulse` (reduced motion is globally disabled via `@media (prefers-reduced-motion: reduce)`).
- `<LoadingState>` spinner uses `animate-spin` to indicate active network loading (honors `prefers-reduced-motion`).

---

## Responsive & Theme Consistency Rules

Every page and component MUST work cleanly at **375px (mobile), 768px (tablet), 1280px (laptop), and 1920px (desktop)**, as well as **Extra large text (125%) / 200% browser zoom**, in both **Light and Dark** themes:

1. **Zero horizontal page overflow:** never let wide tables, code blocks, long email addresses, DNS records, or rigid flex rows push past the viewport width. Add `min-w-0` to flex/grid children, `break-words` / `break-all` for long identifiers/DNS strings, and `overflow-x-auto` around wide tables or `<pre>` blocks.
2. **Responsive grids & toolbars:** stack controls vertically on mobile and place side by side on larger screens (`flex-col gap-3 sm:flex-row sm:items-center`, `flex-wrap`). Use responsive grids (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
3. **Charts:** wrap Recharts charts in `min-w-0 w-full` and `<ResponsiveContainer width="100%" ...>` so they resize cleanly across all breakpoints.
4. **Dialogs & panels:** dialogs already constrain height and width (`max-h-[90dvh] overflow-y-auto w-[calc(100vw-2rem)] sm:w-full`). Any custom drawer/modal must do the same.
5. **Strict theme token consistency:** never hard-code `bg-white`, `text-black`, `bg-gray-*`, `bg-slate-*`, `text-gray-*`, `text-slate-*`, `border-gray-*`, `border-slate-*` in app chrome or content (only inside isolated HTML email preview frames where white email paper is intentional). Always use `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground`, `text-success`, `text-warning`, `text-destructive`, `text-info`.

