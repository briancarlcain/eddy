import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as photos from './photos.js';

const PER_ITEM = 8;
const MAX_ZOOM = 6;

export const photosOf = (trip, itemId) => (trip.photos || []).filter((p) => p.g === itemId);

// an object URL for a stored photo, released when no longer shown
function usePhoto(path, tries) {
  const [state, set] = useState({ url: '', failed: false });
  useEffect(() => {
    let url = '';
    let gone = false;
    set({ url: '', failed: false });
    photos
      .load(path)
      .then((b) => {
        if (gone) return;
        url = URL.createObjectURL(b);
        set({ url, failed: false });
      })
      .catch(() => !gone && set({ url: '', failed: true }));
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [path, tries]);
  return state;
}

function Thumb({ p, who, onOpen }) {
  const [tries, setTries] = useState(0);
  const { url, failed } = usePhoto(photos.thumbPath(p.p), tries);
  return (
    <button type="button" className="gphoto" aria-label={who ? `Photo from ${who}` : 'Photo'} onClick={() => (failed ? setTries(tries + 1) : onOpen())}>
      <span className="gphotoImg">{url ? <img src={url} alt="" /> : failed ? 'Retry' : '…'}</span>
      {who && <span className="gphotoWho">{who}</span>}
    </button>
  );
}

// full screen: pinch, double-tap or scroll to zoom, drag to move
function Viewer({ p, who, onClose, onRemove }) {
  const full = usePhoto(p.p, 0);
  const small = usePhoto(photos.thumbPath(p.p), 0);
  const stage = useRef(null);
  const img = useRef(null);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const touches = useRef(new Map());
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const moved = useRef(false);

  const apply = (s, x, y) => {
    const box = stage.current;
    const el = img.current;
    if (!box || !el) return;
    s = Math.min(MAX_ZOOM, Math.max(1, s));
    const mx = Math.max(0, (el.offsetWidth * s - box.clientWidth) / 2);
    const my = Math.max(0, (el.offsetHeight * s - box.clientHeight) / 2);
    view.current = { s, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
    el.style.transform = `translate(${view.current.x}px, ${view.current.y}px) scale(${s})`;
  };
  // zoom keeping the point under the finger still
  const zoomAt = (s, cx, cy, dx = 0, dy = 0) => {
    const r = stage.current.getBoundingClientRect();
    const px = cx - r.left - r.width / 2;
    const py = cy - r.top - r.height / 2;
    const v = view.current;
    const k = Math.min(MAX_ZOOM, Math.max(1, s)) / v.s;
    apply(v.s * k, px - (px - v.x) * k + dx, py - (py - v.y) * k + dy);
  };

  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose();
    const wheel = (e) => {
      e.preventDefault();
      zoomAt(view.current.s * Math.exp(-e.deltaY / 300), e.clientX, e.clientY);
    };
    const el = stage.current;
    window.addEventListener('keydown', key);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', key);
      el.removeEventListener('wheel', wheel);
    };
  }, [onClose]);

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 1) moved.current = false;
    else moved.current = true;
  };
  const move = (e) => {
    const was = touches.current.get(e.pointerId);
    if (!was) return;
    const before = [...touches.current.values()];
    const now = { x: e.clientX, y: e.clientY };
    touches.current.set(e.pointerId, now);
    if (Math.hypot(now.x - was.x, now.y - was.y) > 2) moved.current = true;
    const after = [...touches.current.values()];
    if (after.length === 1) return apply(view.current.s, view.current.x + now.x - was.x, view.current.y + now.y - was.y);
    const dist = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const mid = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const m0 = mid(before);
    const m1 = mid(after);
    zoomAt(view.current.s * (dist(after) / dist(before)), m0.x, m0.y, m1.x - m0.x, m1.y - m0.y);
  };
  const up = (e) => {
    touches.current.delete(e.pointerId);
    if (moved.current || touches.current.size || e.type === 'pointercancel') return;
    const l = lastTap.current;
    if (e.timeStamp - l.t < 320 && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 30) {
      zoomAt(view.current.s > 1.05 ? 1 : 3, e.clientX, e.clientY);
      lastTap.current = { t: 0, x: 0, y: 0 };
    } else lastTap.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  };

  const url = full.url || small.url;
  return createPortal(
    <div className="photoView" role="dialog" aria-modal="true" aria-label="Photo">
      <div className="photoBar">
        <span>{who}</span>
        {onRemove && (
          <button type="button" onClick={onRemove}>
            Remove
          </button>
        )}
        <button type="button" className="photoX" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="photoStage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {url && <img ref={img} src={url} alt="" draggable="false" className={full.url ? '' : 'loading'} />}
        {full.failed && <span className="photoNote">Couldn’t load. Check your connection.</span>}
      </div>
    </div>,
    document.body
  );
}

// the photos on one gear item, with "Add photo"
export default function GearPhotos({ it, s, crew, by }) {
  const [open, setOpen] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = photosOf(s.trip, it.id);
  const userId = s.session && s.session.user ? s.session.user.id : '';
  const role = (s.sync[s.trip.id] || {}).role;
  const canEdit = role !== 'viewer';
  const nameOf = (id) => ((crew.find((c) => c.id === id) || {}).name || '').split(' ')[0];
  const shown = list.find((p) => p.id === open);

  const add = async (e) => {
    const files = [...e.target.files].slice(0, PER_ITEM - list.length);
    e.target.value = '';
    if (!files.length) return;
    const tripId = s.trip.id;
    setBusy(true);
    setError('');
    try {
      // one at a time: several large photos decoded at once can crash a phone
      for (const f of files) {
        const path = await photos.upload(f, userId);
        s.addPhoto(tripId, { g: it.id, by: by || '', p: path });
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };
  const removable = (p) => canEdit && (p.p.startsWith(userId + '/') || role === 'owner');
  const remove = (p) => {
    if (!window.confirm('Remove this photo?')) return;
    s.drop('photos', p.id);
    photos.remove([p.p], userId);
    setOpen('');
  };

  if (!userId) return canEdit || list.length ? <div className="muted mb-s">Sign in to {list.length ? 'see' : 'add'} photos.</div> : null;
  return (
    <div className="gphotos">
      {list.map((p) => (
        <Thumb key={p.id} p={p} who={nameOf(p.by)} onOpen={() => setOpen(p.id)} />
      ))}
      {canEdit && list.length < PER_ITEM && (
        <label className={'gphotoAdd' + (busy ? ' busy' : '')}>
          {busy ? 'Adding…' : '+ Photo'}
          <input type="file" accept="image/*" multiple disabled={busy} onChange={add} />
        </label>
      )}
      {error && (
        <div className="gphotoErr" role="alert">
          {error}
        </div>
      )}
      {shown && <Viewer p={shown} who={nameOf(shown.by)} onClose={() => setOpen('')} onRemove={removable(shown) ? () => remove(shown) : null} />}
    </div>
  );
}
