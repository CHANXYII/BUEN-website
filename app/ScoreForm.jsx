'use client';
// This judge's score form: tap a value per criterion (0, 0.5 ... max), see the total update live, add an optional
// note, then "Save" (stay right here; the page refreshes in place and says "Saved"), "Save & next" (next participant)
// or, on the last participant, "Save & finish" (back to the list). Criteria arrive with their `steps` worked out on the
// server. Key this component by participant + workshop so its state resets when either changes. The radios are
// uncontrolled and start from the saved score, so the form reset React does after Save puts the saved picks back.
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';

const fmt = n => +n.toFixed(2);

const time = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Buttons({ hasNext, saved }) {
  const { pending, data } = useFormStatus();
  const going = pending && data?.get('go');
  const onward = hasNext ? 'next' : 'finish';
  return (<>
    <div className="save-row">
      <button className="btn" name="go" value="stay" disabled={pending}>{going === 'stay' ? 'Saving…' : 'Save'}</button>
      <button className="btn primary" name="go" value={onward} disabled={pending}>{going === onward ? 'Saving…' : hasNext ? 'Save & next' : 'Save & finish'}</button>
    </div>
    {saved && !pending && <p key={saved} className="saved-msg" role="status">✓ Saved at {time(saved)}</p>}
  </>);
}

export default function ScoreForm({ action, id, workshop, criteria, initial, max, hasNext, children }) {
  const [vals, setVals] = useState(() => Object.fromEntries(criteria.map(c => [c.id, initial?.[c.id]])));
  const [state, formAction] = useActionState(action, null);
  const sum = criteria.reduce((n, c) => n + (vals[c.id] ?? 0), 0);
  const left = criteria.filter(c => vals[c.id] == null).length;
  return (
    <form action={formAction} className="sheet score-form">
      {children}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="workshop" value={workshop} />
      {criteria.map(c => (
        <fieldset key={c.id} className="crit">
          <legend><span>{c.name}</span><small>{vals[c.id] ?? '–'} / {c.max}</small></legend>
          {c.desc && <p className="desc">{c.desc}</p>}
          <div className="steps" style={{ '--n': c.steps.length }}>
            {c.steps.map(v => (
              <label key={v} className={v % 1 ? 'half' : undefined}>
                <input type="radio" name={c.id} value={v} required defaultChecked={initial?.[c.id] === v} onChange={() => setVals(o => ({ ...o, [c.id]: v }))} />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="note"><span>Comment <small>optional, other judges see it</small></span>
        <textarea name="note" rows="3" maxLength="500" defaultValue={initial?.note || ''} placeholder="e.g. strong presentation, demo needs work" />
      </label>
      <div className="live-total" aria-live="polite">
        <span>Your total</span>
        <strong>{fmt(sum)}<small> / {max}</small></strong>
        {left > 0 && <em>{left} to score</em>}
      </div>
      <Buttons hasNext={hasNext} saved={state?.at} />
    </form>
  );
}
