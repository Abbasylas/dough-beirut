'use client';
import { branches, instagram, mapsUrl, telUrl } from '@/data/branches';
import { hoursText, status } from '@/lib/hours';
import { useStore } from '@/lib/store';
import { External } from './ui';

export function OpenBadge({ id, className = '' }: { id: string; className?: string }) {
  const { now } = useStore();
  const b = branches.find(x => x.id === id)!;
  if (!now) return <span className={className}>{hoursText(b)}</span>;
  const s = status(b, now);
  return <span className={`inline-flex items-center gap-2 ${className}`}><i aria-hidden className={`size-2.5 rounded-full ${s.open ? 'bg-[#9cc45f]' : 'border-2 border-amber'}`} />{s.text}</span>;
}

export function Branches() {
  const { branch, setBranch } = useStore();
  return (
    <section id="branches" aria-labelledby="branches-title" className="dome relative -mt-[clamp(3.5rem,13vw,11rem)] overflow-hidden bg-night pb-36 pt-20 text-cream lg:pt-36">
      <div className="tiles absolute inset-0 opacity-[0.06]" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-5 lg:px-10">
        <h2 id="branches-title" className="text-center text-[clamp(2.6rem,11vw,4.5rem)]">Two bakeries</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-10">
          {branches.map(b => (
            <article key={b.id} className="arch-card"><div className={`px-7 pb-8 pt-24 text-center lg:pt-32 ${b.id === branch.id ? 'bg-olive' : 'bg-[#33412a]'}`}>
              <h3 className="text-6xl lg:text-7xl">{b.name}</h3>
              <p className="mt-4 text-lg font-semibold"><OpenBadge id={b.id} /></p>
              <p className="tnum mt-1">{hoursText(b)}</p>
              {b.address && <p className="mt-1">{b.address}</p>}
              <div className="mt-7 grid gap-3">
                <a href={telUrl(b)} className="press tnum rounded-full bg-cream py-3.5 text-lg font-semibold text-ink hover:bg-white">{b.phone}</a>
                <External href={mapsUrl(b)} className="press rounded-full border-2 border-cream py-3 text-lg font-semibold hover:bg-cream hover:text-ink">Find on Google Maps</External>
              </div>
              <button type="button" aria-pressed={b.id === branch.id} onClick={() => setBranch(b.id)} className="press mt-4 rounded-full px-4 py-2.5 font-semibold underline decoration-2 underline-offset-4 aria-pressed:no-underline">{b.id === branch.id ? 'This is your branch' : `Make ${b.name} my branch`}</button>
            </div></article>
          ))}
        </div>
      </div>
      <footer className="relative mx-auto mt-20 max-w-5xl px-6 text-center lg:px-10">
        <External href={instagram.url} className="inline-block py-2 font-display text-2xl underline decoration-2 underline-offset-8">{instagram.handle}</External>
        <p className="mx-auto mt-8 max-w-[46ch] text-[0.97rem] text-[#cfd3bd]">Design concept, not the official Dough Beirut website. Menu and hours were read on 25 December 2026 and may have changed. The breads are illustrations, not photos.</p>
      </footer>
    </section>
  );
}
