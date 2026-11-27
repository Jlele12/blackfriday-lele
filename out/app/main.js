// The app shell: hash routing, filter state and event wiring. The deals live in data.js,
// so the site needs no network to show them; each deal links out to its store.
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
// window.__shotReady is false while a page renders and true once it is on screen.

import { deals, meta } from './data.js';
import { apply, facets, stats } from './filters.js';
import { list, detail, esc } from './views.js';

const app = document.getElementById('app');

const DEFAULTS = { q: '', category: 'all', store: 'all', minDiscount: 0, verdict: 'all', sort: 'score' };
let state = { ...DEFAULTS };

function renderList() {
  const shown = apply(deals, state);
  app.innerHTML = list(shown, state, facets(deals), stats(deals, shown), meta);
  const on = (sel, ev, fn) => app.querySelector(sel)?.addEventListener(ev, fn);
  on('#q', 'input', (e) => { state.q = e.target.value; refresh(); });
  on('#f-cat', 'change', (e) => { state.category = e.target.value; refresh(); });
  on('#f-store', 'change', (e) => { state.store = e.target.value; refresh(); });
  on('#f-disc', 'change', (e) => { state.minDiscount = Number(e.target.value); refresh(); });
  on('#f-verdict', 'change', (e) => { state.verdict = e.target.value; refresh(); });
  on('#f-sort', 'change', (e) => { state.sort = e.target.value; refresh(); });
  on('#clear', 'click', () => { state = { ...DEFAULTS }; renderList(); });
}

// Rerender just the grid, count line and statsbar so the search input keeps focus.
function refresh() {
  const shown = apply(deals, state);
  app.innerHTML = list(shown, state, facets(deals), stats(deals, shown), meta);
  const q = app.querySelector('#q');
  if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  wireFilters();
}

// After refresh() the whole section is rebuilt, so re-wire the controls (the search box keeps
// its value from state, and refocusing it above keeps typing smooth).
function wireFilters() {
  const on = (sel, ev, fn) => app.querySelector(sel)?.addEventListener(ev, fn);
  on('#q', 'input', (e) => { state.q = e.target.value; refresh(); });
  on('#f-cat', 'change', (e) => { state.category = e.target.value; refresh(); });
  on('#f-store', 'change', (e) => { state.store = e.target.value; refresh(); });
  on('#f-disc', 'change', (e) => { state.minDiscount = Number(e.target.value); refresh(); });
  on('#f-verdict', 'change', (e) => { state.verdict = e.target.value; refresh(); });
  on('#f-sort', 'change', (e) => { state.sort = e.target.value; refresh(); });
  on('#clear', 'click', () => { state = { ...DEFAULTS }; renderList(); });
}

function renderDetail(id) {
  const found = deals.find((d) => d.id === id);
  document.title = `${found ? found.title : 'Not found'} | Deals Radar`;
  app.innerHTML = found ? detail(found) : `<article class="detail"><p class="crumb"><a href="#/">← All deals</a></p><h2>Deal not found</h2></article>`;
  window.__shotReady = true;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    renderDetail(decodeURIComponent(match[1]));
    return;
  }
  document.title = 'Deals Radar — real Black Friday prices, checked today';
  const params = new URLSearchParams(location.hash.split('?')[1] ?? '');
  for (const [k, v] of params) if (k in DEFAULTS) state[k] = k === 'minDiscount' ? Number(v) : v;
  renderList();
  window.__shotReady = true;
}

addEventListener('hashchange', render);
render();
