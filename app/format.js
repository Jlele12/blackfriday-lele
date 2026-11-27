// Formatting helpers for prices, percentages and timestamps.

export const pct = (d) => Math.round((1 - d.price / d.was) * 100);
export const save = (d) => d.was - d.price;

export function money(n) {
  return '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2));
}

export function ago(checked) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(checked)) / 60000));
  if (mins < 60) return mins + ' min ago';
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return hrs + ' hr ago';
  return Math.round(hrs / 24) + ' d ago';
}

export const utc = (checked) => checked.replace('T', ' ').replace(':00Z', ' UTC');

export const VERDICT = {
  'new-low': { label: 'Record low', cls: 'v-low', weight: 3 },
  'strong': { label: 'Strong deal', cls: 'v-strong', weight: 2 },
  'fair': { label: 'Fair sale', cls: 'v-fair', weight: 1 },
  'meh': { label: 'Routine sale', cls: 'v-meh', weight: 0 },
};

// A quick shopper score: discount depth plus whether the source called it a record low,
// on 0-100. Used for the "best first" sort and the card's score badge.
export function score(d) {
  const depth = Math.min(100, pct(d));
  const s = depth * 0.7 + VERDICT[d.verdict].weight * 7 + Math.min(10, save(d) / 20);
  return Math.round(Math.min(99, s));
}
