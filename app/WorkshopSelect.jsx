'use client';
// Workshop picker on the participant list; keeps the Not scored filter when switching.
import { useRouter } from 'next/navigation';

export default function WorkshopSelect({ workshops, selected, show }) {
  const router = useRouter();
  return <label className="workshop-filter"><span>Workshop</span><select value={selected} onChange={e => router.push(`/?workshop=${e.target.value}${show ? `&show=${show}` : ''}`)}>{workshops.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>;
}
