import { seasonal } from '@/data/seasonal';
import { art } from '@/lib/art';

export function Seasonal() {
  return (
    <section aria-labelledby="seasonal-title" className="mx-auto mb-16 max-w-6xl px-4 lg:mb-24 lg:px-10">
      <div className="rounded-[2rem_2rem_2rem_2rem] bg-burgundy px-4 pb-8 pt-9 text-cream lg:flex lg:items-center lg:gap-12 lg:px-14 lg:py-12">
        <div className="text-center lg:w-72 lg:shrink-0 lg:text-left">
          <h2 id="seasonal-title" className="text-[2.1rem] lg:text-5xl">{seasonal.title}</h2>
          <p className="mx-auto mt-3 max-w-[30ch] text-[#f3dcd0] lg:mx-0">{seasonal.extra} {seasonal.note}.</p>
        </div>
        <ul className="mt-7 grid flex-1 grid-cols-3 gap-2 lg:mt-0 lg:gap-8">
          {seasonal.items.map(i => (
            <li key={i.name} className="text-center">
              <img src={art(i.art)} alt="" width={420} height={420} loading="lazy" className="mx-auto h-auto w-full max-w-[13rem]" />
              <p className="mt-2 text-balance text-[0.95rem] font-medium leading-tight lg:text-lg">{i.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
