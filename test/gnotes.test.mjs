import assert from 'node:assert/strict';
import { migrateNotes, notesOf, noteFor, bringKey, parseBy } from '../src/gearNotes.js';

const crew = [{ id: 'a', name: 'Ann' }, { id: 'b', name: 'Bo' }];
const trip = (gnotes, bringA = '1') => ({
  crew,
  gear: [{ id: 'h', n: 'Hatchet', e: { a: { bring: bringA }, b: { bring: '1' } }, rn: '2' }],
  gnotes,
});

assert.deepEqual(parseBy('rent'), { owner: 'rent', n: 0, rent: true });
assert.deepEqual(parseBy('rent.2'), { owner: 'rent', n: 2, rent: true });
assert.deepEqual(parseBy('a.3'), { owner: 'a', n: 3 });
assert.equal(parseBy('a').legacy, true);

// an old whole-quantity note becomes the note on item 1; rental notes are untouched
const old = trip([{ id: 'h~a', g: 'h', by: 'a', text: 'wood handle' }, { id: 'h~rent', g: 'h', by: 'rent', text: 'x' }]);
assert.equal(noteFor(old, 'h', bringKey('a', 0)).text, 'wood handle');
const m = migrateNotes(old);
assert.deepEqual(m.gnotes, [{ id: 'h~a.1', g: 'h', by: 'a.1', text: 'wood handle' }, { id: 'h~rent', g: 'h', by: 'rent', text: 'x' }]);
assert.equal(migrateNotes(m), m);
assert.equal(notesOf(m, 'h').length, 2);

// an existing item-1 note wins; blank old notes are dropped
const both = trip([{ id: 'h~a', g: 'h', by: 'a', text: 'old' }, { id: 'h~a.1', g: 'h', by: 'a.1', text: 'new' }, { id: 'h~b', g: 'h', by: 'b', text: ' ' }]);
assert.deepEqual(migrateNotes(both).gnotes.map((n) => n.id), ['h~a.1']);
assert.deepEqual(notesOf(both, 'h').map((n) => n.text), ['new']);

// notes beyond the quantity brought are hidden
const many = trip([{ id: 'h~a.1', g: 'h', by: 'a.1', text: 'one' }, { id: 'h~a.2', g: 'h', by: 'a.2', text: 'two' }], '2');
assert.equal(notesOf(many, 'h').length, 2);
assert.equal(notesOf(trip(many.gnotes, '1'), 'h').length, 1);
console.log('gnotes ok');
