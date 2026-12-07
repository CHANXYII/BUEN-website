'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkLogin, sign, requireJudge, config, participants, stepOf, total } from './lib';
import { saveScore } from './store';

export async function login(fd) {
  const name = String(fd.get('name') || '').trim();
  if (!checkLogin(name, String(fd.get('password') || ''))) redirect('/login?error=1');
  (await cookies()).set('judge', `${name}.${sign(name)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 12 });
  redirect('/');
}

export async function logout() {
  (await cookies()).delete('judge');
  redirect('/login');
}

// Save this judge's score, then go back to the participant list (it shows "Score saved for BUENxx"). Each value snaps
// to the criterion's step (0.5 by default) inside 0..max; the optional note is kept to 500 characters.
export async function save(fd) {
  const me = await requireJudge();
  const id = String(fd.get('id'));
  const workshop = String(fd.get('workshop') || '');
  if (!participants().some(p => p.id === id)) throw new Error('Unknown participant');
  if (!config().workshops.some(w => w.id === workshop)) throw new Error('Unknown workshop');
  const vals = Object.fromEntries(config().criteria.map(c => {
    const v = fd.get(c.id);
    if (v === null || v === '') throw new Error(`Missing score for ${c.name}`);
    const step = stepOf(c);
    return [c.id, Math.min(c.max, Math.max(0, Math.round((+v || 0) / step) * step))];
  }));
  const note = String(fd.get('note') || '').trim().slice(0, 500);
  await saveScore(me, id, workshop, vals, note, total(vals, config().criteria));
  const show = fd.get('show') === 'todo' ? '&show=todo' : '';
  redirect(`/?workshop=${encodeURIComponent(workshop)}${show}&saved=${id}`);
}
