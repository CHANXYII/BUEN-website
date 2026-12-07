// Score storage. Every read and save of scores goes through getScores() / saveScore(), so the storage can change
// without touching the pages:
//   - DATABASE_URL not set -> data/scores.json (one file, fine for a single server)
//   - DATABASE_URL set     -> PostgreSQL, table judge_scores (create it with db/schema.sql; see docs/database.md)
// getScores() returns the same shape for both:
//   { [participantId]: { [workshopId]: { [judge]: { [criterionId]: number, note?: string } } } }
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'node:fs';

const FILE = 'data/scores.json';
const usePostgres = () => !!process.env.DATABASE_URL;

// One connection pool per server process. Kept on globalThis so `next dev` reloads reuse it instead of opening more.
async function db() {
  if (!globalThis.__buenScoresPool) {
    const { default: pg } = await import('pg');
    globalThis.__buenScoresPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  }
  return globalThis.__buenScoresPool;
}

export async function getScores() {
  if (!usePostgres()) return existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
  const { rows } = await (await db()).query('SELECT participant_id, workshop_id, judge, scores, note FROM judge_scores');
  const out = {};
  for (const r of rows) ((out[r.participant_id] ||= {})[r.workshop_id] ||= {})[r.judge] = { ...r.scores, ...(r.note ? { note: r.note } : {}) };
  return out;
}

// scores = { [criterionId]: number }; total = their sum (stored in Postgres so the views and DBeaver can use it).
export async function saveScore(judge, participantId, workshopId, scores, note, total) {
  if (!usePostgres()) {
    const s = await getScores();
    ((s[participantId] ||= {})[workshopId] ||= {})[judge] = { ...scores, ...(note ? { note } : {}) };
    mkdirSync('data', { recursive: true });
    writeFileSync(FILE + '.tmp', JSON.stringify(s, null, 2));
    renameSync(FILE + '.tmp', FILE); // atomic swap: a crash mid-write never corrupts the file
    return;
  }
  await (await db()).query(
    `INSERT INTO judge_scores (participant_id, workshop_id, judge, scores, total, note, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())
     ON CONFLICT (participant_id, workshop_id, judge)
     DO UPDATE SET scores = EXCLUDED.scores, total = EXCLUDED.total, note = EXCLUDED.note, updated_at = now()`,
    [participantId, workshopId, judge, JSON.stringify(scores), total, note || null],
  );
}
