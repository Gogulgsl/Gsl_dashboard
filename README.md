# YP Dashboard — Backfill Missing Links

## What I found in the Excel

Two sheets in `YP_Documentation_Tracker.xlsx`:

| Sheet | Rows with data | What's there |
|---|---|---|
| **YP Documentation Tracker** | 24 items | category, sub-category, doc name, level, owner, availability, **link** |
| **YLP Recordings** | 10 teams | team name + **Google Drive recording URL** |

These map cleanly onto your existing schema fields:

- `documentation_items.link` — was NULL, the Excel has all 24 URLs
- `team_recordings.recording_url` — was NULL, the Excel has all 10 Google Drive URLs

## What's still NOT in the Excel

The user asked about "school code etc" — the workbook **does not contain school codes**. Row 1 of the docs sheet just points at a separate SharePoint file ("Enrolled Schools") which is what would actually hold them. To fill `schools.school_code`, you need that file (or the GSL CRM export). Until then, leaving them NULL is correct — your `CLAUDE.md` already calls this out as an open data-quality item and the UI is supposed to surface it as a "data quality note" rather than fabricate codes.

## Recommended approach: a Knex *backfill* seed (don't rebuild)

Your stack is Knex + Postgres. The cleanest way to slot new data into a built-and-seeded app is a numbered seed file that does **UPDATE on composite keys** instead of INSERT. It's idempotent, reuses your existing config, and leaves migrations alone (the columns already exist).

### File layout

```
server/seeds/
  01_base.ts                ← what you already have (untouched)
  02_backfill_links.ts      ← NEW — drop this in
```

### Steps

1. Drop `02_backfill_links.ts` into `server/seeds/`.
2. Run: `npm run db:seed` (or `npx knex seed:run --specific=02_backfill_links.ts` if you only want this one).
3. Console will print something like:
   ```
   [backfill] documentation_items: 24 updated, 0 unmatched
   [backfill] team_recordings: 0 updated, 10 created
   ```
4. If any rows show as "unmatched", it means the `category` / `sub_category` / `document_name` / `level` strings in your seed don't exactly match the Excel. Adjust either side and re-run — it's idempotent.

### Why this and not a fresh migration?

- **No schema change is needed.** The `link` column and `team_recordings` table already exist per your `CLAUDE.md` §5.
- **Migrations are for DDL; seeds are for data.** Putting a data UPDATE in a migration is an anti-pattern and would conflict if you ever re-create the DB.
- **Re-runnable.** Future trackers (2024–25, the eventual `/admin/import`) can follow the exact same pattern.

## Plain SQL fallback

If you'd rather not touch the Node codebase right now, `backfill_links.sql` does the same thing directly:

```bash
psql "$DATABASE_URL" -f backfill_links.sql
```

Wrapped in a transaction, uses `ON CONFLICT … DO UPDATE` for the YLP table, and ends with a sanity-check `SELECT` so you can see the counts.

## Once this lands, two small UI changes pay off

These don't require rebuilds — both fit into pages you already have:

1. **`/documentation`** — the table already has a `link` column wired up; once these UPDATEs run, the "View" buttons will start working. Confirm the link renderer (a) opens in a new tab and (b) does `rel="noopener noreferrer"`.
2. **`/teams`** — same deal: `recording_url` will now be populated for all 10 teams, so the "Watch" chip becomes clickable.

## Next priority after this

Your `CLAUDE.md` §11 lists the real outstanding gaps:

- 🔴 **2023–24 tracker** — when you get it, the cleanest route is to finally build `/admin/import` (the optional admin path you scoped). The backfill seed above is essentially a hand-coded preview of what that endpoint will do programmatically.
- 🔴 **2024–25 enrollment** — needs the school list from GSL ops; same xlsx-import pattern.
- 🟢 **`schools.school_code`** — also needs to come from the source list, not this tracker.

Build `/admin/import` once and these stop being one-off scripts.
