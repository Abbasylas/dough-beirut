import { Suspense } from 'react';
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
import { Pace } from './Pace';

export function Site() {
  return (
    <StoreProvider>
      <a href="#menu" className="sr-only z-50 rounded-full bg-ink px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to the menu</a>
      <main>
        <Hero />
        <Suspense><Fatayer /></Suspense>
        <div className="dome relative z-10 -mt-[clamp(3.5rem,13vw,11rem)] bg-cream pt-[clamp(3.5rem,11vw,8rem)]">
          {showSeasonal && <Seasonal />}
          {/* Each Suspense lets the browser breathe between waking up one section and the next. */}
          <Suspense><Menu /></Suspense>
        </div>
        <Suspense><Preorder /></Suspense>
        <Suspense><Branches /></Suspense>
      </main>
      <Dock />
      <Warm />
      <Pace />
    </StoreProvider>
  );
}
