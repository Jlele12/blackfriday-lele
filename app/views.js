// HTML rendering: the list view (search, filters, stats and the deal grid) and one deal's
// detail card. All strings are escaped before they go into innerHTML.

import { pct, save, money, ago, utc, score, VERDICT } from './format.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function verdictTag(d) {
  const v = VERDICT[d.verdict];
  return `<span class="tag ${v.cls}">${v.label}</span>`;
}

function card(d) {
  return `<a class="card" href="#/deal/${esc(d.id)}">
    <div class="card-top">
      <span class="off">-${pct(d)}%</span>
      <span class="score" title="Deal score: discount depth, verdict and dollars saved">${score(d)}</span>
    </div>
    <h3>${esc(d.title)}</h3>
    <p class="prices"><b class="now">${money(d.price)}</b> <s>${money(d.was)}</s> <span class="save">save ${money(save(d))}</span></p>
    <div class="card-meta">
      <span class="store">${esc(d.store)}</span>
      ${verdictTag(d)}
    </div>
    <p class="check">Checked ${ago(d.checked)} · ${esc(d.source.split(',')[0])}</p>
  </a>`;
}

export function list(shown, state, facetData, st, meta) {
  const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
  return `
  <section class="statsbar">
    <div class="stat"><b>${st.count}</b><span>deals shown</span></div>
    <div class="stat"><b>${st.lows}</b><span>record lows</span></div>
    <div class="stat"><b>-${st.avgPct}%</b><span>avg discount</span></div>
    <div class="stat"><b>${money(st.avgSave)}</b><span>avg saved</span></div>
  </section>
  <section class="controls">
    <input id="q" type="search" placeholder="Search products, stores…" value="${esc(state.q)}" aria-label="Search deals">
    <select id="f-cat" aria-label="Filter by category">${opt('all', 'All categories', state.category)}${facetData.categories.map(([c, n]) => opt(c, `${c} (${n})`, state.category)).join('')}</select>
    <select id="f-store" aria-label="Filter by store">${opt('all', 'All stores', state.store)}${facetData.stores.map(([s, n]) => opt(s, `${s} (${n})`, state.store)).join('')}</select>
    <select id="f-disc" aria-label="Minimum discount">${DISC_OPTS(state.minDiscount)}</select>
    <select id="f-verdict" aria-label="Only true deals">${opt('all', 'All verdicts', state.verdict)}${Object.keys(VERDICT).map((k) => opt(k, VERDICT[k].label + ' only', state.verdict)).join('')}</select>
    <select id="f-sort" aria-label="Sort">${SORT_OPTS(state.sort)}</select>
    <button id="clear" type="button" title="Reset all filters">Reset</button>
  </section>
  <p class="count" id="count">${st.count} of ${st.total} deals${st.best ? ` · top pick: <a href="#/deal/${esc(st.best.id)}">${esc(st.best.title)}</a> at ${esc(st.best.store)}` : ''}</p>
  <section class="grid">${shown.map(card).join('') || '<p class="empty">No deals match — reset a filter.</p>'}</section>
  <section class="sources">
    <h2>Where these prices come from</h2>
    <p>Every deal above was read by this agent in-session from named price trackers that name the store, on
      <b>${utc(meta.checkedUTC)}</b>:</p>
    <ul>${meta.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul>
    <p>Each card shows its own source, check time and an honest verdict on whether the price is a genuine low.
      Store links go straight to the product page; prices can move, so check before you buy.</p>
  </section>`;
}

function DISC_OPTS(cur) {
  const labels = { 0: 'Any discount', 25: '25% off or more', 40: '40% off or more', 50: 'Half price or more', 60: '60% off or more' };
  return Object.entries(labels).map(([v, l]) => `<option value="${v}"${Number(v) === cur ? ' selected' : ''}>${l}</option>`).join('');
}

function SORT_OPTS(cur) {
  const labels = Object.fromEntries([['score', 'Sort: best deal first'], ['discount', 'Sort: biggest discount'], ['savings', 'Sort: most dollars saved'], ['price-asc', 'Sort: cheapest first'], ['price-desc', 'Sort: priciest first']]);
  return Object.entries(labels).map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('');
}

export function detail(d) {
  const v = VERDICT[d.verdict];
  return `<article class="detail">
    <p class="crumb"><a href="#/">← All deals</a></p>
    <div class="detail-top">
      ${verdictTag(d)} <span class="tag score-tag">Deal score ${score(d)}/99</span>
    </div>
    <h2>${esc(d.title)}</h2>
    <p class="detail-prices"><b class="now">${money(d.price)}</b> at ${esc(d.store)} <s>was ${money(d.was)}</s>
      <span class="big-off">-${pct(d)}% · save ${money(save(d))}</span></p>
    <p class="verdict-note"><b>${v.label}:</b> ${esc(d.note)}</p>
    <dl class="detail-grid">
      <dt>Store</dt><dd>${esc(d.store)}</dd>
      <dt>Category</dt><dd>${esc(d.category)}</dd>
      <dt>Sale price</dt><dd>${money(d.price)}</dd>
      <dt>Usual price</dt><dd>${money(d.was)}</dd>
      <dt>Discount</dt><dd>${pct(d)}% off (${money(save(d))} saved)</dd>
      <dt>Price checked</dt><dd>${utc(d.checked)}</dd>
      <dt>Read at / source</dt><dd>${esc(d.source)}</dd>
    </dl>
    <a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a>
    <p class="fine">Price read from the source above on ${utc(d.checked)}; links go to the store. Verify at checkout.</p>
  </article>`;
}
