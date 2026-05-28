# CLAUDE.md — YP Implementation Dashboard

> Project context for Claude Code. Read this fully before generating or editing code.
> This file is the source of truth for architecture, data model, conventions, and domain language.

---

## 1. Project Overview

We are building the **Young Pioneers (YP) Implementation Dashboard** for **GetSetLearn (GSL)** — an internal web app that visualises the rollout of the YP programme across schools, zones, executives, quizzes, documentation, and academic years.

The dashboard replaces a manually-maintained, multi-sheet Excel/HTML report. It must:

- Present programme metrics for **2024–25** and **2025–26**, with a **3-year roadmap view** (2023–24 baseline reserved for future data).
- Support **year-on-year (YoY) comparison** as a first-class feature.
- Be **read-first** for most users (view dashboards, drill into schools/quizzes/docs), with an **optional admin/import path** so future trackers (e.g. the 2023–24 tracker) can be ingested from Excel/CSV rather than hand-coded.

**Primary users:** GSL programme team (e.g. Pradeep, Gowri) and leadership. Internal tool — assume authenticated org users, not public traffic.

> ⚠️ Scope note: This dashboard is YP-programme-specific. The figures here (26 schools, 1,340 students) are **YP enrollment only** and are *not* the org-wide GSL totals. Do not substitute org-wide marketing figures into this app.

---

## 2. Tech Stack

| Layer        | Choice                          | Notes |
|--------------|---------------------------------|-------|
| Frontend     | **React 18 + Vite**             | TypeScript. Function components + hooks only. |
| Routing      | **React Router v6**             | |
| Data fetching| **TanStack Query (React Query)**| Caching + loading/error states for all API calls. |
| Charts       | **Recharts**                    | Bar/line/pie/progress visualisations. |
| Styling      | **CSS Modules + design tokens** | Use the GSL token set in §7. Avoid heavy UI kits; keep it light. |
| Backend      | **Node.js (LTS) + Express**     | TypeScript. REST API under `/api`. |
| DB access    | **Knex.js** (query builder + migrations + seeds) | Plain SQL acceptable for complex aggregations. |
| Database     | **PostgreSQL 15+**              | Schema in §5. |
| Validation   | **Zod**                         | Validate API inputs and `.env` config. |
| Dev infra    | **docker-compose** for Postgres | App can run on host; DB in container. |

> Alternatives if the team prefers: Prisma instead of Knex; Chart.js instead of Recharts. If you switch, update this file. **Do not** introduce Next.js / a meta-framework — keep client and server cleanly separated.

---

## 3. Repository Structure

```
yp-dashboard/
├── CLAUDE.md
├── docker-compose.yml          # postgres service
├── .env.example
├── package.json                # root scripts (run client+server concurrently)
├── client/                     # React + Vite
│   ├── index.html
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/                # typed fetch wrappers per resource
│       ├── components/         # reusable UI (Card, StatTile, DataTable, ProgressBar)
│       ├── charts/             # Recharts wrappers (BarByGrade, ZonePie, YoYProgress)
│       ├── pages/              # one per dashboard section (see §6)
│       ├── hooks/              # useSchools, useQuizResults, useYearComparison...
│       ├── styles/             # tokens.css, globals.css
│       └── types/              # shared TS types mirroring API responses
└── server/                     # Express + Knex
    ├── src/
    │   ├── index.ts            # app bootstrap
    │   ├── app.ts              # express app, middleware
    │   ├── db/
    │   │   ├── knex.ts         # knex instance
    │   ├── routes/             # express routers per resource
    │   ├── controllers/        # request handlers
    │   ├── services/           # business logic + aggregation queries
    │   └── lib/                # importers (xlsx/csv), validators
    ├── migrations/             # knex migrations (schema = §5)
    ├── seeds/                  # seed data from the source dashboard
    └── knexfile.ts
```

---

## 4. Domain Glossary

