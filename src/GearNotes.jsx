import React, { useState } from 'react';

// Short notes on a gear item: one per rented unit and one per item a person brings.
// Kept in their own list so writing one never touches anyone's quantities.
import { RENTAL, rentalKey, bringKey, parseBy, isRental, bringCount, notesOf, noteFor } from './gearNotes.js';
export { RENTAL, rentalKey, bringKey, notesOf, noteFor };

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
          <textarea rows={2} maxLength={300} autoFocus={!has} aria-label={isRental(by) ? (parseBy(by).n ? `Rental ${parseBy(by).n} note` : 'Rental note') : `Item ${parseBy(by).n} note`} placeholder="Size, brand, color…" value={text} onChange={(e) => s.gearNote(it.id, by, e.target.value)} />
        ) : (
          <div className="gnoteText">{text}</div>
        ))}
    </div>
  );
}

// read-only list of the notes that don't already have their own link on this row (skip: owners to leave out)
export function GearNoteList({ it, s, crew, skip = [], label }) {
  const [open, setOpen] = useState(false);
  const name = (by) => {
    const p = parseBy(by);
    if (p.rent) return p.n ? `Rental ${p.n}` : 'Rental';
    const who = (crew.find((c) => c.id === p.owner) || {}).name || 'Unnamed';
    return bringCount(s.trip, it.id, p.owner) > 1 ? `${who} · Item ${p.n}` : who;
  };
  const list = notesOf(s.trip, it.id).filter((n) => !skip.includes(parseBy(n.by).owner));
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
