'use client';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { branches, type Branch, type BranchId } from '@/data/branches';
import { preorderTabs } from '@/data/preorder';

export type Line = { key: string; itemId: string; name: string; art: string; size: string; price: number; pieces: number; qty: number };

type Store = {
  branch: Branch;
  setBranch: (id: BranchId) => void;
  /** null until the page is running in the browser, so the static page never shows a wrong open/closed state */
  now: Date | null;
  qty: Record<string, number>;
  add: (key: string, by: number) => void;
  lines: Line[];
  total: number;
  tab: string;
  setTab: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = 'dough-branch';
export const lineKey = (item: string, size: string) => `${item}|${size}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [branchId, setId] = useState<BranchId>('hamra');
  const [now, setNow] = useState<Date | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [tab, setTab] = useState(preorderTabs[0].id);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (branches.some(b => b.id === saved)) setId(saved as BranchId);
    } catch { /* storage can be blocked; the choice just isn't remembered */ }
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const value = useMemo<Store>(() => {
    const lines: Line[] = [];
    for (const t of preorderTabs) for (const i of t.items) for (const s of i.sizes) {
      const key = lineKey(i.id, s.label);
      if (qty[key]) lines.push({ key, itemId: i.id, name: ['quiche', 'croissants', 'fatayer', 'bites'].includes(t.id) ? `${i.name} ${{ quiche: 'quiche', croissants: i.id === 'pain-au-chocolat' ? '' : 'croissant', fatayer: 'fatayer', bites: 'two bites' }[t.id]}`.trim() : i.name, art: i.art, size: s.label, price: s.price, pieces: s.pieces, qty: qty[key] });
    }
    return {
      branch: branches.find(b => b.id === branchId)!,
      setBranch: id => { setId(id); try { localStorage.setItem(KEY, id); } catch { /* see above */ } },
      now, qty, lines, tab, setTab,
      add: (key, by) => setQty(q => ({ ...q, [key]: Math.max(0, Math.min(99, (q[key] ?? 0) + by)) })),
      total: lines.reduce((sum, l) => sum + l.price * l.qty, 0),
    };
  }, [branchId, now, qty, tab]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore needs StoreProvider');
  return s;
}
