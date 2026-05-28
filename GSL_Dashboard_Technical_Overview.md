---
title: GSL Programme Dashboard - Technical Overview
---

# GSL Programme Dashboard - Technical Overview

## Project Summary

An internal web application for **GetSetLearn (GSL)** that visualises the rollout of the Young Pioneers (YP) and STEM programmes across schools, zones, executives, quizzes, documentation, and academic years. Replaces a manually maintained multi-sheet Excel/HTML report.

---

## Languages & Runtime

- **TypeScript** - strict mode, used across both client and server
- **Node.js (LTS)** - server runtime

---

## Frontend Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | React 18 | UI components (function components + hooks) |
| Build Tool | Vite | Dev server + production bundler |
| Routing | React Router v6 | Client-side navigation (10 routes) |
| Data Fetching | TanStack Query (React Query) | API caching, loading/error states |
| Charts | Recharts | Bar charts, pie charts, progress visualizations |
| Styling | CSS Modules + Design Tokens | Scoped styles, GSL brand colors |
| Auth | JWT (localStorage) | Token-based auth with protected routes |
| State | React Context | Programme selector, auth state |

---

## Backend Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Express.js | REST API server |
| Database | PostgreSQL 14 | Primary data store |
| Query Builder | Knex.js | SQL queries, migrations, seeds |
| Validation | Zod | Request input validation |
| Auth | JWT (jsonwebtoken) | Token generation and verification |
| Password Hashing | bcryptjs | Secure password storage |
| Excel Parsing | ExcelJS | Reading tracker data from .xlsx files |

---

## Database Schema (11 Tables)

| Table | Purpose |
|-------|---------|
| academic_years | Year backbone (2023-24, 2024-25, 2025-26) |
| programmes | YP and STEM programme definitions |
| zones | Geographic zones (South, West, North, East) |
| executives | Sales executives (~20) |
| executive_zones | Executive-to-zone mapping (many-to-many) |
| schools | 142 schools (26 YP + 116 STEM) |
| enrollments | Student counts per school per year |
| quiz_results | Quiz scores by grade/level/mode |
| documentation_items | Programme document tracker with links |
| stem_school_details | STEM-specific fields (MOU, trainer, adoption) |
| users | Admin authentication |

---

## Migrations (3 Files)

1. **001_initial_schema.ts** - Core tables: academic_years, zones, executives, schools, enrollments, quizzes, documentation, teams
2. **002_add_programmes_and_stem.ts** - Programmes table, programme_id on schools, stem_school_details table
3. **003_add_users.ts** - Users table for authentication

---

## Seeds (5 Files)

1. **001_seed_data.ts** - 26 YP schools, enrollments, quiz results, documentation items, YLP teams
2. **002_backfill_links.ts** - Reads Excel trackers to fill documentation/team recording URLs
3. **003_backfill_schools.ts** - Reads school data Excel for city/state/code/zone/executive corrections
4. **004_stem_data.ts** - Reads Excel sheets 1 and 3 for 116 STEM schools + details
5. **005_admin_user.ts** - Creates admin user with hashed password

---

## API Endpoints (10 Route Groups)

| Route | Methods | Auth |
|-------|---------|------|
| /api/auth | POST /login, GET /me | Public (login) |
| /api/overview | GET | Protected |
| /api/schools | GET, PUT | Protected |
| /api/zones | GET | Protected |
| /api/quiz-results | GET, PUT | Protected |
| /api/documentation | GET, PUT | Protected |
| /api/comparison | GET | Protected |
| /api/teams | GET, PUT | Protected |
| /api/stem | GET | Protected |
| /api/academic-years | GET | Protected |

All protected routes require a valid JWT token in the Authorization header.

---

## Frontend Pages (10 Pages)

| Page | Route | Features |
|------|-------|----------|
| Login | /login | Split-panel branded login form |
| At a Glance | / | Stat tiles, zone pie chart (programme-aware) |
| Schools | /schools | DataTable with pagination, inline edit, zone/exec filters |
| Zones | /zones | Zone pie chart, executive coverage |
| STEM Pipeline | /stem-pipeline | 116 STEM schools with MOU/trainer/adoption status |
| Quizzes | /quizzes | Bar charts by grade + editable data table |
| Documentation | /documentation | Doc tracker with coverage bar, status chips, links |
| Year-on-Year | /comparison | Side-by-side metrics for two years |
| Roadmap | /roadmap | 3-year timeline view |
| Teams | /teams | YLP teams with recording links |

---

## Key Features

- **Programme Toggle** (YP / STEM) - filters all data, shows/hides relevant nav items
- **Pagination** on all data tables (10/25/50 per page)
- **Inline Editing** - click Edit on any row, modify fields, save to database
- **Year Selector** - global academic year filter on all pages
- **JWT Authentication** - admin login with protected routes
- **Excel-Driven Seeds** - data imported directly from .xlsx tracker files
- **Responsive Design** - mobile-friendly with collapsible sidebar

---

## Dev Commands

```
npm install                  # install all dependencies
docker compose up -d db      # start postgres (if using docker)
npm run db:migrate           # run knex migrations
npm run db:seed              # seed all data from Excel files
npm run dev                  # start client (:5173) + server (:4000)
npm run build                # production build
```

---

## Data Sources (Excel Files)

1. **YP_Documentation_Tracker (3).xlsx** - 2025-26 documentation items + YLP team recordings
2. **YP_Documentation_Tracker - 2024-25.xlsx** - 2024-25 documentation items + recordings
3. **GSL 2025 Onboarded School Data (1).xlsx** - All school data across 4 sheets:
   - Sheet 0: YP Enrollment (26 schools with student counts)
   - Sheet 1: STEM Pipeline (91 schools with MOU/sessions tracking)
   - Sheet 2: Young Pioneers (zone/executive assignments)
   - Sheet 3: STEM Adopted Schools (70 schools with trainer/adoption status)

---

## Repository Structure

```
yp-dashboard/
  client/                    # React + Vite frontend
    src/
      api/                   # Typed fetch wrappers per resource
      charts/                # Recharts chart components
      components/            # Reusable UI (DataTable, Card, StatTile, etc.)
      contexts/              # React Context (Auth, Programme)
      hooks/                 # React Query hooks
      pages/                 # One per dashboard section
      styles/                # Design tokens, global CSS
      types/                 # TypeScript interfaces
  server/                    # Express + Knex backend
    src/
      controllers/           # Request handlers
      db/                    # Knex instance
      middleware/            # Auth middleware
      routes/                # Express routers
      services/              # Business logic + DB queries
    migrations/              # Knex schema migrations
    seeds/                   # Data seed files
```

---

*Document generated on 2026-05-28*
*GSL Programme Dashboard - GetSetLearn*
