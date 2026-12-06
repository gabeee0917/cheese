/* Keep the stored document intact and apply only the edits made by this Vault. */
((root, factory) => {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  if (root) root.GuitarLabVaultStorage = factory;
})(typeof window === 'undefined' ? null : window, function vaultStorage(read, write, sanitize) {
  'use strict';
  const stringify = JSON.stringify;
  const same = (a, b) => stringify(a) === stringify(b);
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const empty = () => ({version: 1, items: []});
  let baseline = new Map();
  let readable = false;

  function readDocument() {
    const raw = read();
    if (raw == null) return empty();
    let doc;
    try { doc = JSON.parse(raw); } catch {}
    if (!doc || !Array.isArray(doc.items) || (doc.version != null && doc.version !== 1)) {
      throw Error('This Vault format could not be read. Its saved contents have been kept.');
    }
    return doc;
  }

  function load() {
    readable = false;
    const doc = readDocument();
    const items = [], next = new Map();
    for (const raw of doc.items) {
      const item = sanitize(raw);
      if (!item) continue;
      if (next.has(item.id)) throw Error('Two saved riffs share an ID. The original Vault has been kept.');
      items.push(item);
      next.set(item.id, {raw, snapshot: stringify(item)});
    }
    baseline = next;
    readable = true;
    return items;
  }

  // Preserve fields from another edition, including fields on individual notes.
  function patch(raw, before, after, key) {
    if (same(before, after)) return raw;
    if (object(before) && object(after)) {
      const result = {...(object(raw) ? raw : {})};
      for (const field of Object.keys(before)) if (!Object.hasOwn(after, field)) delete result[field];
      for (const field of Object.keys(after)) {
        if (!same(before[field], after[field])) {
          Object.defineProperty(result, field, {value: patch(raw?.[field], before[field], after[field], field),
            enumerable: true, writable: true, configurable: true});
        }
      }
      return result;
    }
    if (['notes', 'marks', 'comments', 'perc'].includes(key) && Array.isArray(raw) && Array.isArray(before) && Array.isArray(after)) {
      const old = new Map(before.map(item => [item.id, item]));
      const edited = new Map(after.map(item => [item.id, item]));
      const seen = new Set(), result = [];
      raw.forEach((entry, i) => {
        // Older exports can lack IDs. Use positional identity only for an otherwise intact list.
        const id = old.has(entry?.id) ? entry.id : raw.length === before.length ? before[i].id : null;
        if (!old.has(id) || seen.has(id)) { result.push(entry); return; }
        seen.add(id);
        if (edited.has(id)) {
          const next = patch(entry, old.get(id), edited.get(id));
          if (next !== entry && next.id !== id) next.id = id;
          result.push(next);
        }
      });
      for (const item of after) if (!seen.has(item.id)) result.push(item);
      return result;
    }
    return after;
  }

  function save(items) {
    if (!readable) throw Error('Vault saving is paused because the stored collection could not be read.');
    const local = new Map(items.map(item => [item.id, item])), changes = [];
    for (const id of new Set([...baseline.keys(), ...local.keys()])) {
      const before = baseline.get(id), item = local.get(id), snapshot = stringify(item);
      if (before?.snapshot !== snapshot) changes.push({id, before, item, snapshot});
    }
    if (!changes.length) return;
    const doc = readDocument();
    const byId = new Map();
    doc.items.forEach((item, i) => { if (item?.id) byId.set(item.id, i); });
    const removals = new Set();
    for (const change of changes) {
      const {id, before, item} = change;
      let i = byId.get(before?.raw?.id || id);
      if (i === undefined && before && !before.raw.id) i = doc.items.findIndex(row => same(row, before.raw));
      const exists = i !== undefined && i >= 0;
      if (before ? !exists || !same(doc.items[i], before.raw) : exists) {
        throw Error('Another tab changed this riff. Export this edit as a creation file, then reopen the Vault.');
      }
      if (!item) { removals.add(i); continue; }
      const next = before ? patch(doc.items[i], JSON.parse(before.snapshot), item) : item;
      change.raw = {...next, id};
      if (exists) doc.items[i] = change.raw;
      else doc.items.push(change.raw);
    }
    if (removals.size) doc.items = doc.items.filter((_, i) => !removals.has(i));
    write(stringify(doc));
    for (const {id, item, raw, snapshot} of changes) {
      if (item) baseline.set(id, {raw: JSON.parse(stringify(raw)), snapshot});
      else baseline.delete(id);
    }
  }

  return {load, save};
});
