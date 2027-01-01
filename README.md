# DiffForge Studio

## Problem Statement (Real Life)
In real engineering teams, college hackathons, and PDC sprints, bugs rarely happen in isolation. A developer fixes a function locally, only to hit a hidden `eval()` or hardcoded secret in code review, an unused heavy package bloating the bundle, a circular lock/deadlock during concurrent writes, a `CORS_ORIGIN=*` or `DATABASE_URL` mismatch in production, an N+1 query slowing down an API waterfall, or a semantic merge overlap across branches. Most teams juggle separate scripts and browser tabs, so audits are skipped and snapshots get lost.

## Live Deployment (Vercel)
- Live URL: https://pdc8diffforge.vercel.app/

## Solution
ForgeSuite unifies six engineering audit engines—**PatchTrace** (diff & code risks), **DepCut** (dependency pruning), **LockTrace** (lock/deadlock checks), **EnvShield** (masked env/config audit), **SpanLens** (latency waterfall), and **MergeRadar** (semantic branch overlap)—inside a single static multi-page workbench. Vercel Serverless Functions expose lightweight API endpoints (`/api/health`, `/api/init`, `/api/snapshots`) backed by **Neon Postgres** (`audit_snapshots`), with a `localStorage` fallback so the UI stays usable even before database setup.

## Folder Structure
```text
PDC8_DiffForge/
├── api/
│   ├── health.js
│   ├── init.js
│   └── snapshots.js
├── css/
│   └── theme.css
├── db/
│   └── schema.sql
├── js/
│   ├── app.js
│   ├── store.js
│   ├── theme.js
│   └── engines/
│       ├── depCutEngine.js
│       ├── envShieldEngine.js
│       ├── lockTraceEngine.js
│       ├── mergeRadarEngine.js
│       ├── patchEngine.js
│       └── spanLensEngine.js
├── compare.html
├── history.html
├── index.html
├── inspector.html
├── package.json
├── README.md
└── studio.html
```

## How It Works
- **Top Navigation Bar:** Shows the **ForgeSuite** brand, navigation links (**Overview**, **Studio**, **Compare**, **Inspector**, **History**), and a **Theme** button to switch between Dark and Light mode.
- **Engine Selector Pills:** Buttons at the top let you switch between **PatchTrace (Diff)**, **DepCut (Deps)**, **LockTrace (Locks)**, **EnvShield (Env)**, **SpanLens (Latency)**, and **MergeRadar (Merge)**.
- **Overview (`index.html`):** Displays the active engine name, **Health Score** (out of 100), **Findings** count, and quick action buttons (**Open Studio**, **Compare**, **Inspector**, **History**).
- **Studio (`studio.html`):** Features a title input box, side-by-side **Input A (Base)** and **Input B (Target)** text editors, a live **Output** preview box with the score, and a **Save** button.
- **Compare (`compare.html`):** Displays the parsed metrics and side-by-side diff, timeline, or masked output for the selected A and B inputs.
- **Inspector (`inspector.html`):** Lists all detected issues with line numbers, severity tags (`high` / `med`), and descriptions—or shows a **Clean pass.** message when nothing is flagged.
- **History (`history.html`):** Displays saved snapshot cards showing each run's title, engine name, and score.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Dark/Light theme toggle), Vanilla JavaScript (modular engines)
- **Backend / Serverless:** Node.js on Vercel Serverless Functions (`api/`)
- **Database:** Neon Serverless Postgres (`audit_snapshots` table with `JSONB` payload)
- **Hosting & CI:** GitHub + Vercel

## Dependencies
- **Runtime:** `@neondatabase/serverless` (`^0.9.5`)
- **Local Preview (optional):** `npx serve .` (Node.js / npm)