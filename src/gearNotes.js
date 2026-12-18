import { unitList } from './gearLedger.js';

// Gear notes live in trip.gnotes as { id, g: item id, by, text }, one per unit: `rent` / `rent.N` for rentals,
// `<personId>.N` for the N-th item a person brings. A bare person id is an older whole-quantity note (read as item 1).
export const RENTAL = 'rent';
export const rentalKey = (k) => `rent.${k + 1}`;
export const bringKey = (owner, k) => `${owner}.${k + 1}`;

export function parseBy(by) {
  const s = by || '';
  if (s === RENTAL) return { owner: RENTAL, n: 0, rent: true };
  let m = /^rent\.(\d+)$/.exec(s);
  if (m) return { owner: RENTAL, n: +m[1], rent: true };
  m = /^(.+)\.(\d+)$/.exec(s);
  if (m) return { owner: m[1], n: +m[2] };
  return { owner: s, n: 1, legacy: true };
}
export const isRental = (by) => !!parseBy(by).rent;

export const bringCount = (trip, itemId, owner) => {
  const g = (trip.gear || []).find((x) => x.id === itemId);
  const e = g && g.e && g.e[owner];
  return e ? unitList(e, owner, new Set((trip.crew || []).map((c) => c.id))).length : 0;
};

export const notesOf = (trip, itemId) => {
  const rn = Math.round(+((trip.gear || []).find((g) => g.id === itemId) || {}).rn || 0);
  const all = (trip.gnotes || []).filter((n) => n.g === itemId);
  const keys = new Set(all.map((n) => n.by));
  const counts = {};
  return all.filter((n) => {
    if (!(n.text || '').trim()) return false;
    const p = parseBy(n.by);
    if (p.rent) return p.n <= rn;
    if (p.legacy && keys.has(bringKey(p.owner, 0))) return false;
    if (!(p.owner in counts)) counts[p.owner] = bringCount(trip, itemId, p.owner);
    return p.n <= counts[p.owner];
  });
};

export const noteFor = (trip, itemId, by) => {
  const list = trip.gnotes || [];
  const find = (b) => list.find((n) => n.g === itemId && n.by === b);
  const x = find(by);
  if (x) return x;
  const p = parseBy(by);
  return !p.rent && !p.legacy && p.n === 1 ? find(p.owner) : undefined;
};

// whole-quantity notes become the note on item 1
export function migrateNotes(trip) {
  const list = trip.gnotes || [];
  if (!list.some((n) => parseBy(n.by).legacy)) return trip;
  const ids = new Set(list.map((n) => n.id));
  const out = [];
  list.forEach((n) => {
    const p = parseBy(n.by);
    if (!p.legacy) return out.push(n);
    const by = bringKey(p.owner, 0);
    const id = `${n.g}~${by}`;
    if ((n.text || '').trim() && !ids.has(id)) {
      ids.add(id);
      out.push({ id, g: n.g, by, text: n.text });
    }
  });
  return { ...trip, gnotes: out };
}
