// Set up PostgreSQL and copy the scores from data/scores.json into it. Run once when switching to the database:
//   node --env-file=.env.local scripts/import-scores.mjs
// 1. runs db/schema.sql (creates the table and views if missing; safe to repeat)
// 2. copies every judge's scores from data/scores.json (existing rows for the same judge are updated, not duplicated)
import { readFileSync, existsSync } from 'node:fs';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env.local, then run: node --env-file=.env.local scripts/import-scores.mjs');
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query(readFileSync('db/schema.sql', 'utf8'));
  console.log('Schema ready: table judge_scores, views workshop_points and leaderboard.');

  const file = 'data/scores.json';
  const scores = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const criteria = JSON.parse(readFileSync('judging.json', 'utf8')).criteria.map(c => c.id);
  let n = 0;
  for (const [pid, byWorkshop] of Object.entries(scores)) for (const [wid, byJudge] of Object.entries(byWorkshop)) for (const [judge, v] of Object.entries(byJudge)) {
    const s = Object.fromEntries(criteria.filter(c => c in v).map(c => [c, +v[c]]));
    const total = Object.values(s).reduce((a, b) => a + b, 0);
    await db.query(
      `INSERT INTO judge_scores (participant_id, workshop_id, judge, scores, total, note)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (participant_id, workshop_id, judge)
       DO UPDATE SET scores = EXCLUDED.scores, total = EXCLUDED.total, note = EXCLUDED.note, updated_at = now()`,
      [pid, wid, judge, JSON.stringify(s), total, v.note || null],
    );
    n++;
  }
  console.log(existsSync(file) ? `Copied ${n} judge score${n === 1 ? '' : 's'} from ${file}.` : `No ${file} yet: nothing to copy.`);
} finally {
  await db.end();
}