| Term | Meaning |
|------|---------|
| **YP / Young Pioneers** | GSL entrepreneurship/innovation programme run in partner schools. |
| **Level** | YP content tier: **Beginner**, **Intermediate**, and **Common** (shared assets). |
| **Zone** | Geographic grouping of schools: **South**, **West**, **North**. |
| **Executive** | Sales/relationship owner responsible for a set of schools. |
| **Quiz Level** | Level 1 or Level 2 assessments, each run **Offline** or **Online**, scored **out of 30**, across grades 6–10. |
| **Documentation Tracker** | Checklist of programme assets (workflow, content, quizzes, masterclass, mentorship, pitches, jury, launchpad) with owner + availability status, per academic year. |
| **YLP Team** | Young Leaders Programme student teams (e.g. DERMX, Kavach) featured in recordings. |
| **Masterclass / Mentorship / Launchpad / Online Jury** | Stages of the YP delivery pipeline, each with associated docs/recordings/rubrics. |

---

## 5. Database Schema (PostgreSQL)

Design principles: every fact is scoped to an **academic year** so YoY comparison is a query, not a hard-code. Lookup tables for zones/executives/levels. Tolerant of missing data (the source has blanks — nullable `school_code`, etc.).

```sql
-- Academic years (the YoY backbone)
CREATE TABLE academic_years (
  id          SERIAL PRIMARY KEY,
  label       TEXT NOT NULL UNIQUE,        -- '2023-24', '2024-25', '2025-26'
  is_current  BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order  INT NOT NULL
);

CREATE TABLE zones (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE              -- 'South', 'West', 'North'
);

CREATE TABLE executives (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE             -- 'Ashwin Adhikari', etc.
);

-- An executive can cover multiple zones (e.g. Ashwin = South + West)
CREATE TABLE executive_zones (
  executive_id INT NOT NULL REFERENCES executives(id) ON DELETE CASCADE,
  zone_id      INT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  PRIMARY KEY (executive_id, zone_id)
);

CREATE TABLE schools (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  city         TEXT,
  state        TEXT,
  board        TEXT,                       -- 'CBSE' | 'Cambridge' | 'CAIE' | NULL
  school_code  TEXT,                       -- CRM code, e.g. 'SCH2457'; NULLABLE (many pending)
  zone_id      INT REFERENCES zones(id),
  executive_id INT REFERENCES executives(id),
  UNIQUE (name, board)                     -- same school can have CBSE + Cambridge sections
);

-- Student counts are year-scoped (a school's enrollment changes per year)
CREATE TABLE enrollments (
  id                SERIAL PRIMARY KEY,
  school_id         INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  academic_year_id  INT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  student_count     INT NOT NULL DEFAULT 0,
  UNIQUE (school_id, academic_year_id)
);

-- Quiz results: per year / level / mode / grade
CREATE TABLE quiz_results (
  id                    SERIAL PRIMARY KEY,
  academic_year_id      INT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  level                 INT NOT NULL CHECK (level IN (1, 2)),
  mode                  TEXT NOT NULL CHECK (mode IN ('Offline', 'Online')),
  grade                 INT NOT NULL,        -- 6..10
  avg_score             NUMERIC(4,2) NOT NULL,
  max_score             INT NOT NULL DEFAULT 30,
  schools_participating INT,
  student_count         INT,
  UNIQUE (academic_year_id, level, mode, grade)
);

-- Which schools sat the quiz in a given year (participation list)
CREATE TABLE quiz_participation (
  id                SERIAL PRIMARY KEY,
  academic_year_id  INT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  school_id         INT NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  UNIQUE (academic_year_id, school_id)
);

-- Documentation tracker, year-scoped
CREATE TABLE documentation_items (
  id                SERIAL PRIMARY KEY,
  academic_year_id  INT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  category          TEXT NOT NULL,          -- 'Masterclass', 'Online Jury', ...
  sub_category      TEXT,                   -- 'PPT Deck', 'Recording', 'Rubric', ...
  document_name     TEXT NOT NULL,
  level             TEXT,                   -- 'Beginner' | 'Intermediate' | 'Common' | combos
  owner             TEXT,                   -- 'Pradeep' | 'Gowri' | NULL
  is_available      BOOLEAN NOT NULL DEFAULT FALSE,
  link              TEXT,                   -- OneDrive/YouTube URL; NULLABLE
  last_updated      DATE,                   -- reserved (open item: track freshness)
  date_added        DATE                    -- reserved (open item)
);

CREATE TABLE ylp_teams (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE              -- 'DERMX', 'Kavach', ...
);

-- Same teams can recur across years
CREATE TABLE team_recordings (
  id                SERIAL PRIMARY KEY,
  team_id           INT NOT NULL REFERENCES ylp_teams(id) ON DELETE CASCADE,
  academic_year_id  INT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  recording_url     TEXT,
  UNIQUE (team_id, academic_year_id)
);

-- Indexes for the common dashboard filters
CREATE INDEX idx_enrollments_year ON enrollments(academic_year_id);
CREATE INDEX idx_quiz_results_year ON quiz_results(academic_year_id);
CREATE INDEX idx_docs_year ON documentation_items(academic_year_id);
CREATE INDEX idx_schools_zone ON schools(zone_id);
CREATE INDEX idx_schools_exec ON schools(executive_id);
```

