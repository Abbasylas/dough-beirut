'use client';
import { useEffect } from 'react';

/**
 * Keeps the page smooth on modest phones.
 * layout.tsx turns on the "lite" class straight away for phones that report 4 GB of memory or less.
 * iPhones and some others do not report it, so this also times the first scroll and turns it on if frames come slowly.
 */
export function Pace() {
  useEffect(() => {
    const root = document.documentElement;

    // Gliding past the whole menu makes a slow phone draw all of it. Far jumps go straight there.
    const jump = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const to = a && document.getElementById(a.getAttribute('href')!.slice(1));
      if (!to || Math.abs(to.getBoundingClientRect().top) < innerHeight * 3) return;
      root.style.scrollBehavior = 'auto';
      setTimeout(() => { root.style.scrollBehavior = ''; }, 100);
    };
    document.addEventListener('click', jump);

    let raf = 0;
    const measure = () => {
      const gaps: number[] = [];
      let last = 0;
      const step = (t: number) => {
        if (last) gaps.push(t - last);
        last = t;
        if (gaps.length < 40) { raf = requestAnimationFrame(step); return; }
        gaps.sort((x, y) => x - y);
        if (gaps[20] > 24) root.classList.add('lite');
      };
      raf = requestAnimationFrame(step);
    };
    if (!root.classList.contains('lite')) window.addEventListener('scroll', measure, { once: true, passive: true });
    return () => { document.removeEventListener('click', jump); window.removeEventListener('scroll', measure); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
