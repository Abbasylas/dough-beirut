'use client';
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { menu, money, searchAliases, type MenuCategory, type MenuItem } from '@/data/menu';
import { setTab } from '@/lib/store';
import { Arch } from './ui';

const clean = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function filterMenu(query: string): MenuCategory[] {
  const words = clean(query).split(/\s+/).filter(Boolean);
  if (!words.length) return menu;
  const hit = (text: string) => words.every(w => text.includes(w) || Object.entries(searchAliases).some(([a, b]) => clean(a).startsWith(w) && w.length > 2 && text.includes(b)));
  return menu
    .map(c => ({ ...c, groups: c.groups.map(g => ({ ...g, items: g.items.filter(i => hit(clean([c.title, c.chip, c.note, g.title, i.name, i.desc].join(' ')))) })).filter(g => g.items.length) }))
    .filter(c => c.groups.length);
}

function Row({ item, path }: { item: MenuItem; path: string }) {
  const sizes = Array.isArray(item.price) ? item.price : null;
  return (
    <li data-item={path} className={`break-inside-avoid ${item.desc ? 'py-2.5' : 'py-1.5'}`}>
      <div className={`flex items-baseline gap-2 ${sizes ? 'flex-wrap sm:flex-nowrap' : ''}`}>
        <span className="font-semibold">{item.name}</span>
        <span className={`leader ${sizes ? 'max-sm:hidden' : ''}`} aria-hidden />
        {sizes ? (
          <span className="tnum flex gap-5 whitespace-nowrap max-sm:w-full">
            {sizes.map(s => <span key={s.label}><span className="text-[0.95rem] text-soft">{s.label} </span><span className="font-semibold">{money(s.price)}</span></span>)}
          </span>
        ) : item.price === null ? <span className="whitespace-nowrap text-[0.95rem] text-soft">Ask in store</span>
          : <span className="tnum font-semibold">{money(item.price as number)}</span>}
      </div>
      {item.desc && <p className="max-w-[52ch] pr-10 text-[0.97rem] leading-snug text-soft">{item.desc}</p>}
    </li>
  );
}

const Category = memo(function Category({ c }: { c: MenuCategory }) {
  const many = c.groups.length > 1;
  return (
    <section id={c.id} aria-labelledby={`${c.id}-title`} className="later scroll-mt-24 border-t-2 border-[#ddd5bd] py-9 first:border-t-0 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-14 lg:py-14">
      <div className="flex items-end justify-between gap-4 lg:sticky lg:top-28 lg:block lg:self-start">
        <Arch name={c.art} tone={c.tone} className="order-2 h-[7.4rem] w-[6.6rem] shrink-0 lg:mb-6 lg:h-60 lg:w-52" />
        <div className="pb-1">
          <h3 id={`${c.id}-title`} className="text-[2.1rem] text-olive lg:text-[2.6rem]">{c.title}</h3>
          {c.note && <p className="mt-1.5 text-soft">{c.note}</p>}
          {c.preorderTab && <a href="#preorder" onClick={() => setTab(c.preorderTab!)} className="mt-2 inline-block py-1 font-semibold text-burgundy underline decoration-2 underline-offset-4 hover:text-burgundy-deep">Preorder these</a>}
        </div>
      </div>
      <div className={`mt-4 lg:mt-0 ${many ? 'gap-x-14 md:columns-2' : ''}`}>
        {c.groups.map((g, i) => (
          <div key={g.title ?? i} className={many ? 'mb-6 break-inside-avoid' : ''}>
            {g.title && <h4 className="font-display text-xl">{g.title}</h4>}
            <ul className={!many && g.items.length > 5 ? 'gap-x-14 xl:columns-2' : many ? '' : 'max-w-2xl'}>{g.items.map(item => <Row key={item.name} item={item} path={`${c.id}/${g.title ?? ''}/${item.name}`} />)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
});

/** Has its own state, so passing a category while scrolling redraws the chips and not the dishes. */
function Chips({ shown }: { shown: MenuCategory[] }) {
  const [active, setActive] = useState(menu[0].id);
  const chips = useRef<HTMLDivElement>(null);

  // light up the chip of the category being read
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-22% 0px -70% 0px' });
    shown.forEach(c => { const el = document.getElementById(c.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [shown]);

  // keep that chip in view (on modest phones only once the page rests, because sliding it mid-scroll makes them stutter)
  useEffect(() => {
    const lite = document.documentElement.classList.contains('lite');
    const wait = setTimeout(() => {
      const bar = chips.current, el = bar?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
      if (!bar || !el) return;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches || lite;
      bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    }, lite ? 140 : 0);
    return () => clearTimeout(wait);
  }, [active]);

  return (
      <nav aria-label="Menu categories" className="chipbar sticky top-0 z-20 mt-5 border-b-2 border-[#ddd5bd] bg-cream">
        <div ref={chips} className="chips bg-cream mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 py-2.5 lg:gap-0.5 lg:px-9">
          {shown.map(c => (
            <a key={c.id} data-chip={c.id} href={`#${c.id}`} aria-current={active === c.id ? 'true' : undefined}
              className={`chip press shrink-0 rounded-full px-4 py-2.5 font-semibold lg:px-3.5 ${active === c.id ? 'bg-olive text-cream' : 'text-ink hover:bg-sage'}`}>{c.chip}</a>
          ))}
        </div>
      </nav>
  );
}

export function Menu() {
  const [q, setQ] = useState('');
  const query = useDeferredValue(q); // typing stays instant, the list catches up
  const shown = useMemo(() => filterMenu(query), [query]);
  const count = shown.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.items.length, 0), 0);

  return (
    <section id="menu" aria-labelledby="menu-title" className="scroll-mt-6">
      <div className="mx-auto max-w-6xl px-5 lg:px-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="menu-title" className="text-[clamp(3rem,13vw,5.5rem)]">Menu</h2>
            <p className="mt-2 text-soft">US dollars, taxes included</p>
          </div>
          <div className="relative md:w-80">
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 fill-none stroke-olive stroke-[2.6]" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            <input id="menu-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search, like zaatar or labneh" autoComplete="off" enterKeyHint="search"
              className="w-full rounded-full border-2 border-[#8d8a6c] bg-white py-3.5 pl-13 pr-5 text-ink placeholder:text-[#6b6654] focus-visible:border-olive" />
          </div>
        </div>
        <p aria-live="polite" className="sr-only">{q ? `${count} dishes found` : ''}</p>
      </div>

      <Chips shown={shown} />

      <div className="mx-auto max-w-6xl px-5 pb-16 lg:px-10">
        {shown.map(c => <Category key={c.id} c={c} />)}
        {!shown.length && (
          <div className="py-16 text-center">
            <p className="font-display text-2xl">Nothing on the menu matches “{q}”</p>
            <p className="mt-2 text-soft">Try one ingredient, like cheese or mushroom.</p>
            <button type="button" onClick={() => setQ('')} className="press mt-5 rounded-full bg-olive px-6 py-3 font-semibold text-cream">Show the whole menu</button>
          </div>
        )}
      </div>
    </section>
  );
}
