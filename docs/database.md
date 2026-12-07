# Scores database (PostgreSQL)

The judge app saves scores to **`data/scores.json`** by default. Setting **`DATABASE_URL`** switches it to
**PostgreSQL**, which the leaderboard can then read from too. Nothing else in the app changes: all score reads and saves
go through `app/store.js`.

| | `data/scores.json` (default) | PostgreSQL (`DATABASE_URL` set) |
|---|---|---|
| Setup | none | one database + one command |
| Leaderboard can read it | no (only this app) | yes |
| View / edit / export | open the file | DBeaver, Excel export |
| Backups | copy the file | the host's backups, or DBeaver export |

## Switch to PostgreSQL

1. **Get a database.** Free options: [Neon](https://neon.tech) or [Supabase](https://supabase.com); or ask university IT
   for one. Copy its connection string, which looks like
   `postgresql://user:password@host/dbname?sslmode=require`.
2. **Tell the app.** Add it to `.env.local` (never commit this file):
   ```bash
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```
3. **Create the tables and copy existing scores** (safe to run again; it never duplicates):
   ```bash
   node --env-file=.env.local scripts/import-scores.mjs
   ```
4. **Restart the app** (`npm run dev`, or `npm run build && npm start`). It now reads and saves in PostgreSQL.

To go back to the file, remove `DATABASE_URL` and restart.

## What is in the database

`db/schema.sql` creates:

| Name | Kind | What it holds |
|---|---|---|
| `judge_scores` | table | one row per judge per participant per workshop: `scores` (each topic), `total`, `note`, `updated_at` |
| `workshop_points` | view | points per participant per workshop = **average of the judges' totals**, and how many judges scored |
| `leaderboard` | view | total points over all workshops, rank, and points per workshop |

The points rule is also in `points()` in `app/lib.js`. If the competition changes the rule, change both.

## DBeaver (for organisers)

[DBeaver](https://dbeaver.io) (free) is a desktop app to look inside the database. The judge app does not need it.

1. **Database → New Database Connection → PostgreSQL**.
2. Paste the host, database, user and password from the connection string (or use the **URL** field).
   For Neon / Supabase, on the **SSL** tab tick **Use SSL** (mode `require`).
3. **Test Connection → Finish.** Open `Schemas → public → Tables / Views`.

Useful things to do there:

- **See results:** open the `leaderboard` view.
- **Fix a mistaken score:** open `judge_scores`, edit the cell, **Save**. (Better: the judge re-saves in the app.)
- **Export to Excel:** right-click a table or view → **Export Data → CSV / XLSX**.
- **Backup:** right-click the database → **Tools → Backup**.

## Still to decide (before connecting the leaderboard)

- **Points rule:** average of the judges' totals (current), sum, or scaled to another maximum?
- **When results are public:** live while judging, or only after a workshop is closed? (A "publish" switch per
  workshop is the next step.)
- **Participant login on the leaderboard:** the current one is a browser-only mock; real logins are needed if each
  result card must be private.
- **One participant list:** the leaderboard branch has Thai/English names and majors; use the same files here.
