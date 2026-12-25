import { art } from '@/lib/art';
import { logo } from '@/data/logo';

const panes = [
  { href: '#breads', label: 'Breads', bg: 'bg-olive text-cream', side: 'left-[12%]', dx: '-34%', dy: '-30%', r: '-7deg', imgs: [['loaf', 'w-[98%] left-[7%] top-[0%]']] },
  { href: '#manakish', label: 'Manakish', bg: 'bg-[#d5dfad] text-ink', side: 'right-[8%]', dx: '34%', dy: '-30%', r: '7deg', imgs: [['manakish', 'w-[92%] left-[-5%] top-[2%]']] },
  { href: '#fatayer', label: 'Fatayer', bg: 'bg-amber text-ink', side: 'left-[8%]', dx: '-34%', dy: '30%', r: '6deg', imgs: [['fatayer-bakleh', 'w-[92%] left-[-14%] top-[4%]'], ['fatayer-shrimp', 'w-[92%] left-[20%] top-[32%]']] },
  { href: '#croissants', label: 'Croissants', bg: 'bg-night text-cream', side: 'right-[8%]', dx: '34%', dy: '30%', r: '-6deg', imgs: [['croissant', 'w-[112%] left-[-6%] top-[8%]']] },
];

const flour = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.2, d = 60 + ((i * 37) % 70);
  return { px: `${Math.round(Math.cos(a) * d)}px`, py: `${Math.round(Math.sin(a) * d)}px`, ps: 0.6 + ((i * 7) % 5) / 4, s: 6 + ((i * 5) % 9) };
});

export function Hero() {
  return (
    <section className="hero relative overflow-hidden pb-24 lg:pb-32">
      <div className="tiles absolute inset-0" aria-hidden />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 lg:grid lg:min-h-[100svh] lg:grid-cols-[1fr_auto] lg:grid-rows-[auto_1fr] lg:items-center lg:gap-x-16 lg:px-10">
        <div className="sign rounded-b-[2.6rem] bg-white px-6 pb-5 pt-3 lg:justify-self-start">
          {/* The bakery's logo, exactly as supplied and built into the page. To replace it, see the README. */}
          <img src={logo.src} alt="Dough Beirut" width={logo.width} height={logo.height} decoding="sync" className="h-auto w-[76px] lg:w-[104px]" />
        </div>
        <div className="mt-5 text-center lg:mt-0 lg:self-start lg:pt-[9vh] lg:text-left">
          <h1 className="hero-line max-w-[15ch] text-[clamp(2.1rem,10.4vw,3.4rem)] text-ink sm:text-6xl lg:max-w-[9.5ch] lg:text-[clamp(3.6rem,6vw,6.4rem)]">Where heritage meets sourdough flavor</h1>
          <div className="mt-9 hidden gap-3 lg:flex">
            <a href="#preorder" className="press rounded-full bg-burgundy px-8 py-4 text-lg font-semibold text-cream hover:bg-burgundy-deep">Preorder</a>
            <a href="#menu" className="press rounded-full bg-cream px-8 py-4 text-lg font-semibold text-ink hover:bg-white">See the menu</a>
          </div>
        </div>
        <nav aria-label="Straight to a favourite" className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="window">
            {panes.map((p, i) => (
              <a key={p.label} href={p.href} className={`pane ${p.bg}`} style={{ '--i': i, '--dx': p.dx, '--dy': p.dy, '--r': p.r } as React.CSSProperties}>
                {p.imgs.map(([n, c]) => (
                  <picture key={n}>
                    <source media="(min-width: 1024px)" srcSet={art(n, 'lg')} />
                    <img src={art(n)} alt="" width={900} height={/^(fat|cro)/.test(n) ? 558 : 900} className={`h-auto ${c}`} fetchPriority="high" decoding="sync" />
                  </picture>
                ))}
                <span className={p.side}>{p.label}</span>
              </a>
            ))}
            <div className="star" aria-hidden>
              <svg viewBox="0 0 100 100"><path d="M50 2Q58 42 98 50 58 58 50 98 42 58 2 50 42 42 50 2Z" fill="#E0A84E" stroke="#F7F2E7" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" /></svg>
              {flour.map((f, i) => <i key={i} className="puff absolute left-1/2 top-1/2 rounded-full bg-white opacity-0" style={{ width: f.s, height: f.s, '--px': f.px, '--py': f.py, '--ps': f.ps } as React.CSSProperties} />)}
            </div>
          </div>
        </nav>
      </div>
    </section>
  );
}
