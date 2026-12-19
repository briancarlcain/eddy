import React, { useState } from 'react';

// Short notes on a gear item: one per rented unit and one per item a person brings.
// Kept in their own list so writing one never touches anyone's quantities.
import { RENTAL, rentalKey, bringKey, parseBy, isRental, bringCount, notesOf, noteFor } from './gearNotes.js';
export { RENTAL, rentalKey, bringKey, notesOf, noteFor };

const canEdit = (s) => (s.sync[s.trip.id] || {}).role !== 'viewer';

// the note under a quantity: shown when there is one, with a pencil to edit; "+ Add note" when empty
export function GearNote({ it, s, by, show }) {
  const [editing, setEditing] = useState(false);
  const text = (noteFor(s.trip, it.id, by) || {}).text || '';
  const has = !!text.trim();
  const edit = canEdit(s);
  if (!has && !editing && (!show || !edit)) return null;
  const label = isRental(by) ? (parseBy(by).n ? `Rental ${parseBy(by).n} note` : 'Rental note') : `Item ${parseBy(by).n} note`;
  if (editing && edit)
    return (
      <div className="gnote">
        <textarea rows={2} maxLength={300} autoFocus aria-label={label} placeholder="Size, brand, color…" value={text} onChange={(e) => s.gearNote(it.id, by, e.target.value)} />
        <button type="button" className="gnoteBtn" onClick={() => setEditing(false)}>Done</button>
      </div>
    );
  if (!has)
    return (
      <div className="gnote">
        <button type="button" className="gnoteBtn" onClick={() => setEditing(true)}>+ Add note</button>
      </div>
    );
  return (
    <div className="gnote gnoteRow">
      <div className="gnoteText">{text}</div>
      {edit && (
        <button type="button" className="gnoteEdit" aria-label={`Edit ${label.toLowerCase()}`} onClick={() => setEditing(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      )}
    </div>
  );
}

// read-only list of the notes that don't already have their own link on this row (skip: owners to leave out)
export function GearNoteList({ it, s, crew, skip = [] }) {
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
      {list.map((n) => (
        <div className="gnoteText" key={n.id}>
          <b>{name(n.by)}:</b> {n.text}
        </div>
      ))}
    </div>
  );
}
