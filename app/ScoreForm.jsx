'use client';
// The scorecard, one card that is also the form, laid out to fit a laptop screen without scrolling:
//   left  = the participant (name panel, cut-out photo)
//   right = workshop + status, the Scores table, comment, Save buttons
// In the Scores table each topic has  − value +  (one step = 0.5 by default); tapping the value opens a one-tap picker
// (0, 0.5 ... max) for that topic. Unscored topics show "–" and + starts at the first step, so nothing is pre-filled.
// "Save" saves and returns to the participant list; it is enabled once every topic has a score.
// Criteria arrive with their `steps` worked out on the server. Key this component by participant + workshop.
import { Fragment, useState } from 'react';
import { useFormStatus } from 'react-dom';

const fmt = n => +n.toFixed(2);

function SaveButton({ left }) {
  const { pending } = useFormStatus();
  return (<>
    <button className="btn primary sc-save" disabled={pending || left > 0}>{pending ? 'Saving…' : 'Save'}</button>
    {left > 0 && <p className="save-hint">Score {left} more topic{left === 1 ? '' : 's'} to save</p>}
  </>);
}

export default function ScoreForm({ action, id, workshop, show, criteria, initial, max, poster: p, children }) {
  const [vals, setVals] = useState(() => Object.fromEntries(criteria.map(c => [c.id, initial?.[c.id]])));
  const [open, setOpen] = useState(null);
  const sum = criteria.reduce((n, c) => n + (vals[c.id] ?? 0), 0);
  const left = criteria.filter(c => vals[c.id] == null).length;
  const set = (cid, v) => setVals(o => ({ ...o, [cid]: v }));
  const nudge = (c, dir) => {
    const v = vals[c.id];
    if (v == null) { if (dir > 0) set(c.id, c.steps.at(1) ?? c.steps.at(0)); return; }
    const i = c.steps.indexOf(v);
    set(c.id, c.steps.at(Math.min(c.steps.length - 1, Math.max(0, i + dir))));
  };
  return (
    <form action={action} className={`scorecard sc2${p.cut ? ' cut' : ''}`} aria-label={`Scorecard for ${p.name}`} onKeyDown={e => e.key === 'Escape' && setOpen(null)}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="workshop" value={workshop} />
      {show && <input type="hidden" name="show" value={show} />}
      {criteria.map(c => <input key={c.id} type="hidden" name={c.id} value={vals[c.id] ?? ''} />)}

      <div className="sc-side">
        <div className="poster-id">
          <p className="poster-tag">Participant</p>
          <p className="poster-name" translate="no">{p.name}</p>
          <dl><div><dt>ID</dt><dd>{p.id}</dd></div>{p.major && <div><dt>Major</dt><dd>{p.major}</dd></div>}</dl>
        </div>
        <div className="sc-photo"><img src={p.img} alt="" /></div>
      </div>

      <div className="sc-main">
        <header className="sc-top">
          <div><p className="poster-kicker">{p.kicker}</p><h1 className="sc-title">{p.title}</h1></div>
          {children}
        </header>
        <table className="poster-scores scoring">
          <thead><tr><th>Scores</th><th className="num">You</th></tr></thead>
          <tbody>
            {criteria.map(c => {
              const v = vals[c.id];
              return (
                <Fragment key={c.id}>
                  <tr className={v != null ? 'done' : undefined}>
                    <td><span className="t-name">{c.name}</span>{c.desc && <small className="t-desc" title={c.desc}>{c.desc}</small>}</td>
                    <td className="num">
                      <div className="stepper">
                        <button type="button" aria-label={`Lower ${c.name}`} disabled={v == null || v === 0} onClick={() => nudge(c, -1)}>−</button>
                        <button type="button" className="val" aria-expanded={open === c.id} aria-label={`${c.name}: ${v ?? 'not scored'} of ${c.max}. Choose a score`} onClick={() => setOpen(open === c.id ? null : c.id)}>{v ?? '–'}<small> / {c.max}</small></button>
                        <button type="button" aria-label={`Raise ${c.name}`} disabled={v === c.max} onClick={() => nudge(c, 1)}>+</button>
                      </div>
                    </td>
                  </tr>
                  {open === c.id && (
                    <tr className="picker-row"><td colSpan={2}>
                      <div className="picker" role="group" aria-label={`Score for ${c.name}`}>
                        {c.steps.map(s => <button type="button" key={s} className={`${s % 1 ? 'half' : ''}${s === v ? ' on' : ''}`} aria-pressed={s === v} onClick={() => { set(c.id, s); setOpen(null); }}>{s}</button>)}
                      </div>
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot><tr><td>Total</td><td className="num" aria-live="polite">{fmt(sum)}<small> / {max}</small></td></tr></tfoot>
        </table>
        <label className="note"><span className="sr-only">Comment (optional, other judges see it)</span>
          <textarea name="note" rows="2" maxLength="500" defaultValue={initial?.note || ''} placeholder="Comment (optional, other judges see it)" />
        </label>
        <SaveButton left={left} />
      </div>
    </form>
  );
}
