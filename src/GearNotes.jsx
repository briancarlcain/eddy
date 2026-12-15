import React, { useState } from 'react';

// Short notes on a gear item: one per person for what they bring, and one for the group's rental.
// Kept in their own list so writing one never touches anyone's quantities.
export const RENTAL = 'rent';
// one note per rented unit, numbered from 1
export const rentalKey = (k) => `rent.${k + 1}`;
const unitNo = (by) => (/^rent\.\d+$/.test(by || '') ? +by.slice(5) : 0);
export const isRental = (by) => by === RENTAL || unitNo(by) > 0;
export const notesOf = (trip, itemId) => {
  const rn = Math.round(+((trip.gear || []).find((g) => g.id === itemId) || {}).rn || 0);
  return (trip.gnotes || []).filter((n) => n.g === itemId && (n.text || '').trim() && unitNo(n.by) <= rn);
};
export const noteFor = (trip, itemId, by) => (trip.gnotes || []).find((n) => n.g === itemId && n.by === by);

const canEdit = (s) => (s.sync[s.trip.id] || {}).role !== 'viewer';

// the link under a quantity: add, or view and edit, that note
export function GearNote({ it, s, by, show }) {
  const [open, setOpen] = useState(false);
  const text = (noteFor(s.trip, it.id, by) || {}).text || '';
  const has = !!text.trim();
  const edit = canEdit(s);
  if (!has && !open && (!show || !edit)) return null;
  return (
    <div className="gnote">
      <button type="button" className="gnoteBtn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide note' : has ? 'View note' : '+ Add note'}
      </button>
      {open &&
        (edit ? (
          <textarea rows={2} maxLength={300} autoFocus={!has} aria-label={isRental(by) ? (unitNo(by) ? `Rental ${unitNo(by)} note` : 'Rental note') : 'Note'} placeholder="Size, brand, color…" value={text} onChange={(e) => s.gearNote(it.id, by, e.target.value)} />
        ) : (
          <div className="gnoteText">{text}</div>
        ))}
    </div>
  );
}

// read-only list of the notes that don't already have their own link on this row
export function GearNoteList({ it, s, crew, skip = [], label }) {
  const [open, setOpen] = useState(false);
  const name = (id) => (id === RENTAL ? 'Rental' : unitNo(id) ? `Rental ${unitNo(id)}` : (crew.find((c) => c.id === id) || {}).name || 'Unnamed');
  const list = notesOf(s.trip, it.id).filter((n) => !skip.includes(n.by) && !(skip.includes(RENTAL) && isRental(n.by)));
  if (!list.length) return null;
  return (
    <div className="gnote">
      <button type="button" className="gnoteBtn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide' : label} {list.length === 1 ? 'note' : 'notes'}
        {open ? '' : ` (${list.length})`}
      </button>
      {open &&
        list.map((n) => (
          <div className="gnoteText" key={n.id}>
            <b>{name(n.by)}:</b> {n.text}
          </div>
        ))}
    </div>
  );
}
