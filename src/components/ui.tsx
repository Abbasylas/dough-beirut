'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { art } from '@/lib/art';


/** Sets data-in once the element has been seen. */
export function useSeen<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.in = ''; io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

const tones = { olive: 'bg-olive', amber: 'bg-[#f0cd8b]', sage: 'bg-[#cdd9a4]', night: 'bg-night' };

export function Arch({ name, tone, className = '' }: { name: string; tone: keyof typeof tones; className?: string }) {
  const ref = useSeen<HTMLDivElement>(0.4);
  const wide = /^(fatayer|croissant)/.test(name);
  return (
    <div ref={ref} aria-hidden className={`arch ${className}`}><div className={tones[tone]}>
      <img src={art(name)} alt="" width={420} height={wide ? 260 : 420} loading="lazy" className={`absolute left-1/2 top-[54%] h-auto ${wide ? 'w-[122%]' : 'w-[96%]'} max-w-none -translate-x-1/2 -translate-y-1/2`} />
    </div></div>
  );
}

export function Star({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 100 100" aria-hidden className={className}><path d="M50 0Q57 43 100 50 57 57 50 100 43 57 0 50 43 43 50 0Z" fill="currentColor" /></svg>;
}

export function External({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>;
}
