import { StoreProvider } from '@/lib/store';
import { showSeasonal } from '@/data/seasonal';
import { Hero } from './Hero';
import { Fatayer } from './Fatayer';
import { Seasonal } from './Seasonal';
import { Menu } from './Menu';
import { Preorder } from './Preorder';
import { Branches } from './Branches';
import { Dock } from './Dock';
import { Warm } from './Warm';

export function Site() {
  return (
    <StoreProvider>
      <a href="#menu" className="sr-only z-50 rounded-full bg-ink px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to the menu</a>
      <main>
        <Hero />
        <Fatayer />
        <div className="dome relative z-10 -mt-[clamp(3.5rem,13vw,11rem)] bg-cream pt-[clamp(3.5rem,11vw,8rem)]">
          {showSeasonal && <Seasonal />}
          <Menu />
        </div>
        <Preorder />
        <Branches />
      </main>
      <Dock />
      <Warm />
    </StoreProvider>
  );
}
