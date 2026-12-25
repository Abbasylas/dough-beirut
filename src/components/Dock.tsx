'use client';
import { useRef } from 'react';
import { branches, mapsUrl, telUrl } from '@/data/branches';
import { money } from '@/data/menu';
import { hoursText, status } from '@/lib/hours';
import { setBranch, useBranch, useNow, useTray } from '@/lib/store';
import { OpenBadge } from './Branches';
import { External } from './ui';

/** Always at hand: which branch, the menu, the preorder. */
export function Dock() {
  const branch = useBranch();
  const { total } = useTray();
  const now = useNow();
  const sheet = useRef<HTMLDialogElement>(null);
  return (
    <>
      <nav aria-label="Quick actions" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-1.5 rounded-full bg-night p-1.5 text-cream shadow-[0_0_0_2px_rgb(247_242_231/0.22),0_7px_0_rgb(31_42_23/0.25)]">
          <button type="button" onClick={() => sheet.current?.showModal()} aria-haspopup="dialog" className="press flex min-w-0 flex-1 flex-col justify-center rounded-full py-1 pl-5 pr-2 text-left leading-tight hover:bg-[#33412a]">
            <span className="flex items-center gap-1.5 font-semibold">{branch.name}<svg viewBox="0 0 12 8" aria-hidden className="w-2.5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round"><path d="m1.5 6 4.5-4L10.500 6" /></svg></span>
            <span className="truncate text-[0.85rem] text-[#dfe3cd]">{now ? status(branch, now).text : hoursText(branch)}</span>
          </button>
          <a href="#menu" className="press grid place-items-center rounded-full px-4 py-3 font-semibold hover:bg-[#33412a]">Menu</a>
          <a href="#preorder" className="press tnum grid place-items-center rounded-full bg-burgundy px-5 font-semibold hover:bg-burgundy-deep"><span className="text-center leading-tight">Preorder{total > 0 && <b key={total} className="bump block">{money(total)}</b>}</span></a>
        </div>
      </nav>

      <dialog ref={sheet} aria-labelledby="sheet-title" className="sheet p-6 pb-8" onClick={e => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="flex items-center justify-between">
          <h2 id="sheet-title" className="text-3xl">Your branch</h2>
          <button type="button" aria-label="Close" onClick={() => sheet.current?.close()} className="press grid size-11 place-items-center rounded-full hover:bg-sage"><svg viewBox="0 0 20 20" className="size-5 stroke-current stroke-[2.4]" strokeLinecap="round"><path d="m4 4 12 12M16 4 4 16" /></svg></button>
        </div>
        {branches.map(b => (
          <div key={b.id} className={`mt-4 rounded-3xl p-5 ${b.id === branch.id ? 'bg-sage' : 'border-2 border-[#ddd5bd]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl">{b.name}</h3>
                <p className="mt-1 font-semibold"><OpenBadge id={b.id} /></p>
                <p className="text-soft">{hoursText(b)}</p>
              </div>
              <button type="button" aria-pressed={b.id === branch.id} aria-label={b.id === branch.id ? `${b.name} selected` : `Choose ${b.name}`} onClick={() => { setBranch(b.id); sheet.current?.close(); }} className="press rounded-full bg-olive px-5 py-2.5 font-semibold text-cream aria-pressed:bg-transparent aria-pressed:text-olive">{b.id === branch.id ? 'Selected' : 'Choose'}</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center font-semibold">
              <a href={telUrl(b)} className="press rounded-full border-2 border-olive bg-cream py-2.5">Call</a>
              <External href={mapsUrl(b)} className="press rounded-full border-2 border-olive bg-cream py-2.5">Directions</External>
            </div>
          </div>
        ))}
      </dialog>
    </>
  );
}
