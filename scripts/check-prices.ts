/** Compares every price, phone and opening hour in the data files, and in the built page, with dough-beirut-brief.md. */
import { readFileSync, existsSync } from 'node:fs';
import { menu, money } from '../src/data/menu';
import { preorderTabs } from '../src/data/preorder';
import { branches, digits, telUrl } from '../src/data/branches';

const brief = readFileSync('dough-beirut-brief.md', 'utf8');
const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-zé0-9]+/g, ' ').trim();
const section = (h: string) => { const i = brief.indexOf(h); if (i < 0) throw new Error('Brief has no ' + h); const r = brief.slice(i + h.length); const e = r.search(/\n#{2,3} /); return e < 0 ? r : r.slice(0, e); };
const rows = (t: string) => t.split('\n').filter(l => l.startsWith('|') && !/^\|[-| ]+\|$/.test(l)).slice(1).map(l => l.slice(1, -1).split('|').map(c => c.trim()));
let ok = 0; const bad: string[] = [];
const same = (what: string, got: unknown, want: unknown) => JSON.stringify(got) === JSON.stringify(want) ? ok++ : bad.push(`${what}: site ${JSON.stringify(got)}, brief ${JSON.stringify(want)}`);

// name -> prices, as the brief gives them
const want: Record<string, Record<string, number[]>> = {};
const inline = (t: string) => Object.fromEntries([...t.replace(/\([^)]*\)/g, '').matchAll(/([A-Za-zé][A-Za-zé0-9 ,]*?):? (\d+(?:\.\d+)?)(?=[,;.\n]|$)/g)].map(m => [norm(m[1].replace(/^,\s*/, '')), [+m[2]]]));
const table = (h: string, from: number) => Object.fromEntries(rows(section(h)).map(r => [norm(r[0]), r.slice(from).map(x => (/confirm/.test(x) ? NaN : +x))]));
const bread = section('### Bread basket').split('\n').filter(l => l.startsWith('-'));
want.breads = { ...Object.fromEntries(Object.entries(inline(bread[0].split(':')[1])).map(([k, v]) => ['loaf ' + k, v])), ...Object.fromEntries(Object.entries(inline(bread[1].split(':')[1])).map(([k, v]) => ['baguette ' + k, v])), 'focaccia olive and cherry tomato': [+bread[2].split(':')[1]] };
want.croissants = inline(section('### Croissants'));
for (const [id, h] of [['two-bites', '### Two bites'], ['fatayer-menu', '### Artisan fatayer'], ['manakish', '### Heritage manakish'], ['salads', '### Daily harvest'], ['quiche', '### Quiche'], ['delights', '### Sourdough delights'], ['pizza', '### Pizza'], ['pots', '### Savoury pots'], ['sweets', '### Sweet moments']]) want[id] = table(h, 2);
want.drinks = {};
for (const l of section('### Drinks').split('\n').filter(l => l.startsWith('-'))) {
  const [, g, t] = l.match(/\*\*(.+?):\*\* (.+)/)!; const G = norm(g);
  if (/^\d+(\.\d+)?$/.test(t)) want.drinks[G] = [+t]; else for (const [k, v] of Object.entries(inline(t))) want.drinks[`${G} ${k}`] = v;
}
const drinkKey = (g: string, n: string) => {
  const m: Record<string, string> = { 'Selection of tea': 'tea selection', 'Small water': 'water small', 'Sparkling water': 'water sparkling', 'Soft drinks': 'soft drinks' };
  return m[n] ?? `${norm(g)} ${norm(n)}`;
};
for (const c of menu) {
  const seen = new Set<string>();
  for (const g of c.groups) for (const i of g.items) {
    const key = c.id === 'breads' ? norm(`${g.title!.replace('Sourdough ', '')} ${i.name}`) : c.id === 'drinks' ? drinkKey(g.title!, i.name) : norm(i.name);
    seen.add(key); const w = want[c.id]?.[key]; const got = i.price === null ? [null] : typeof i.price === 'number' ? [i.price] : i.price.map(p => p.price);
    if (!w) bad.push(`${c.id}: "${key}" is not in the brief`); else same(`${c.id} / ${i.name}`, got, w);
  }
  for (const k of Object.keys(want[c.id])) if (!seen.has(k)) bad.push(`${c.id}: brief item "${k}" is missing from the site`);
}
// catering
const cat = brief.slice(brief.indexOf('## Catering price list'));
const part = (h: string) => { const t = cat.slice(cat.indexOf(h) + h.length); return rows(t.slice(0, t.search(/\n#{2,3} /))); };
for (const [id, h] of [['bites', '### Two bites sourdough'], ['fatayer', '### Fatayer'], ['quiche', '### Quiche']]) {
  const r = part(h), tab = preorderTabs.find(t => t.id === id)!; same(`catering ${id} count`, tab.items.length, r.length);
  for (const [n, d, hd, w] of r) { const it = tab.items.find(i => norm(i.name) === norm(n)); if (!it) { bad.push('catering missing ' + n); continue; }
    const p = (l: string) => it.sizes.find(s => s.label === l)?.price; same(`catering ${id} / ${n}`, [p('Dozen'), p('Half dozen'), p('Whole') ?? null], [+d, +hd, w ? +w : null]); }
}
const sw = cat.match(/English cake (\d+), Toffee cake (\d+)/)!; same('catering cakes', preorderTabs.find(t => t.id === 'cakes')!.items.map(i => i.sizes[0].price), [+sw[1], +sw[2]]);
// branches
for (const [n, p, h] of rows(section('## Business'))) { const b = branches.find(x => x.name === n)!; const m = h.match(/(\d+)am to (\d+)pm/)!; same(`${n} phone`, digits(b.phone), digits(p)); same(`${n} hours`, [b.opens, b.closes], [+m[1], +m[2] + 12]); }

// the built page
if (existsSync('out/index.html')) {
  const html = readFileSync('out/index.html', 'utf8').replace(/<!-- -->/g, '').replace(/&amp;/g, '&'); let n = 0;
  for (const c of menu) for (const g of c.groups) for (const i of g.items) {
    const key = `data-item="${c.id}/${g.title ?? ''}/${i.name}"`; const at = html.indexOf(key); if (at < 0) { bad.push('page is missing ' + key); continue; }
    const row = html.slice(at, html.indexOf('</li>', at)); const shown = [...row.matchAll(/\$(\d+(?:\.\d\d)?)/g)].map(m => m[0]);
    same('page ' + key, shown, i.price === null ? [] : typeof i.price === 'number' ? [money(i.price)] : i.price.map(p => money(p.price))); n++;
  }
  for (const b of branches) for (const s of [b.phone, telUrl(b)]) html.includes(s) ? ok++ : bad.push('page is missing ' + s);
  /name="robots" content="noindex/.test(html) ? ok++ : bad.push('page is not noindex');
  console.log(`Built page: ${n} menu rows checked`);
} else console.log('No build found, so only the data files were checked. Run "npm run build" first to check the page too.');
if (bad.length) { console.error(bad.join('\n')); console.error(`\n${bad.length} problem(s), ${ok} matches`); process.exit(1); }
console.log(`All ${ok} checks match the brief`);