### Seed data (from the source dashboard)

Seed these exact values so the app matches the current report:

- **academic_years:** `2023-24` (sort 1, no data), `2024-25` (sort 2), `2025-26` (sort 3, `is_current = true`).
- **zones:** South, West, North.
- **executives + zones:** Ashwin Adhikari → {South, West}; Mohit Kumar → {North}; Tushar Teldhune → {West}; Syed Mohiuddin → {South}.
- **schools + enrollments (2025-26):** 26 schools, 1,340 students total (full list in source: Vaels 144, DPS Bangalore North 73, DPS Bangalore East 80, RN Shah 46, Global City CBSE 169, Global City Cambridge 156, GD International 7, Sanjay Ghodawat 153, Caledonian 50, HVB Global 4, BVP Rabindranath Tagore 24, Alma Mater 14, Sri Rajasree 40, CHIREC 51, Cambria 15, Kulachi Hansraj 6, SSNP 58, Kalyani 3, Foundation World 9, Ayesha Ali 5, Wisdom High 10, Laxmi Global 9, Bapuji CBSE 95, Bapuji CAIE 44, Billabong High 33, Apple Global 42).
- **quiz_results (2025-26, /30):**
  - L1 Offline: G6 21.41, G7 22.26, G8 23.46, G9 22.85, G10 20.01.
  - L1 Online: G6 22.73, G7 21.62.
  - L2 Offline: G8 22.33, G9 24.34, G10 21.01.
- **documentation_items:** 2025-26 → 24 items, all available. 2024-25 → 17 items, 4 unavailable (Quiz Scoring Sheet, Masterclass PPT Deck, Launchpad Scoring Form, Launchpad Marksheet).
- **ylp_teams:** DERMX, Chakki on Wheels, Plasmo Guard, MFC Labs, Kavach, Aervida, Lumino, Fabrix, Spine-O-Guard, Saahara.

> 🟠 Known data quirks to preserve, not silently "fix": the zone/executive sheet sums to **24** schools while enrollment lists **26**; several `school_code`s are blank. Surface these as data-quality notes in the UI rather than fabricating values.

---

## 6. Frontend Pages / Routes

Mirror the source dashboard sections. Each page reads from the API and respects a **global academic-year selector** (defaults to current year).

| Route | Page | Key content |
|-------|------|-------------|
| `/` | **At a Glance** | Stat tiles: schools, students, states, zones, executives, doc coverage %, quiz schools, YLP teams. |
| `/schools` | **School Enrollment** | Sortable/filterable table; state-wise distribution bar/pie; filter by zone & executive. |
| `/zones` | **Zone & Executive Summary** | Zone pie (South/West/North); executive coverage bars. |
| `/quizzes` | **Quiz Results** | Avg-score bar charts by grade, grouped by level + mode; participation list. |
| `/documentation` | **Documentation Tracker** | Grouped-by-category table with status chips + external links; coverage progress bar. |
| `/comparison` | **Year-on-Year** | Side-by-side metrics, doc-availability progress bars, category completion matrix, ownership shift. |
| `/roadmap` | **3-Year Roadmap** | Year 1 (baseline/empty), Year 2, Year 3 timeline. |
| `/teams` | **YLP Teams** | Team list + recordings. |
| `/admin/import` | **(Optional) Import** | Upload Excel/CSV → preview → commit. Guarded; build last. |

