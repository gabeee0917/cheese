/* Lossless collection merging and storage for the additional writing tools. */
(function (root, make) {
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabSharedData = api;
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  const WORKSPACE = 'guitarlab-writing-data-v1';
  const VAULT = 'guitarlab-vault-v1';
  const copy = value => JSON.parse(JSON.stringify(value));
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const owns = key => /^(guitarlab[-_]|gl-|ear\.(progress|melody|singtest|sounds|practice)|gooby\.progress|keychain|fret-recall-scores)/i.test(key) &&
    !/token|secret|credential|gemini|api[-_]?key|helper[-.]settings/i.test(key);

  function stable(value) {
    if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
    if (object(value)) return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
    return JSON.stringify(value);
  }

  function fingerprint(value) {
    const text = stable(value);
    let a = 2166136261, b = 5381;
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 16777619);
      b = Math.imul(b, 33) ^ text.charCodeAt(i);
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  // The incoming object stays available as a separate item if its ID is already
  // used for different work. A repeated restore finds the same copy again.
  function collection(local, incoming) {
    const out = copy(local), ids = new Map(), signatures = new Set(out.map(stable)), renamed = new Map();
    for (const row of out) if (object(row) && typeof row.importedSignature === 'string') signatures.add(row.importedSignature);
    for (const row of out) if (object(row) && typeof row.id === 'string') ids.set(row.id, row);
    for (const raw of incoming) {
      const sig = stable(raw);
      if (signatures.has(sig)) {
        if (object(raw) && typeof raw.id === 'string') {
          const matched = out.find(row => row?.importedSignature === sig || stable(row) === sig);
          if (matched) renamed.set(raw.id, matched.id);
        }
        continue;
      }
      let row = copy(raw);
      if (object(row) && typeof row.id === 'string' && ids.has(row.id)) {
        const originalId = row.id, tag = fingerprint(row);
        row.id = ('import_' + tag + '_' + originalId).slice(0, 80);
        let suffix = 0;
        while (ids.has(row.id)) {
          const old = ids.get(row.id);
          if (old.importedSignature === sig) break;
          row.id = ('import_' + tag + '_' + (++suffix) + '_' + originalId).slice(0, 80);
        }
        if (ids.has(row.id)) { renamed.set(originalId, row.id); continue; }
        row.importedCopyOf = originalId;
        row.importedSignature = sig;
        for (const label of ['name', 'title']) if (typeof row[label] === 'string') row[label] = row[label].slice(0, 60) + ' (imported copy)';
      }
      out.push(row);
      if (object(raw) && typeof raw.id === 'string') renamed.set(raw.id, row.id);
      signatures.add(sig);
      if (object(row) && typeof row.id === 'string') ids.set(row.id, row);
    }
    for (let i = local.length; i < out.length; i++) {
      const row = out[i];
      if (!object(row)) continue;
      const signature = row.importedSignature || stable(row);
      let changed = false;
      for (const target of [row, row.lab]) {
        if (!object(target)) continue;
        for (const key of ['sourceId', 'parentIdeaId']) if (renamed.has(target[key]) && renamed.get(target[key]) !== target[key]) {
          target[key] = renamed.get(target[key]);
          changed = true;
        }
      }
      if (changed) row.importedSignature = signature;
    }
    return out;
  }

  function merge(local, incoming) {
    if (local === undefined || local === null) return copy(incoming);
    if (Array.isArray(local) && Array.isArray(incoming)) return collection(local, incoming);
    if (!object(local) || !object(incoming)) return copy(local);
    const out = copy(local);
    for (const [key, value] of Object.entries(incoming)) {
      Object.defineProperty(out, key, {value: Object.hasOwn(local, key) ? merge(local[key], value) : copy(value),
        enumerable: true, configurable: true, writable: true});
    }
    return out;
  }

  function workspace(raw) {
    if (raw == null) return {version: 1, values: {}};
    const data = JSON.parse(raw);
    if (data.version !== 1 || !object(data.values)) throw Error('The writing workspace could not be read. Export a backup before continuing.');
    return data;
  }

  function mergeMastery(a, b) {
    if (!object(a)) return copy(b);
    if (!object(b)) return copy(a);
    const out = copy(a), time = r => Date.parse((r && r.updatedAt) || '1970-01-01T00:00:00Z') || 0;
    out.records = object(out.records) ? out.records : {};
    for (const [id, r] of Object.entries(object(b.records) ? b.records : {})) {
      const old = out.records[id];
      if (!old || time(r) > time(old)) out.records[id] = copy(r);
    }
    for (const field of ['custom', 'entries']) {
      const list = Array.isArray(out[field]) ? out[field] : [], ids = new Set(list.map(x => x && x.id));
      for (const x of Array.isArray(b[field]) ? b[field] : []) if (!ids.has(x && x.id)) { list.push(copy(x)); ids.add(x && x.id); }
      out[field] = list;
    }
    for (const [k, v] of Object.entries(b)) if (!Object.hasOwn(out, k)) out[k] = copy(v);
    return out;
  }

  function mergeValue(key, local, incoming) {
    if (local == null || local === incoming) return incoming;
    try {
      if (key === WORKSPACE) {
        const a = workspace(local), b = workspace(incoming), out = copy(a);
        for (const [k, value] of Object.entries(b.values)) {
          if (owns(k) && k !== WORKSPACE && typeof value === 'string') out.values[k] = mergeValue(k, out.values[k], value);
        }
        out.alternates = merge(a.alternates || {}, b.alternates || {});
        return JSON.stringify(out);
      }
      // Skill map records keep the latest update (as its own merge does); a fresh browser's default record must not hide the backup's (Claude, 7 Dec 2026).
      if (key === 'guitarlab-mastery-v1') return JSON.stringify(mergeMastery(JSON.parse(local), JSON.parse(incoming)));
      return JSON.stringify(merge(JSON.parse(local), JSON.parse(incoming)));
    } catch (_) {
      return local;
    }
  }

  function toWritingRiff(source) {
    const out = copy(source);
    out.notes = (out.notes || []).map(note => {
      const n = copy(note), x = n.x || (n.x = {});
      if (x.brush === 'd' || x.brush === 'u') x.strum = x.brush === 'd' ? 'brushDown' : 'brushUp';
      return n;
    });
    for (const hit of out.perc || []) out.notes.push({id: 'wrperc_' + hit.id, s: 0, f: 0,
      t: hit.t, d: .125, v: hit.v, x: {perc: true, sharedPercKind: hit.k,
        ...(hit.k === 'slap' ? {thumbSlap: true} : {})}});
    delete out.perc;
    return out;
  }

  function toSharedRiff(source) {
    const out = copy(source), pitched = [], hits = copy(out.perc || []);
    for (const note of out.notes || []) {
      const x = note.x || {};
      if (x.thumbSlap || x.sharedPercKind) {
        hits.push({id: note.id, t: note.t, v: note.v, k: x.sharedPercKind || 'slap'});
      } else {
        const n = copy(note);
        if (x.strum === 'brushDown' || x.strum === 'brushUp') n.x.brush = x.strum === 'brushDown' ? 'd' : 'u';
        pitched.push(n);
      }
    }
    out.notes = pitched;
    out.perc = hits;
    return out;
  }

  function mirror(storage) {
    const observed = new Map();
    function rawValue(key) {
      const data = workspace(storage.getItem(WORKSPACE));
      return Object.hasOwn(data.values, key) ? data.values[key] : storage.getItem(key);
    }
    return {
      getItem(key) {
        key = String(key);
        if (!owns(key) || key === WORKSPACE) return null;
        const raw = rawValue(key);
        observed.set(key, raw);
        if (key !== VAULT || raw == null) return raw;
        const doc = JSON.parse(raw);
        if (!Array.isArray(doc.items)) return raw;
        return JSON.stringify({...doc, items: doc.items.map(toWritingRiff)});
      },
      setItem(key, value) {
        key = String(key);
        if (!owns(key) || key === WORKSPACE) throw Error('This setting belongs to the shared site.');
        const current = rawValue(key), next = String(value);
        if (observed.has(key) && current !== observed.get(key) && current !== next) {
          throw Error('Another tab changed this tool. Export your work, then reopen Writing studio.');
        }
        const data = workspace(storage.getItem(WORKSPACE));
        data.values[key] = next;
        storage.setItem(WORKSPACE, JSON.stringify(data));
        observed.set(key, next);
      },
      removeItem(key) {
        // Tools use this for temporary settings. Keep the primary edition intact.
        this.setItem(key, 'null');
      },
      clear() { throw Error('Export a backup and use the individual tool controls to manage saved work.'); },
      key(index) {
        const keys = new Set(Object.keys(workspace(storage.getItem(WORKSPACE)).values));
        for (let i = 0; i < storage.length; i++) keys.add(storage.key(i));
        return [...keys].filter(k => owns(k) && k !== WORKSPACE)[index] ?? null;
      },
      get length() {
        const keys = new Set(Object.keys(workspace(storage.getItem(WORKSPACE)).values));
        for (let i = 0; i < storage.length; i++) keys.add(storage.key(i));
        return [...keys].filter(k => owns(k) && k !== WORKSPACE).length;
      }
    };
  }

  function planBackup(storage, data) {
    if (!object(data) || data.app !== 'Guitar Lab Studio' || data.version !== 1 || !object(data.studio) ||
        !Array.isArray(data.studio.notes) || !Array.isArray(data.studio.sessions)) throw Error('Choose a Guitar Lab full backup.');
    const incoming = {...data.legacy, ...data.rawStorage};
    if (!Object.hasOwn(incoming, 'guitarlab-studio-v1')) incoming['guitarlab-studio-v1'] = JSON.stringify(data.studio);
    if (data.mastery && !Object.hasOwn(incoming, 'guitarlab-mastery-v1')) incoming['guitarlab-mastery-v1'] = JSON.stringify(data.mastery);
    const writes = [], initial = workspace(storage.getItem(WORKSPACE));
    const hasWritingWorkspace = typeof incoming[WORKSPACE] === 'string';
    let saved = copy(initial), collections = 0;
    for (const [key, raw] of Object.entries(incoming)) {
      if (!owns(key) || typeof raw !== 'string') continue;
      if (key === WORKSPACE) {
        saved = workspace(mergeValue(key, JSON.stringify(saved), raw));
        continue;
      }
      const current = storage.getItem(key);
      if (current != null && current !== raw && !(saved.alternates?.[key] || []).includes(raw)) {
        saved.alternates = saved.alternates || {};
        saved.alternates[key] = collection(saved.alternates[key] || [], [current, raw]);
      }
      if (!hasWritingWorkspace) saved.values[key] = mergeValue(key, saved.values[key], raw);
      let primary = raw;
      if (key === VAULT) {
        const doc = JSON.parse(raw);
        if (!Array.isArray(doc.items)) throw Error('The backup contains an unreadable Vault.');
        primary = JSON.stringify({...doc, items: doc.items.map(toSharedRiff)});
      }
      const before = storage.getItem(key), next = mergeValue(key, before, primary);
      if (before !== next) { writes.push({key, before, next}); collections++; }
    }
    const before = storage.getItem(WORKSPACE), next = JSON.stringify(saved);
    if (before !== next) writes.push({key: WORKSPACE, before, next});
    return {writes, collections};
  }

  function commit(storage, plan) {
    for (const row of plan.writes) if (storage.getItem(row.key) !== row.before) {
      throw Error('Saved work changed while the preview was open. Choose the backup again to merge with the latest work.');
    }
    const applied = [];
    try {
      for (const row of plan.writes) { storage.setItem(row.key, row.next); applied.push(row); }
    } catch (error) {
      for (const row of applied.reverse()) {
        if (row.before == null) storage.removeItem(row.key);
        else storage.setItem(row.key, row.before);
      }
      throw error;
    }
  }

  function snapshot(storage) {
    const out = {};
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (owns(key)) out[key] = storage.getItem(key);
    }
    return out;
  }

  return {WORKSPACE, VAULT, owns, fingerprint, collection, mergeValue, mirror, planBackup, commit, snapshot, toWritingRiff, toSharedRiff};
});
