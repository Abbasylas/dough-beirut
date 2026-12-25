'use client';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { branches, type Branch, type BranchId } from '@/data/branches';
import { preorderTabs } from '@/data/preorder';

/*
 * One small store outside React. Each part of the page listens only to what it shows, so adding to
 * the tray or a tick of the clock never redraws the menu. Sections of the page wake up one by one,
 * and useSyncExternalStore lets each start from the same values as the static HTML, then catch up.
 */
export type Line = { key: string; itemId: string; name: string; art: string; size: string; price: number; pieces: number; qty: number };
type Tray = { qty: Record<string, number>; lines: Line[]; total: number };
type State = { branch: Branch; now: Date | null; tray: Tray; tab: string };

const start: State = { branch: branches[0], now: null, tray: { qty: {}, lines: [], total: 0 }, tab: preorderTabs[0].id };
let state = start;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach(l => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state), () => pick(start));

const KEY = 'dough-branch';
export const lineKey = (item: string, size: string) => `${item}|${size}`;
const suffix = (tab: string, id: string) => ({ quiche: 'quiche', croissants: id === 'pain-au-chocolat' ? '' : 'croissant', fatayer: 'fatayer', bites: 'two bites' })[tab] ?? '';

function fill(qty: Record<string, number>): Tray {
  const lines: Line[] = [];
  for (const t of preorderTabs) for (const i of t.items) for (const s of i.sizes) {
    const key = lineKey(i.id, s.label);
    if (qty[key]) lines.push({ key, itemId: i.id, name: `${i.name} ${suffix(t.id, i.id)}`.trim(), art: i.art, size: s.label, price: s.price, pieces: s.pieces, qty: qty[key] });
  }
  return { qty, lines, total: lines.reduce((sum, l) => sum + l.price * l.qty, 0) };
}

export function setBranch(id: BranchId) {
  set({ branch: branches.find(b => b.id === id)! });
  try { localStorage.setItem(KEY, id); } catch { /* storage can be blocked; the choice just isn't remembered */ }
}
export const setTab = (tab: string) => set({ tab });
export function add(key: string, by: number) {
  const { qty } = state.tray;
  set({ tray: fill({ ...qty, [key]: Math.max(0, Math.min(99, (qty[key] ?? 0) + by)) }) });
}

export const useBranch = () => useStore(s => s.branch);
/** null until the page is running in the browser, so the static page never shows a wrong open/closed state */
export const useNow = () => useStore(s => s.now);
export const useTray = () => useStore(s => s.tray);
export const useTab = () => useStore(s => s.tab);

/** Loads the remembered branch and keeps the clock ticking. */
export function StoreProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    let branch = state.branch;
    try { branch = branches.find(b => b.id === localStorage.getItem(KEY)) ?? branch; } catch { /* see above */ }
    set({ branch, now: new Date() });
    const t = setInterval(() => set({ now: new Date() }), 30_000);
    return () => clearInterval(t);
  }, []);
  return children;
}
