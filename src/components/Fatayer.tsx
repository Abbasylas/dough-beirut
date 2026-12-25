'use client';
import { fatayerStory } from '@/data/fatayer';
import { menu, money, type MenuItem } from '@/data/menu';
import { art } from '@/lib/art';
import { useSeen } from './ui';

const all = menu.find(c => c.id === 'fatayer-menu')!.groups[0].items;

function Panel({ s, item }: { s: (typeof fatayerStory)[number]; item: MenuItem }) {
  const ref = useSeen<HTMLElement>(0.45);
  return (
    <article ref={ref} className="rise flex items-center justify-center" style={{ background: s.bg, color: s.ink }}>
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-24 pt-10 lg:flex-row lg:justify-center lg:gap-[7vw] lg:pb-10">
        <div className="relative flex items-center justify-center">
          <div className="plate" style={{ background: s.plate }} />
          <picture className="contents">
            <source media="(min-width: 1024px)" srcSet={art(s.id, 'lg')} />
            <img src={art(s.id, 'md')} alt="" width={900} height={558} loading="lazy" className="settle absolute h-auto w-[min(92vw,56svh)] max-w-none lg:w-[min(50vw,76svh)]" />
          </picture>
        </div>
        <div className="mt-7 max-w-md text-center lg:mt-0 lg:w-[26rem] lg:text-left">
          <h3 className="text-[clamp(2.4rem,11vw,3.2rem)] lg:text-[clamp(4rem,5.6vw,5.6rem)]">{item.name}</h3>
          <p className="mt-3 text-balance text-lg leading-snug lg:text-2xl">{item.desc}</p>
          <p className="mt-4 font-display text-4xl lg:text-6xl">{money(item.price as number)}</p>
        </div>
      </div>
    </article>
  );
}

export function Fatayer() {
  return (
    <section id="fatayer" aria-labelledby="fatayer-title" className="relative scroll-mt-0">
      <div className="mx-auto max-w-3xl px-6 pb-16 pt-6 text-center lg:pb-24">
        <h2 id="fatayer-title" className="text-[clamp(2.4rem,10vw,4.5rem)]">The color is in the dough</h2>
        <p className="mx-auto mt-4 max-w-[34ch] text-lg text-soft">Four artisan fatayer, naturally colored. Scroll and each one rises.</p>
      </div>
      <div className="relative">
        {fatayerStory.map(s => <Panel key={s.id} s={s} item={all.find(i => i.id === s.id)!} />)}
      </div>
    </section>
  );
}
