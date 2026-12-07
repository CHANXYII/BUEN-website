// Server-only helpers: config, participants, judge sessions, score maths. Score storage lives in ./store.js.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const read = p => JSON.parse(readFileSync(p, 'utf8'));
export const config = () => read('judging.json');

export const participants = () => readdirSync('docs/participants').filter(f => f.endsWith('.json')).sort().map(f => {
  const p = read(`docs/participants/${f}`);
  const ext = ['jpg', 'jpeg', 'png', 'webp'].find(e => existsSync(`public/photos/${p.id}.${e}`));
  if (ext) p.photo = `${process.env.BASE_PATH}/photos/${p.id}.${ext}`;
  // Banner cut-out on the score page: transparent PNG/WebP, about 3:4, figure standing on the bottom edge.
  const cut = ['png', 'webp'].find(e => existsSync(`public/banners/${p.id}.${e}`));
  if (cut) p.cutout = `${process.env.BASE_PATH}/banners/${p.id}.${cut}`;
  return p;
});

// Judges come from env JUDGES="name:password,name2:password2". Sessions are an HMAC-signed cookie (SESSION_SECRET).
const judges = () => Object.fromEntries((process.env.JUDGES || '').split(',').filter(s => s.includes(':')).map(s => {
  const i = s.indexOf(':');
  return [s.slice(0, i).trim(), s.slice(i + 1)];
}));
const eq = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
export const sign = name => {
  if (!process.env.SESSION_SECRET) throw new Error('Set SESSION_SECRET');
  return createHmac('sha256', process.env.SESSION_SECRET).update(name).digest('base64url');
};
// ponytail: no login rate limit; fine for a few admin-set judge passwords, add one if this goes public-facing.
export const checkLogin = (name, pw) => Object.hasOwn(judges(), name) && eq(judges()[name], pw);

export async function judge() {
  const v = (await cookies()).get('judge')?.value || '';
  const i = v.lastIndexOf('.'), name = v.slice(0, i);
  return i > 0 && Object.hasOwn(judges(), name) && eq(v.slice(i + 1), sign(name)) ? name : null;
}
export const requireJudge = async () => (await judge()) || redirect('/login');

export const total = (vals, criteria) => criteria.reduce((n, c) => n + (+vals?.[c.id] || 0), 0);
export const maxTotal = criteria => criteria.reduce((n, c) => n + c.max, 0);
// Score steps: 0, 0.5, 1 ... max (judging.json "step", default 0.5). fmt drops float noise: 12.5, not 12.500000001.
export const stepOf = c => c.step || config().step || 0.5;
export const fmt = n => (Number.isFinite(n) ? +n.toFixed(2) : '–');

// Leaderboard points (for the future /leaderboard page): a participant's points in a workshop = the average of the
// judges' totals there. db/schema.sql has the same rule as the workshop_points view, so change both together.
// Returns { [participantId]: { [workshopId]: { points, judges } } }.
export function points(scores, criteria) {
  const out = {};
  for (const [pid, byWorkshop] of Object.entries(scores)) for (const [wid, byJudge] of Object.entries(byWorkshop)) {
    const totals = Object.values(byJudge).map(v => total(v, criteria));
    if (totals.length) (out[pid] ||= {})[wid] = { points: fmt(totals.reduce((n, t) => n + t, 0) / totals.length), judges: totals.length };
  }
  return out;
}
