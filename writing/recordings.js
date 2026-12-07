/* Include Riff Lab reference recordings in the shared full backup. */
(function () {
  'use strict';
  const W = window, DB = 'guitar-lab-riff-audio', STORE = 'recordings';
  const encode = text => new TextEncoder().encode(text);
  let pending = [];

  function transaction(mode, action) {
    return new Promise((resolve, reject) => {
      if (!W.indexedDB) { resolve(null); return; }
      const open = indexedDB.open(DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onerror = () => reject(Error('Reference recording storage could not be opened.'));
      open.onsuccess = () => {
        const db = open.result, tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));
        tx.oncomplete = () => { db.close(); resolve(request.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(Error('A reference recording could not be saved. Keep the backup and try again.')); };
      };
    });
  }

  async function equal(a, b) {
    if (!(a instanceof Blob) || a.size !== b.size || a.type !== b.type) return false;
    const x = new Uint8Array(await a.arrayBuffer()), y = new Uint8Array(await b.arrayBuffer());
    return x.every((v, i) => v === y[i]);
  }

  function remap(data, swaps) {
    function visit(value) {
      if (!value || typeof value !== 'object') return;
      if (value.track && swaps.has(value.track.id)) value.track.id = swaps.get(value.track.id);
      for (const [key, child] of Object.entries(value)) {
        if (['guitarlab-riff-workspace-v1', 'guitarlab-writing-data-v1'].includes(key) && typeof child === 'string') {
          const doc = JSON.parse(child);
          visit(doc);
          value[key] = JSON.stringify(doc);
        } else visit(child);
      }
    }
    visit(data);
    return data;
  }

  async function files() {
    const keys = await transaction('readonly', store => store.getAllKeys()) || [];
    const out = [], index = [];
    for (const [i, id] of keys.entries()) {
      const blob = await transaction('readonly', store => store.get(id));
      if (!(blob instanceof Blob)) continue;
      const file = 'recordings/riff-' + String(i + 1).padStart(4, '0') + '.bin';
      index.push({id, file, type: blob.type, size: blob.size});
      out.push({name: file, data: new Uint8Array(await blob.arrayBuffer())});
    }
    if (index.length) out.push({name: 'recordings/riff-recordings.json', data: encode(JSON.stringify(index))});
    return out;
  }

  async function prepare(entries, data) {
    pending = [];
    const raw = entries.get('recordings/riff-recordings.json');
    if (!raw) return data;
    const rows = JSON.parse(new TextDecoder().decode(raw)), swaps = new Map();
    if (!Array.isArray(rows) || rows.length > 10000) throw Error('The recording index is invalid.');
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || !/^recordings\/riff-\d+\.bin$/.test(row.file)) throw Error('The recording index is invalid.');
      const bytes = entries.get(row.file);
      if (!bytes || bytes.byteLength !== row.size) throw Error('A reference recording is missing from this backup.');
      const blob = new Blob([bytes], {type: row.type || ''});
      let id = row.id, old = await transaction('readonly', store => store.get(id));
      if (old && !await equal(old, blob)) {
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const tag = [...new Uint8Array(digest)].map(v => v.toString(16).padStart(2, '0')).join('');
        const base = row.id + ':import:' + tag;
        id = base;
        let attempt = 0;
        while ((old = await transaction('readonly', store => store.get(id))) && !await equal(old, blob)) id = base + '-' + (++attempt);
        swaps.set(row.id, id);
      }
      if (!old) pending.push({id, blob});
    }
    return remap(data, swaps);
  }

  async function restore() {
    for (const row of pending) {
      const old = await transaction('readonly', store => store.get(row.id));
      if (old) {
        if (!await equal(old, row.blob)) throw Error('A recording changed while restore was open. Choose the backup again.');
      } else await transaction('readwrite', store => store.add(row.blob, row.id));
    }
    pending = [];
  }
  W.GuitarLabWritingRecordings = {files, prepare, restore, remap, reset: () => { pending = []; }};
})();
