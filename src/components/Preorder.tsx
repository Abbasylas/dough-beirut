'use client';
import { memo, useRef, useState, type FormEvent } from 'react';
import { branches, digits, telUrl } from '@/data/branches';
import { money } from '@/data/menu';
import { preorderTabs, type PreorderItem, type Size } from '@/data/preorder';
import { beirutToday } from '@/lib/hours';
import { add, lineKey, setBranch, setTab, type Line, useBranch, useNow, useTab, useTray } from '@/lib/store';
import { art } from '@/lib/art';

/** Redraws only when its own number changes. */
const Stepper = memo(function Stepper({ item, size, n }: { item: PreorderItem; size: Size; n: number }) {
  const key = lineKey(item.id, size.label), what = `${item.name}, ${size.label.toLowerCase()}`;
  const btn = 'press grid size-11 place-items-center rounded-full text-2xl leading-none';
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="tnum"><span className="text-soft">{size.label}</span> <span className="font-semibold">{money(size.price)}</span></span>
      <span className="flex items-center">
        {n > 0 && <>
          <button type="button" aria-label={`Remove one ${what}`} onClick={() => add(key, -1)} className={`${btn} text-burgundy hover:bg-[#f0dcd6]`}><svg viewBox="0 0 20 20" className="size-5 stroke-current stroke-[2.6]" strokeLinecap="round"><path d="M4 10h12" /></svg></button>
          <span key={n} className="bump tnum w-7 text-center font-bold" aria-live="polite" aria-label={`${n} ${what}`}>{n}</span>
        </>}
        <button type="button" aria-label={`Add one ${what}`} onClick={() => add(key, 1)} className={`${btn} bg-burgundy text-cream hover:bg-burgundy-deep`}><svg viewBox="0 0 20 20" className="size-5 stroke-current stroke-[2.6]" strokeLinecap="round"><path d="M4 10h12M10 4v12" /></svg></button>
      </span>
    </div>
  );
});

const MAX = 36;

/** The wooden tray. Typing in the form or changing tabs does not touch it. */
const Tray = memo(function Tray({ lines }: { lines: Line[] }) {
  const pieces = lines.flatMap(l => Array.from({ length: l.qty * l.pieces }, (_, i) => ({ id: `${l.key}-${i}`, art: l.art, i })));
  // when the tray is full, share the space so every item still shows
  const shown = pieces.length <= MAX ? pieces : lines.flatMap(l => pieces.filter(p => p.id.startsWith(l.key + '-')).slice(0, Math.max(1, Math.floor(MAX / lines.length)))).slice(0, MAX);
  return (
            <div className="tray order-1">
              <div className="grid min-h-40 lg:min-h-44 content-center p-3">
                {shown.length ? (
                  <div className="grid grid-cols-6 gap-1" aria-hidden>
                    {shown.map(p => <img key={p.id} src={art(p.art)} alt="" width={300} height={300} className="drop aspect-square h-auto w-full object-contain" style={{ '--d': `${(p.i % 12) * 0.025}s` } as React.CSSProperties} />)}
                  </div>
                ) : <p className="mx-auto max-w-[22ch] text-center font-display text-xl text-[#4d3413]">Your tray is empty. Tap a plus to start.</p>}
                {pieces.length > shown.length && <p className="mt-2 text-center font-semibold text-[#4d3413]">and {pieces.length - shown.length} more</p>}
              </div>
            </div>
  );
});

