# Dough Beirut website (design concept)

Next.js, TypeScript and Tailwind. It builds to static files, with no database and no accounts.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in /out
npm run check    # compares prices, phones and hours with dough-beirut-brief.md
```

## Change something

| What | Where |
|---|---|
| A menu price, dish or description | `src/data/menu.ts`, one line per dish |
| A catering price | `src/data/preorder.ts`, order is dozen, half dozen, whole |
| Bread and croissant preorder prices | Nothing extra. They follow `menu.ts` |
| Phones, hours, addresses | `src/data/branches.ts` |
| Turn off the December section | `showSeasonal = false` in `src/data/seasonal.ts` |
| The four fatayer colors | `src/data/fatayer.ts` |

`npm run check` compares the site with the brief, so when a price really changes, update the brief too.
Whole quiche prices appear on both the menu and the catering list. Change both.

## Before it goes live

Search the project for `TODO confirm`. Each one is a question for the bakery.
Then remove the concept line in `src/components/Branches.tsx` and the `robots` line in `src/app/layout.tsx`.

## Logo

`public/brand/dough-beirut-logo.png` is a capture from the bakery's menu PDF, unchanged. It is built into the page, so it never needs its own download.
To replace it, put the new PNG there and run `python3 scripts/art/logo.py public/brand/dough-beirut-logo.png`.

## Illustrations

The breads are original drawings made by `scripts/art/draw.py`. To redraw one: `python3 scripts/art/draw.py loaf`, then raise `ART_VERSION` in `src/lib/art.ts`, because browsers keep pictures for a year.

## Licenses

Two typefaces only: Fraunces for headings, Figtree for text and prices. Both are under the SIL Open Font License.
`fraunces-soft.woff2` is made by `scripts/make-font.py`: Fraunces at one light weight and its softest corners.
