// Gear photos: shrunk on the device, kept in a private Supabase Storage bucket, and saved
// on the device once seen so they open with no signal.
import { API_KEY, SYNC_ORIGIN, newSecret, token } from './sync.js';

const BUCKET = 'gear-photos';
const EDGE = 2048; // long side: labels and size tags stay readable when zoomed
const THUMB = 320;
const MAX_BYTES = 1.5e6;

/* ---- shrink ---- */
const UNREADABLE = 'Couldn’t read that image. Try a JPEG or PNG.';

function draw(src, w, h, max) {
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; // transparent PNGs
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
const jpeg = (c, q) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error(UNREADABLE))), 'image/jpeg', q));
const free = (c) => (c.width = c.height = 0); // iOS holds canvas memory until resized

export async function shrink(file) {
  if (file.size > 40e6) throw new Error('That file is too big.');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error(UNREADABLE));
      i.src = url;
    });
    const big = draw(img, img.naturalWidth, img.naturalHeight, EDGE);
    const small = draw(big, big.width, big.height, THUMB);
    try {
      let full;
      for (const q of [0.82, 0.7, 0.55]) {
        full = await jpeg(big, q);
        if (full.size <= MAX_BYTES) break;
      }
      return { full, thumb: await jpeg(small, 0.75) };
    } finally {
      free(big);
      free(small);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---- saved copies on the device ---- */
let dbp;
const db = () =>
  (dbp ||= new Promise((ok, no) => {
    const r = indexedDB.open('eddy.photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }));
// a device that can't save (private browsing, full) still shows photos online
async function saved(mode, fn) {
  try {
    const d = await db();
    return await new Promise((ok, no) => {
      const t = d.transaction('p', mode);
      const q = fn(t.objectStore('p'));
      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } catch {
    return undefined;
  }
}
export const forgetSaved = () => saved('readwrite', (s) => s.clear());

/* ---- server ---- */
async function call(path, { headers, ...opts } = {}) {
  const tok = await token();
  if (!tok) throw new Error('Sign in first.');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(`${SYNC_ORIGIN}/storage/v1/${path}`, { ...opts, signal: ctl.signal, headers: { apikey: API_KEY, Authorization: `Bearer ${tok}`, ...headers } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.blob();
  } finally {
    clearTimeout(timer);
  }
}
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const thumbPath = (p) => p.replace(/\.jpg$/, '_t.jpg');
const send = (p, blob) => call(`object/${BUCKET}/${p}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'cache-control': '31536000' }, body: blob });

async function removeFiles(paths) {
  if (!paths.length) return;
  await call(`object/${BUCKET}`, json('DELETE', { prefixes: paths }));
  for (const p of paths) await saved('readwrite', (s) => s.delete(p));
}

export async function upload(file, userId) {
  const { full, thumb } = await shrink(file);
  const path = `${userId}/${newSecret()}.jpg`;
  try {
    await send(path, full);
    await send(thumbPath(path), thumb);
  } catch {
    removeFiles([path, thumbPath(path)]).catch(() => {});
    throw new Error('Couldn’t upload. Check your connection and try again.');
  }
  await saved('readwrite', (s) => s.put(full, path));
  await saved('readwrite', (s) => s.put(thumb, thumbPath(path)));
  return path;
}

export async function load(path) {
  const have = await saved('readonly', (s) => s.get(path));
  if (have) return have;
  const blob = await call(`object/authenticated/${BUCKET}/${path}`);
  await saved('readwrite', (s) => s.put(blob, path));
  return blob;
}

// only the uploader's files can be deleted; others are just taken off the trip
export const remove = (paths, userId) => removeFiles(paths.filter((p) => p.startsWith(userId + '/')).flatMap((p) => [p, thumbPath(p)])).catch(() => {});

// account deletion: every photo this account uploaded
export async function removeAll(userId) {
  for (let i = 0; i < 10; i++) {
    const list = JSON.parse(await (await call(`object/list/${BUCKET}`, json('POST', { prefix: userId, limit: 100 }))).text());
    if (!list.length) break;
    await removeFiles(list.map((f) => `${userId}/${f.name}`));
  }
  await forgetSaved();
}