UI components to factor out: `StatTile`, `Card`, `DataTable` (sortable + filterable), `StatusChip`, `ProgressBar`, `YearSelector`, `EmptyState` (for 2023-24 "data not yet uploaded").

---

## 7. GSL Brand & Design Tokens

Use these everywhere; do not introduce off-brand colours. Put them in `client/src/styles/tokens.css`.

```css
:root {
  --azure-blue:    #073393;  /* primary / headers / chart series 1 */
  --turquoise-sea: #00D8B9;  /* accent / positive / chart series 2 */
  --orange-peel:   #FFAD40;  /* warning / highlight / chart series 3 */
  --light-sky:     #C3F8FF;  /* backgrounds / surfaces */
  --ink:           #1A1A2E;  /* body text */
  --muted:         #5B6472;  /* secondary text */
  --surface:       #FFFFFF;
  --ok:            #00D8B9;  /* available / pass */
  --gap:           #E5484D;  /* missing / not available */
}
```

- **Typography: Roboto** (load via Google Fonts or self-host). 
- **No italics anywhere** — emphasise with weight/colour instead.
- Charts: series order = Azure Blue → Turquoise Sea → Orange Peel. Keep them clean and labelled.
- Status semantics: available/pass = turquoise; gap/missing = red `--gap`; pending = orange.

---

## 8. API Conventions

- Base path `/api`. RESTful, plural nouns: `/api/schools`, `/api/quiz-results`, `/api/documentation`, `/api/year-comparison`.
- **Year filtering** via query param: `?year=2025-26` (label) — resolve to `academic_year_id` server-side.
- Responses: `{ data, meta }`. Errors: `{ error: { code, message } }` with proper HTTP status.
- Aggregations (state distribution, zone counts, doc coverage %, YoY deltas) computed in **SQL in the service layer**, not in the client.
- Validate all inputs with **Zod**; reject unknown query params.

---

## 9. Commands

```bash
# from repo root
npm install                  # installs root + workspaces
docker compose up -d db      # start postgres
npm run db:migrate           # knex migrate:latest (server)
npm run db:seed              # load source-dashboard seed data
npm run dev                  # client (Vite :5173) + server (:4000) concurrently
npm run build                # build client + compile server
npm run lint && npm run typecheck
npm test
```

`.env` (see `.env.example`): `DATABASE_URL`, `PORT`, `VITE_API_URL`. Never commit real secrets.

---

## 10. Conventions & Guardrails

- **TypeScript strict** on both client and server. No `any` without a `// reason:` comment.
- Keep client types in `client/src/types` mirroring API response shapes; consider sharing via a `shared/` package if it grows.
- Every API call from the client goes through `client/src/api/*` wrappers (no raw `fetch` in components) and uses React Query.
- All money/score values: store numeric, format in the UI.
- Treat the source dashboard numbers in §5 as canonical seed truth — if a computed value disagrees, surface the discrepancy in the UI, don't overwrite the data.
- Accessibility: tables need headers/scope; charts need text/table fallbacks; colour is never the only signal (pair with icon/label).
- Build order suggestion: schema + migrations + seeds → API (read endpoints) → At a Glance + School pages → remaining pages → YoY → optional import.

---

## 11. Open Items (carried from the source report)

- 🔴 Upload **2023–24 tracker** to complete the 3-year view (drives `/admin/import` priority).
- 🔴 Backfill **2024–25** school enrollment counts (currently no enrollment rows for that year).
- 🟡 Add **2024–25 quiz data** to enable full YoY quiz comparison.
- 🟡 Activate `last_updated` / `date_added` columns to track content freshness.
- 🟢 Expand Intermediate/online quiz participation (very few schools).
- 🟢 Fill in `school_code` for schools where it is pending.
