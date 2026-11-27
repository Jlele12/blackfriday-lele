// Filtering, sorting and facet computation: everything the list page needs before it renders.

import { pct, save, score, VERDICT } from './format.js';

export function facets(deals) {
  const cat = new Map(), store = new Map();
  for (const d of deals) {
    cat.set(d.category, (cat.get(d.category) ?? 0) + 1);
    store.set(d.store, (store.get(d.store) ?? 0) + 1);
  }
  return {
    categories: [...cat.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    stores: [...store.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
  };
}

// state: { q, category, store, minDiscount, verdict, sort }
export function apply(deals, state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !(d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (pct(d) < state.minDiscount) return false;
    if (state.verdict !== 'all' && d.verdict !== state.verdict) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pct(b) - pct(a),
    score: (a, b) => score(b) - score(a),
    savings: (a, b) => save(b) - save(a),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  }[state.sort] ?? byDiscountDefault;
  function byDiscountDefault(a, b) { return pct(b) - pct(a); }
  return out.sort((a, b) => by(a, b) || a.title.localeCompare(b.title));
}

export const SORTS = [
  ['score', 'Best deal first'],
  ['discount', 'Biggest discount'],
  ['savings', 'Most dollars saved'],
  ['price-asc', 'Cheapest first'],
  ['price-desc', 'Priciest first'],
];

export const DISCOUNT_STEPS = [0, 25, 40, 50, 60];

export function stats(deals, shown) {
  const avg = (f) => Math.round(shown.reduce((t, d) => t + f(d), 0) / (shown.length || 1));
  const lows = shown.filter((d) => d.verdict === 'new-low').length;
  const best = shown.length ? shown.reduce((m, d) => (score(d) > score(m) ? d : m)) : null;
  return { count: shown.length, total: deals.length, avgPct: avg(pct), avgSave: avg(save), lows, best };
}
