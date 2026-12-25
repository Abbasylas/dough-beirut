/**
 * The whole menu. Prices are US dollars, taxes included.
 * To change a price, edit the number on that line. Nothing else needs to change.
 */
export type SizePrice = { label: string; price: number };

export type MenuItem = {
  name: string;
  desc?: string;
  /** One number, or a list when the item comes in sizes. null = price not confirmed, the page says to ask. */
  price: number | SizePrice[] | null;
  /** Lets the preorder form reuse this price. */
  id?: string;
};

export type MenuGroup = { title?: string; items: MenuItem[] };

export type MenuCategory = {
  id: string;
  title: string;
  /** Short name on the category chips. */
  chip: string;
  note?: string;
  /** Illustration in /public/art, without the extension. */
  art: string;
  /** Background of the little arched window behind the illustration. */
  tone: 'olive' | 'amber' | 'sage' | 'night';
  groups: MenuGroup[];
  /** Shows a "Preorder" link and opens this tab of the preorder form. */
  preorderTab?: string;
};

const half = (h: number, w: number): SizePrice[] => [{ label: 'Half', price: h }, { label: 'Whole', price: w }];
const slice = (s: number, w: number): SizePrice[] => [{ label: 'Slice', price: s }, { label: 'Whole', price: w }];

export const menu: MenuCategory[] = [
  {
    id: 'breads', title: 'Bread basket', chip: 'Breads', art: 'loaf', tone: 'olive', preorderTab: 'breads',
    groups: [
      { title: 'Sourdough loaf', items: [
        { id: 'loaf-classic', name: 'Classic', price: 7 },
        { id: 'loaf-multicereal', name: 'Multicereal', price: 8 },
        { id: 'loaf-olives', name: 'Olives', price: 8 },
      ] },
      { title: 'Sourdough baguette', items: [
        { id: 'baguette-classic', name: 'Classic', price: 2.5 },
        { id: 'baguette-multicereal', name: 'Multicereal', price: 3 },
      ] },
      { title: 'Focaccia', items: [
        { id: 'focaccia', name: 'Olive and cherry tomato', price: 3 },
      ] },
    ],
  },
  {
    id: 'croissants', title: 'Croissant creations', chip: 'Croissants', art: 'croissant', tone: 'night', preorderTab: 'croissants',
    groups: [{ items: [
      { id: 'croissant-plain', name: 'Plain', price: 3 },
      { id: 'croissant-almond', name: 'Almond', price: 3.75 },
      { id: 'croissant-thyme', name: 'Thyme', price: 3.75 },
      { id: 'pain-au-chocolat', name: 'Pain au chocolat', price: 3.75 },
      { id: 'croissant-cheese', name: 'Cheese', price: 3.75 },
    ] }],
  },
  {
    id: 'two-bites', title: 'Two bites', chip: 'Two bites', note: 'Small sourdough rounds', art: 'bite-pepperoni', tone: 'sage', preorderTab: 'bites',
    groups: [{ items: [
      { name: 'Thyme', desc: 'Wild thyme (south Lebanon), special spice blend', price: 1.5 },
      { name: 'Cheese', desc: 'Cheese mix, homemade olive sauce', price: 2 },
      { name: 'Turkey Bacon & Cheese', desc: 'Turkey bacon, cheese mix', price: 2.5 },
      { name: 'Kishek', desc: 'Kishek, white sesame, olive oil', price: 1.5 },
      { name: 'Lahm Bil Ajeen', desc: 'Beef lahm bil ajeen, homemade sauce', price: 2 },
      { name: 'Goat Cheese', desc: 'Goat cheese, mozzarella, baby rocca, walnut, honey', price: 2.75 },
      { name: 'Pizza Margherita', desc: 'Mozzarella, dried oregano, pizza sauce', price: 2.5 },
      { name: 'Pizza Pepperoni', desc: 'Pepperoni, mozzarella, pizza sauce', price: 2.75 },
      { name: 'Mushrooms', desc: 'Marinated fresh mushroom, cheese, creamy sauce', price: 2.75 },
    ] }],
  },
  {
    id: 'fatayer-menu', title: 'Artisan fatayer', chip: 'Fatayer', note: 'Naturally colored dough', art: 'fatayer-musakhan', tone: 'olive', preorderTab: 'fatayer',
    groups: [{ items: [
      { id: 'fatayer-shrimp', name: 'Shrimp', desc: 'Shrimp, red bell pepper, garlic, coriander, homemade spice mix, navy dough', price: 2.25 },
      { id: 'fatayer-musakhan', name: 'Musakhan Chicken', desc: 'Marinated chicken, onion, sumac, saffron yellow dough', price: 2.25 },
      { id: 'fatayer-sambousik', name: 'Sambousik', desc: 'Minced meat, onion, pine nuts, goat labneh', price: 2.25 },
      { id: 'fatayer-bakleh', name: 'Bakleh Cheese', desc: 'Purslane, onion, sumac, lemon juice, Bulgarian cheese, green dough', price: 2 },
    ] }],
  },
  {
    id: 'manakish', title: 'Heritage manakish', chip: 'Manakish', note: 'On sourdough', art: 'manakish', tone: 'amber',
    groups: [{ items: [
      { name: 'Thyme', desc: 'Wild thyme (south Lebanon), special spice blend', price: 2.75 },
      { name: 'Cheese', desc: 'Cheese mix, homemade olive sauce', price: 5 },
      { name: 'Thyme & Labneh', desc: 'Wild thyme (south Lebanon), labneh, cherry tomato, fresh mint', price: 5 },
      { name: 'Manouche Mix', desc: 'Wild thyme (south Lebanon), cheese mix', price: 4.5 },
      { name: 'Turkey Bacon & Cheese', desc: 'Turkey bacon, cheese mix', price: 9.5 },
      { name: 'Goat Cheese', desc: 'Goat cheese, mozzarella, baby rocca, walnut, honey', price: 9 },
      { name: 'Lahm Bil Ajeen', desc: 'Minced beef, homemade sauce', price: 6 },
      { name: 'Kishek', desc: 'Kishek, spring onion, baby rocca, white sesame, olive oil', price: 4.75 },
      { name: 'Eggs Awarma', desc: 'Eggs, homemade beef awarma, dill, pistachio', price: 8.5 },
    ] }],
  },
  {
    id: 'salads', title: 'Daily harvest', chip: 'Salads', note: 'Salads, half or whole', art: 'salad', tone: 'olive',
    groups: [{ items: [
      { name: 'Chicken Caesar', desc: 'Sucrine lettuce, marinated grilled chicken, parmesan, beef bacon, crouton, traditional Caesar dressing', price: half(10.5, 15.5) },
      { name: 'Halloumi Skewers', desc: 'Grilled halloumi, kale, sucrine, cherry tomato, mint leaves, blueberry, quinoa, raw nuts, raspberry vinegar dressing', price: half(13, 17) },
      { name: 'Goat Cheese', desc: 'Goat cheese, mixed greens, green apple, sunflower seeds, dried orange, white balsamic dressing', price: half(11.5, 14.5) },
      { name: 'Sea Food', desc: 'Marinated shrimps, crab stick, edamame, romaine, mesclun, lollo rosso, lollo verde, red cabbage, red bell pepper, walnut, Asian dressing', price: half(11.5, 16.5) },
    ] }],
  },
  {
    id: 'quiche', title: 'The quiche selection', chip: 'Quiche', art: 'quiche-salmon', tone: 'night', preorderTab: 'quiche',
    // TODO confirm with the bakery: the catering list also has Lorraine and Mushroom quiche. Are they sold by the slice?
    groups: [{ items: [
      { name: 'Chicken Spinach', desc: 'Marinated chicken breast, spinach, mozzarella, creamy sauce', price: slice(7, 30) },
      { name: 'Salmon', desc: 'Smoked salmon, broccoli, asparagus, celery, mozzarella, dill, capers, creamy sauce', price: slice(9, 39) },
    ] }],
  },
  {
    // TODO confirm with the bakery: the menu never uses the word "sandwiches"; the chip does, so people can find them.
    id: 'delights', title: 'Sourdough delights', chip: 'Sandwiches', art: 'slice', tone: 'olive',
    groups: [{ items: [
      { name: 'Labneh', desc: 'Labneh, mint, olives, cucumber, cherry tomato, basil oil', price: 8 },
      { name: 'Brie Cheese Walnut', desc: 'Brie, baby rocca, walnut, dried fig, homemade dates sauce', price: 12 },
      { name: 'Beef Shawarma', desc: 'Marinated beef tenderloin, biwaz, tomato, pickles, tarator', price: 13 },
      { name: 'Philly Dough', desc: 'Marinated beef tenderloin, green bell pepper, mushroom, cheese, philly signature sauce', price: 14 },
      { name: 'Sujuk', desc: 'Homemade sujuk, cheese, lettuce, tomato, pickles', price: 9.5 },
      { name: 'Chicken Caesar', desc: 'Marinated grilled chicken, sucrine lettuce, parmesan, beef bacon, traditional Caesar dressing', price: 11 },
      { name: 'Chicken Avocado', desc: 'Marinated chicken breast, avocado, cumin yellow cheese, baby rocca, white balsamic dressing', price: 13 },
      { name: 'Beef Frankfurter', desc: 'Beef frankfurter, cheese mixture, dill pickles, mustard and ketchup', price: 10 },
      { name: 'Roast Beef', desc: 'Slow roasted beef, tomato, greens, cornichon, signature sauce', price: 12 },
      { name: 'Halloum', desc: 'Halloumi, basil pesto, cucumber, tomato, baby rocca, focaccia', price: 10 },
      { name: 'Salmon', desc: 'Smoked salmon, baby rocca, avocado, dill, capers, cream cheese, focaccia', price: 14 },
    ] }],
  },
  {
    id: 'pizza', title: 'Pizza pleasures', chip: 'Pizza', note: 'On sourdough', art: 'bite-pizza', tone: 'amber',
    groups: [{ items: [
      { name: 'Margherita', desc: 'Mozzarella, dried oregano, pizza sauce', price: 14 },
      { name: 'Chicken', desc: 'Marinated chicken breast, mozzarella, red onion, red bell pepper, chili flakes, chili oil, pizza sauce', price: 16 },
      { name: 'Pepperoni', desc: 'Pepperoni, mozzarella, dried oregano, pizza sauce', price: 16 },
      { name: 'Lebanese', desc: 'Ham, mozzarella, green bell pepper, onion, mushroom, baby corn, olives, pizza sauce', price: 16 },
      { name: 'Vegetarian', desc: 'Fresh grilled vegetables, mozzarella, pizza sauce', price: 16 },
      { name: 'Bresaola', desc: 'Bresaola, mozzarella, baby rocca, fresh mushroom, parmesan, balsamic glaze, pizza sauce', price: 19 },
      { name: 'Sea Food', desc: 'Marinated shrimps, smoked salmon, fresh asparagus, sun-dried tomato, dill, coriander pesto, garlic oil, mushroom creamy sauce', price: 21 },
      { name: 'Mushrooms', desc: 'Marinated fresh mushroom, cheese, creamy sauce', price: 14 },
    ] }],
  },
  {
    id: 'pots', title: 'Savoury pots', chip: 'Pots', note: 'Served with green salad and sourdough bread', art: 'pot', tone: 'sage',
    groups: [{ items: [
      { name: 'Eggplant Parmigiana', desc: 'Layers of eggplant, melted cheese and tomato sauce', price: 12 },
      { name: 'Wild Mushroom', desc: 'Sautéed wild and portobello mushrooms with spinach, mozzarella and truffle oil', price: 13 },
      { name: 'Baked Halloumi', desc: 'Grilled halloumi with cherry tomato, basil, olives, white sesame and olive oil', price: 11 },
      { name: 'Labneh', desc: 'Labneh with dried thyme, cherry tomato, basil and olive oil', price: 9 },
    ] }],
  },
  {
    id: 'sweets', title: 'Sweet moments', chip: 'Sweets', art: 'bite-chocolate', tone: 'amber', preorderTab: 'cakes',
    groups: [{ items: [
      // TODO confirm with the bakery: the menu prints two prices, 4 and 12, with no labels. Set the price once you know what they mean.
      { name: 'Homemade Chocolate (two bites)', desc: 'Homemade chocolate spread topped with pistachio', price: null },
      { name: 'Chocolate Mousse', desc: 'Dark chocolate, milk chocolate, brownies', price: 7 },
      { name: 'Greek Yogurt', desc: 'Creamy Greek yogurt with chia seeds, honey, granola, seasonal fruits', price: 7 },
      { name: 'Tiramisu', desc: 'Coffee infused ladyfingers, mascarpone, cocoa dust', price: 7 },
      { name: 'Seasonal Tarte', desc: 'Puff pastry, pastry cream, seasonal fruits, icing sugar', price: 8.5 },
      { name: 'Classic English Cake', price: 3 },
      { name: 'Toffee Cake', price: 3.5 },
      { name: 'Lazy Cake', price: 3.5 },
      { name: 'Chocolate Brownies', price: 4.5 },
      { name: 'Chocolate Chip Cookies', price: 2.5 },
      { name: 'Chocolate Crinkle Cookies', price: 2.5 },
      { name: 'Fruit Salad', desc: 'Seasonal fresh fruits', price: 5.5 },
    ] }],
  },
  {
    id: 'drinks', title: 'Beverages', chip: 'Drinks', art: 'cup-hotchoc', tone: 'olive',
    groups: [
      { title: 'Hot coffee', items: [
        { name: 'Espresso', price: 3.5 }, { name: 'Double espresso', price: 4.5 }, { name: 'Cappuccino', price: 5.5 },
        { name: 'Flat white', price: 5.5 }, { name: 'Americano', price: 4.5 }, { name: 'American', price: 5 },
        { name: 'Macchiato', price: 4.5 }, { name: 'Cafe latte', price: 5.5 }, { name: 'Cafe mocha', price: 6 },
        { name: 'Cafe matcha', price: 6 }, { name: 'Hot chocolate', price: 6 },
      ] },
      { title: 'Iced coffee', items: [
        { name: 'Americano', price: 5 }, { name: 'Mocha', price: 7 }, { name: 'Matcha', price: 7 }, { name: 'Latte', price: 6 },
        { name: 'Vanilla latte', price: 7 }, { name: 'Rose latte', price: 6 }, { name: 'Caramel macchiato latte', price: 7 },
      ] },
      { title: 'Frappé', items: [
        { name: 'Latte', price: 6 }, { name: 'Caramel', price: 6 }, { name: 'Vanilla', price: 6 }, { name: 'Hazelnut', price: 6 },
        { name: 'Mocha', price: 6 }, { name: 'White mocha', price: 6 }, { name: 'Chocolate', price: 7 }, { name: 'Double chocolate', price: 7 },
      ] },
      { title: 'Fresh juices', items: [
        { name: 'Orange', price: 5 }, { name: 'Lemonade', price: 5 }, { name: 'Pomegranate', price: 6 }, { name: 'Tropical Bliss', price: 7 },
      ] },
      { title: 'Homemade yogurt', items: [
        { name: 'Avocado', desc: 'Yogurt, avocado, garlic, lemon juice, cilantro', price: 4 },
        { name: 'Cucumber', desc: 'Cucumber, yogurt, lemon juice, olive oil, mint leaves, garlic', price: 4 },
      ] },
      { title: 'Tea, water and soft drinks', items: [
        { name: 'Selection of tea', price: 5 }, { name: 'Small water', price: 2.2 }, { name: 'Sparkling water', price: 3.5 }, { name: 'Soft drinks', price: 2.5 },
      ] },
      { title: 'Alcoholic', items: [
        { name: 'Beer 33cl', price: 6 }, { name: 'Light beer 33cl', price: 6 }, { name: 'Prosecco 20cl', price: 7 },
      ] },
    ],
  },
];

/** Extra words people may type for things the menu spells another way. */
export const searchAliases: Record<string, string> = {
  zaatar: 'thyme', zaater: 'thyme', 'زعتر': 'thyme', 'جبنة': 'cheese', 'كشك': 'kishek', 'لبنة': 'labneh', 'فطاير': 'fatayer', 'مناقيش': 'manakish',
  manoushe: 'manakish', manousheh: 'manakish', manouche: 'manakish', manaeesh: 'manakish', fatayir: 'fatayer', halloumi: 'halloum', sandwich: 'sandwiches', salad: 'salads', bread: 'breads', coffee: 'drinks', shawerma: 'shawarma', lahme: 'lahm',
};

export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

export function menuPrice(id: string): number {
  for (const c of menu) for (const g of c.groups) for (const i of g.items) if (i.id === id && typeof i.price === 'number') return i.price;
  throw new Error(`No single price for menu item "${id}"`);
}
