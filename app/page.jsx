// Participant list: a compact toolbar (workshop, "You've scored 6 / 25" with a progress bar, Not scored | All filter)
// and small cards showing this judge's own total once scored. ?show=todo keeps only the participants still to score;
// it is carried through the score page and back after Save.
import Link from 'next/link';
import { requireJudge, config, participants, total, maxTotal, fmt } from './lib';
import { getScores } from './store';
import Bar, { Fig } from './Bar';
import WorkshopSelect from './WorkshopSelect';

export default async function Home({ searchParams }) {
  const me = await requireJudge();
  const { criteria, workshops } = config();
  const sp = await searchParams, saved = sp?.saved, todo = sp?.show === 'todo';
  const workshop = workshops.find(w => w.id === sp?.workshop) || workshops[0];
  const s = await getScores(), max = maxTotal(criteria), all = participants();
  const mineOf = p => s[p.id]?.[workshop.id]?.[me];
  const done = all.filter(mineOf).length, list = todo ? all.filter(p => !mineOf(p)) : all;
  const q = `?workshop=${workshop.id}${todo ? '&show=todo' : ''}`;
  return (<>
    <Bar me={me} />
    <main className="wrap">
      {saved && <p className="toast" role="status">✓ Score saved for {saved}</p>}
      <div className="list-bar">
        <h1 className="sr-only">Participants</h1>
        <WorkshopSelect workshops={workshops} selected={workshop.id} show={todo ? 'todo' : ''} />
        <div className="progress-box" aria-label={`You have scored ${done} of ${all.length} participants`}>
          <span>You&apos;ve scored <strong>{done} / {all.length}</strong></span>
          <span className="bar"><span style={{ width: `${(done / all.length) * 100}%` }} /></span>
        </div>
        <nav className="show-filter" aria-label="Show">
          <Link href={`/?workshop=${workshop.id}&show=todo`} aria-current={todo ? 'page' : undefined}>Not scored ({all.length - done})</Link>
          <Link href={`/?workshop=${workshop.id}`} aria-current={todo ? undefined : 'page'}>All</Link>
        </nav>
      </div>
      {list.length === 0 && <p className="all-done">You&apos;ve scored everyone in {workshop.name}. <Link href={`/?workshop=${workshop.id}`}>Show all</Link></p>}
      <div className="participant-grid">{list.map(p => {
        const mine = mineOf(p);
        return (
          <Link className={`participant-card pb${p.cutout ? ' cut' : ''}`} key={p.id} href={`/p/${p.id}${q}`}>
            <Fig p={p} />
            <span className="txt">
              <span className="id">{p.id}</span>
              <strong translate="no">{p.name}</strong>
              {p.major && <small>{p.major}</small>}
              {mine ? <span className="score-status scored">✓ {fmt(total(mine, criteria))} / {max}</span> : <span className="score-status not-scored">Not scored</span>}
            </span>
          </Link>
        );
      })}</div>
    </main>
  </>);
}
