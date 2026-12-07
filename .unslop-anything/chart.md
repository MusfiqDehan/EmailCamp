# Project Chart: EmailCampaign

- **Platform:** web
- **Stack:** Next.js 16 + React 19 + Tailwind CSS 4 + Radix UI + Recharts
- **Top tasks:**
  1. Create and send an email campaign
  2. Import and organize contacts
  3. Check delivery reports and replies
- **Brand decisions:**
  - Product name: EmailCampaign (no byline)
  - Palette: Post-office blue (`#1046B2`), warm paper (`#FBFAF7`), deep ink foreground; real dark mode palette; light mode default
  - Typography: Atkinson Hyperlegible Next & Atkinson Hyperlegible Mono; 16px base, 14px minimum, user-selectable Normal / Large / Extra large text size
  - Signature: Diagonal red-and-blue airmail stripe (`.airmail-stripe`), restricted to logo, auth/unsubscribe card top edge, sidebar top edge, and landing final CTA divider
- **Accepted exceptions:**
  - `animate-pulse` on loading skeletons and `animate-spin` on active `<LoadingState>` / submit spinners (global `@media (prefers-reduced-motion: reduce)` disables animations)
- **Visits:** on