/** The list of things to add, for the open tab. */
function Picker() {
  const { qty } = useTray();
  const tab = useTab();
  const current = preorderTabs.find(t => t.id === tab)!;
  return (
          <div className="order-2 lg:order-none">
            <div id="tray-tabs" tabIndex={-1} role="group" aria-label="What to preorder" className="chips -mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 outline-offset-0 lg:mx-0 lg:flex-wrap lg:px-0">
              {preorderTabs.map(t => (
                <button key={t.id} type="button" aria-pressed={t.id === tab} onClick={() => setTab(t.id)}
                  className={`press shrink-0 rounded-full px-4 py-2.5 font-semibold ${t.id === tab ? 'bg-olive text-cream' : 'bg-cream text-ink hover:bg-white'}`}>{t.label}</button>
              ))}
            </div>
            <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
              {current.items.map(i => (
                <li key={i.id} className="flex items-center gap-4 border-b-2 border-[#c3cf9c] py-4">
                  <img src={art(i.art)} alt="" width={300} height={300} loading="lazy" className="size-20 shrink-0 object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xl leading-tight">{i.name}</p>
                    <div className="mt-1.5 space-y-1.5">{i.sizes.map(s => <Stepper key={s.label} item={i} size={s} n={qty[lineKey(i.id, s.label)] ?? 0} />)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
  );
}


export function Preorder() {
  const branch = useBranch();
  const { lines, total } = useTray();
  const now = useNow();
  const [name, setName] = useState(''), [date, setDate] = useState(''), [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ tray?: string; name?: string; date?: string }>({});
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const today = now ? beirutToday(now) : undefined;

  function send(e: FormEvent) {
    e.preventDefault();
    const err: typeof errors = {};
    if (!lines.length) err.tray = 'Add at least one item to your tray first.';
    if (!date) err.date = 'Pick the day you want to collect.';
    else if (today && date < today) err.date = 'That day has passed. Pick today or later.';
    if (!name.trim()) err.name = 'Add your name so the bakery knows whose order it is.';
    setErrors(err);
    if (Object.keys(err).length) {
      (err.tray ? document.getElementById('tray-tabs') : form.current?.querySelector<HTMLElement>(err.date ? '#po-date' : '#po-name'))?.focus();
      return;
    }
    const day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));
    const text = [
      `Hello Dough Beirut ${branch.name}, I would like to preorder:`, '',
      ...lines.map(l => `${l.qty} x ${l.name}${l.size === 'Each' ? '' : ` (${l.size.toLowerCase()})`}: ${money(l.price * l.qty)}`), '',
      `Estimated total: ${money(total)}`, `Pickup: ${branch.name}, ${day}`, `Name: ${name.trim()}`,
      ...(notes.trim() ? [`Notes: ${notes.trim()}`] : []), '', 'Please confirm the date and the final total. Thank you!',
    ].join('\n');
    window.open(`https://wa.me/${digits(branch.phone)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    setSent(true);
  }

  const field = 'mt-1.5 w-full rounded-2xl border-2 bg-white px-4 py-3 text-ink focus-visible:border-olive';
  const tone = (bad?: string) => (bad ? 'border-burgundy' : 'border-[#8d8a6c]');

  return (
    <section id="preorder" aria-labelledby="preorder-title" className="later later-tall scroll-mt-0 bg-[linear-gradient(180deg,#F7F2E7_0%,#E4EACB_14rem,#D3DDAE_100%)] pb-32 pt-14 lg:pb-48 lg:pt-20">
      <div className="mx-auto max-w-6xl px-5 lg:px-10">
        <h2 id="preorder-title" className="text-[clamp(3rem,13vw,5.5rem)]">Fill a tray</h2>
        <p className="mt-3 max-w-[44ch] text-lg text-soft">Pick your breads and bites, then send the order to the bakery on WhatsApp. They confirm the date and the total.</p>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-14">
          <Picker />

          <form ref={form} onSubmit={send} noValidate className="contents lg:sticky lg:top-6 lg:block lg:self-start">
            <Tray lines={lines} />
            <div className="order-3">
            {errors.tray && !lines.length && <p role="alert" className="mt-4 font-semibold text-burgundy">{errors.tray}</p>}

            {lines.length > 0 && (
              <div className="mt-6">
                <ul>
                  {lines.map(l => (
                    <li key={l.key} className="flex items-baseline gap-2 py-1">
                      <span className="tnum min-w-0"><b>{l.qty}</b> {l.name}{l.size !== 'Each' && <span className="text-soft">, {l.size.toLowerCase()}</span>}</span>
                      <span className="leader" aria-hidden />
                      <span className="tnum font-semibold">{money(l.price * l.qty)}</span>
                      <button type="button" aria-label={`Take ${l.name}, ${l.size.toLowerCase()} off the tray`} onClick={() => add(l.key, -l.qty)} className="press -my-2 -mr-2 grid size-9 place-items-center self-center rounded-full text-soft hover:bg-cream"><svg viewBox="0 0 20 20" className="size-4 stroke-current stroke-[2.4]" strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg></button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 flex items-baseline justify-between border-t-2 border-olive pt-3"><span className="font-display text-xl">Estimate</span><span className="tnum font-display text-3xl">{money(total)}</span></p>
                <p className="text-[0.95rem] text-soft">An estimate. The bakery confirms the final total.</p>
              </div>
            )}

            <fieldset className="mt-7">
              <legend className="font-semibold">Pick up from</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-full bg-cream p-1">
                {branches.map(b => (
                  <label key={b.id} className={`press cursor-pointer rounded-full py-2.5 text-center font-semibold has-focus-visible:outline-3 has-focus-visible:outline-ink ${b.id === branch.id ? 'bg-olive text-cream' : ''}`}>
                    <input type="radio" name="branch" value={b.id} checked={b.id === branch.id} onChange={() => setBranch(b.id)} className="sr-only" />{b.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5">
              <label htmlFor="po-date" className="font-semibold">Pickup day</label>
              <input id="po-date" type="date" min={today} value={date} onChange={e => setDate(e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'po-date-e' : undefined} className={`${field} ${tone(errors.date)} block min-h-13 appearance-none`} />
              {errors.date && <p id="po-date-e" className="mt-1.5 font-semibold text-burgundy">{errors.date}</p>}
            </div>
            <div className="mt-5">
              <label htmlFor="po-name" className="font-semibold">Your name</label>
              <input id="po-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'po-name-e' : undefined} className={`${field} ${tone(errors.name)}`} />
              {errors.name && <p id="po-name-e" className="mt-1.5 font-semibold text-burgundy">{errors.name}</p>}
            </div>
            <div className="mt-5">
              <label htmlFor="po-notes" className="font-semibold">Notes <span className="font-normal text-soft">(optional)</span></label>
              <textarea id="po-notes" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Allergies, pickup time, anything else" className={`${field} ${tone()} placeholder:text-[#6b6654]`} />
            </div>
            <button type="submit" className="press mt-6 w-full rounded-full bg-burgundy px-6 py-4 text-lg font-semibold text-cream hover:bg-burgundy-deep">Send on WhatsApp</button>
            {sent && <p role="status" className="mt-4 rounded-2xl bg-cream px-4 py-3">Your order is written out in WhatsApp. Press send there to finish. If WhatsApp didn’t open, call instead.</p>}
            <a href={telUrl(branch)} className="press tnum mt-3 block rounded-full border-2 border-olive px-6 py-3.5 text-center font-semibold text-ink hover:bg-cream">Call {branch.name}, {branch.phone}</a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
