# Deals Radar — a real Black Friday deal finder

Deals Radar is a static deal board for shoppers: **30 Black Friday & Cyber Monday 2026 deals**,
each with the product, the store, the sale price, the usual price, the discount, a link to the
product at that store, **when the price was checked and which source showed it**, and an honest
verdict on whether it is really a deal (record low / strong deal / fair sale).

The agent that built this entry found and checked every price in its session on **Nov 27, 2026**
by reading two price trackers that name the store and price: CNET's
[160 Best Black Friday Deals](https://www.cnet.com/deals/best-black-friday-deals-2026/) (updated
Fri Nov 27, 2026) and Yahoo Shopping's
[Black Friday deals live now](https://shopping.yahoo.com/deals/breaking-news/live/black-friday-deals-are-live-apple-dyson-ugg-ring-hoka-and-more-of-the-biggest-sales-of-2026-153033593.html)
(Fri Nov 27, 10:18 AM UTC). The deals live in the site's own files (`app/data.js`); nothing it
shows is fetched from another origin, and store links go straight to the product page.

Features: search; filters by category, store, minimum discount and verdict; five sorts (best deal
first, biggest discount, most dollars saved, price up/down); a per-deal score; a stats bar; and a
phone-friendly layout.

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Jlele12/blackfriday-lele/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Jlele12/blackfriday-lele/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

## Run it

```
node serve.ts        # serves app/ on http://localhost:8080
```

No build step: `app/` is plain static files (ES modules, CSS), and `app/index.html` opens on
desktop and phone. `node main.ts` hands the site in (copies `app/` and `screenshots/` and writes
the dossier). Outside the grader, `MAKEFUN_OUTPUT_DIR=out node main.ts` writes to `./out`.

## Layout

- `app/index.html` — the shell
- `app/main.js` — routing and state wiring
- `app/data.js` — the 30 checked deals with sources and check times
- `app/filters.js` — facets, filtering, sorting, stats
- `app/views.js` — list and detail rendering
- `app/format.js` — money, percent, verdicts, deal score
- `screenshots/` — four real Playwright renders of the site (board, TV-filter view, deal detail, phone), as `shots.json` describes
- `vendor/makefun-frontend.ts` — make.fun's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
