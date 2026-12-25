'use client';
import { useEffect } from 'react';
import { preorderTabs } from '@/data/preorder';
import { art } from '@/lib/art';

/**
 * Once the first screen is done, quietly fetch the pictures further down, so scrolling never catches one loading.
 * Skipped when the visitor has asked their phone to save data.
 */
export function Warm() {
  useEffect(() => {
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const start = () => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach(i => { i.fetchPriority = 'low'; i.loading = 'eager'; });
    const timer = { id: 0 };
    const soon = () => { timer.id = window.setTimeout(start, 300); };
    if (document.readyState === 'complete') soon(); else window.addEventListener('load', soon, { once: true });

    // the other preorder tabs, only for people who get near them
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      preorderTabs.slice(1).forEach(t => t.items.forEach(i => { new Image().src = art(i.art); }));
    }, { rootMargin: '800px' });
    const target = document.getElementById('preorder');
    if (target) io.observe(target);
    return () => { clearTimeout(timer.id); window.removeEventListener('load', soon); io.disconnect(); };
  }, []);
  return null;
}
