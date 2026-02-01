# 361° Logo Vote App — Design Document

**Date:** 2026-02-02
**Purpose:** A web app for 361° (3SixtyOne Degrees) to crowdsource logo selection from staff, clients, family, and friends.

## Overview

361° is a software engineering company specialising in bespoke software solutions for the ANZ construction industry. The founders need to choose a logo and want input from their network via an anonymous ranked-choice voting app.

## Architecture

**Stack:** Next.js 14 (App Router), Vercel Blob, Vercel KV, Tailwind CSS, deployed to Vercel.

### Two Interfaces

1. **Public voting page** (`/`) — Intro about 361°, logo grid, rank top 3, view results after voting.
2. **Admin page** (`/admin/<env-slug>`) — Upload/manage logos, view detailed results. No auth, obscure URL only.

## Data Model

**Vercel KV:**
- `logos:<id>` → `{ id, name, blobUrl, uploadedAt, order }`
- `votes:<id>` → `{ id, rankings: [logoId1, logoId2, logoId3], votedAt }`

**Vercel Blob:** Stores logo image files.

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/logos` | GET | List all logos |
| `/api/logos` | POST | Upload new logo (multipart) |
| `/api/logos/[id]` | DELETE | Remove a logo |
| `/api/logos/reorder` | PUT | Change display order |
| `/api/vote` | POST | Submit top-3 vote |
| `/api/results` | GET | Aggregated results |

## Voting System

- Voters rank their top 3 logo choices.
- Weighted points: 1st = 3pts, 2nd = 2pts, 3rd = 1pt.
- Duplicate vote prevention via localStorage flag.
- Results visible to everyone after voting.

## UI/UX

### Public Page (`/`)
1. **Hero** — "361°" heading + short intro paragraph about the company and call to vote.
2. **Logo grid** — Responsive card grid (2 cols mobile, 3-4 desktop).
3. **Vote selector** — Click logos in order (1st, 2nd, 3rd) with numbered badge overlay. Submit button appears when 3 selected.
4. **Results** — Shown after voting (or on return visit). Ranked leaderboard with point totals and bar chart.

### Admin Page (`/admin/<slug>`)
- Drag-and-drop upload zone with progress.
- Logo grid with delete and drag-to-reorder.
- Results dashboard with per-logo 1st/2nd/3rd breakdown.

### Visual Style
Clean, modern, dark-on-light. Minimal branding — logos are the visual focus.

## Project Structure

```
361-logo-vote/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                # Public voting page
│   ├── admin/[slug]/page.tsx   # Admin page
│   └── api/
│       ├── logos/route.ts      # GET/POST logos
│       ├── logos/[id]/route.ts # DELETE logo
│       ├── logos/reorder/route.ts
│       ├── vote/route.ts       # POST vote
│       └── results/route.ts    # GET results
├── components/
│   ├── logo-grid.tsx
│   ├── vote-selector.tsx
│   ├── results-display.tsx
│   ├── upload-zone.tsx
│   └── logo-card.tsx
├── lib/
│   ├── kv.ts
│   └── blob.ts
├── tailwind.config.ts
├── next.config.js
└── package.json
```

## Key Decisions

- **Admin slug** via `ADMIN_SLUG` env var — changeable without redeploy.
- **No authentication** — admin URL obscurity only.
- **localStorage** for vote dedup — sufficient for trusted audience.
- **Vercel-native storage** — zero external dependencies, free tier coverage.
- **Display name:** 361° (not "3SixtyOne Degrees" in UI).

## Error Handling

Toast notifications for upload/vote failures. Graceful fallback if services unreachable. No over-engineering.
