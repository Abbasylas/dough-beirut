import { menuPrice } from './menu';

/**
 * What can be preordered.
 * Breads and croissants reuse the menu price, so edit those in menu.ts.
 * Everything else comes from the catering list the bakery posted on 25 December 2026.
 */
export type Size = { label: string; price: number; /** pictures added to the tray */ pieces: number };
export type PreorderItem = { id: string; name: string; art: string; sizes: Size[] };
export type PreorderTab = { id: string; label: string; items: PreorderItem[] };

const each = (id: string, name: string, art: string): PreorderItem => ({ id, name, art, sizes: [{ label: 'Each', price: menuPrice(id), pieces: 1 }] });
const dozens = (id: string, name: string, art: string, dozen: number, halfDozen: number, whole?: number): PreorderItem => ({
  id, name, art,
  sizes: [
    { label: 'Half dozen', price: halfDozen, pieces: 6 },
    { label: 'Dozen', price: dozen, pieces: 12 },
    ...(whole === undefined ? [] : [{ label: 'Whole', price: whole, pieces: 1 }]),
  ],
});

// TODO confirm with the bakery: how much notice a preorder needs, and which branch takes catering.
// TODO confirm with the bakery: the catering list shows "/" for a whole brownie, so it is left out until there is a price.
export const preorderTabs: PreorderTab[] = [
  { id: 'bites', label: 'Two bites', items: [
    //                                                 dozen, half dozen
    dozens('c-zaatar', 'Zaatar', 'bite-zaatar', 16, 7),
    dozens('c-kishek', 'Kishek', 'bite-kishek', 16, 7),
    dozens('c-cheese', 'Cheese', 'bite-cheese', 22, 10),
    dozens('c-lahm', 'Lahm Bil Ajeen', 'bite-lahm', 22, 10),
    dozens('c-pizza', 'Pizza', 'bite-pizza', 28, 12),
    dozens('c-turkey', 'Turkey Bacon & Cheese', 'bite-turkey', 28, 12),
    dozens('c-goat', 'Goat Cheese', 'bite-goat', 31, 14),
    dozens('c-pepperoni', 'Pepperoni', 'bite-pepperoni', 31, 14),
    dozens('c-mushroom', 'Mushroom', 'bite-mushroom', 31, 14),
    dozens('c-chocolate', 'Homemade Chocolate', 'bite-chocolate', 34, 16),
  ] },
  { id: 'fatayer', label: 'Fatayer', items: [
    dozens('c-bakle', 'Bakle', 'fatayer-bakleh', 24, 10),
    dozens('c-musakhan', 'Musakhan', 'fatayer-musakhan', 26, 11),
    dozens('c-sambousik', 'Sambousik', 'fatayer-sambousik', 26, 11),
  ] },
  { id: 'quiche', label: 'Quiche', items: [
    //                                                       dozen, half dozen, whole
    dozens('c-quiche-salmon', 'Salmon', 'quiche-salmon', 26, 13, 39),
    dozens('c-quiche-chicken', 'Chicken', 'quiche-chicken', 22, 11, 30),
    dozens('c-quiche-lorraine', 'Lorraine', 'quiche-lorraine', 20, 10, 26),
    dozens('c-quiche-mushroom', 'Mushroom', 'quiche-mushroom', 22, 11, 26),
  ] },
  { id: 'breads', label: 'Breads', items: [
    each('loaf-classic', 'Classic loaf', 'loaf'),
    each('loaf-multicereal', 'Multicereal loaf', 'loaf-multicereal'),
    each('loaf-olives', 'Olive loaf', 'loaf-olives'),
    each('baguette-classic', 'Classic baguette', 'baguette'),
    each('baguette-multicereal', 'Multicereal baguette', 'baguette-multicereal'),
    each('focaccia', 'Focaccia, olive and cherry tomato', 'focaccia'),
  ] },
  { id: 'croissants', label: 'Croissants', items: [
    each('croissant-plain', 'Plain', 'croissant'),
    each('croissant-almond', 'Almond', 'croissant-almond'),
    each('croissant-thyme', 'Thyme', 'croissant-thyme'),
    each('pain-au-chocolat', 'Pain au chocolat', 'pain-au-chocolat'),
    each('croissant-cheese', 'Cheese', 'croissant-cheese'),
  ] },
  { id: 'cakes', label: 'Cakes', items: [
    { id: 'c-cake-english', name: 'English cake', art: 'cake-english', sizes: [{ label: 'Whole', price: 20, pieces: 1 }] },
    { id: 'c-cake-toffee', name: 'Toffee cake', art: 'cake-toffee', sizes: [{ label: 'Whole', price: 22, pieces: 1 }] },
  ] },
];
