/* Economical shapes (20 Dec 2026, Maddie): tap a chord type and see its most economical shape with the root on each
   string, low E to high E. Every shape is movable: slide it so the 1 sits on the root you want. Shapes are worked out
   here from the chord's formula (no saved data, nothing stored). Lives at the bottom of Chord shapes (My chord library). */
(function () {
  'use strict';
  function boot() {
    const C = window.GuitarLabCore, tab = document.getElementById('voicings');
    if (!C || !C.CHORDS || !C.DEG || !tab || document.getElementById('econShapes')) return;
    const T = C.TUNING || [40, 45, 50, 55, 59, 64], DEG = C.DEG, mod = x => ((x % 12) + 12) % 12;
    const ROOTS = C.ROOTS || ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const SN = [['low E', '6th string'], ['A', '5th string'], ['D', '4th string'], ['G', '3rd string'], ['B', '2nd string'], ['high E', '1st string']];
    const ORD = { '1': 'root', '3': '3rd', '♭3': '♭3rd', '2': '2', '4': '4', '5': '5th', '♭5': '♭5', '♯5': '♯5', '6': '6', '♭6': '♭6', '7': '7th', '♭7': '♭7', '♭♭7': '♭♭7', '9': '9', '♭9': '♭9', '♯9': '♯9', '11': '11', '♯11': '♯11', '13': '13', '♭13': '♭13' };
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };

    /* the tones a shape must hold: all of a 2- or 3-note chord; otherwise the site's own rule (the root and 5 may go,
       and in 11ths and 13ths the 9 may go) */
    function need(q) {
      const d = [...new Set(C.CHORDS[q] || [])].filter(x => DEG[x] !== undefined);
      if (d.length <= 3) return { all: d.filter(x => x !== '1'), any: [] };
      const M = C.mustTones ? C.mustTones(q) : { all: d.filter(x => x !== '1' && x !== '5'), any: [] };
      return { all: M.all.filter(x => DEG[x] !== undefined), any: (M.any || []).filter(x => DEG[x] !== undefined) };
    }
    function fingers(fs) {
      const fr = []; fs.forEach((f, s) => { if (f !== null) fr.push({ s, f }) });
      const mn = Math.min(...fr.map(n => n.f)), at = fr.filter(n => n.f === mn);
      if (at.length >= 2) { const a = at[0].s, b = at[at.length - 1].s; let ok = true; for (let s = a; s <= b; s++)if (fs[s] === null || fs[s] < mn) ok = false; if (ok) return fr.length - at.length + 1 }
      return fr.length;
    }
    /* every playable shape with the root on string s, cheapest first. R is a working fret for the root; the result is
       stored relative to it, so it can be slid to any root */
    const CACHE = new Map();
    function shapes(q, s) {
      const key = q + '|' + s + '|' + (C.CHORDS[q] || []).join(','); if (CACHE.has(key)) return CACHE.get(key);
      const d = C.CHORDS[q] || [], iv = new Map(); d.forEach(x => { const v = DEG[x]; if (v !== undefined && !iv.has(v)) iv.set(v, x) });
      const N = need(q), req = N.all.map(x => DEG[x]), any = N.any.map(x => DEG[x]);
      const minNotes = iv.size <= 2 ? 2 : 3, base = Math.max(minNotes, 1 + new Set(req).size + (any.length ? 1 : 0));
      const R = 8, rootM = T[s] + R;
      const run = (spanMax, drop) => {
        const want = req.filter(v => v !== drop), out = [];
        const opts = T.map((open, k) => {
          if (k === s) return [R];
          const o = [null]; for (let f = R - 5; f <= R + 5; f++) { const v = mod(open + f - rootM); if (f >= 1 && iv.has(v) && !(k < s && v === 0)) o.push(f) } return o; /* the string you picked holds the lowest 1 */
        });
        const fs = Array(6).fill(null);
        const rec = k => {
          if (k === 6) {
            const notes = []; fs.forEach((f, st) => { if (f !== null) notes.push({ s: st, f, m: T[st] + f, v: mod(T[st] + f - rootM) }) });
            if (notes.length < minNotes || notes.length > Math.max(4, base)) return;
            const set = new Set(notes.map(n => n.v));
            if (!want.every(v => set.has(v)) || (any.length && !any.some(v => set.has(v)))) return;
            const lo = Math.min(...notes.map(n => n.f)), hi = Math.max(...notes.map(n => n.f)), span = hi - lo; if (span > spanMax) return;
            const fg = fingers(fs); if (fg > 4) return;
            let inner = 0; for (let st = notes[0].s; st <= notes[notes.length - 1].s; st++)if (fs[st] === null) inner++; if (inner > 1) return;
            const ms = notes.map(n => n.m).sort((a, b) => a - b); let semi = 0, mud = 0, nine = 0;
            for (let i = 1; i < ms.length; i++) { const g = ms[i] - ms[i - 1]; if (g === 1) semi++; if (g > 0 && g <= 3 && ms[i - 1] < 52) mud++ }
            for (let i = 0; i < ms.length; i++)for (let j = i + 1; j < ms.length; j++)if ((ms[j] - ms[i]) % 12 === 1 && ms[j] - ms[i] > 1) nine++;
            const dup = notes.length - set.size, bassRoot = notes[0].v === 0, bassDeg = iv.get(notes[0].v), colourBass = ['9', '♭9', '♯9', '11', '♯11', '13', '♭13'].includes(bassDeg);
            const cost = span * 2 + (span >= 4 ? 3 : 0) + fg * .7 + Math.max(0, notes.length - base) * 1.6 + dup * 2.5 + inner * 4 + semi * 2.5 + mud * 2 + nine * 3.5 + (colourBass ? 2.5 : 0) + (bassRoot ? 0 : s <= 2 ? 5 : .5) + (notes[notes.length - 1].v === 0 && s < 5 ? .4 : 0);
            out.push({ rel: fs.map(f => f === null ? null : f - R), cost, notes, span, fg, dropped: drop === undefined ? null : iv.get(drop) });
            return;
          }
          for (const f of opts[k]) { fs[k] = f; rec(k + 1) } fs[k] = null;
        };
        rec(0); return out;
      };
      let list = run(4); if (!list.length) list = run(5);
      if (!list.length) { const guide = new Set(['3', '♭3', '2', '4', '7', '♭7', '♭♭7']); for (const x of N.all) if (!guide.has(x)) { list = run(5, DEG[x]); if (list.length) break } }
      list.sort((a, b) => a.cost - b.cost);
      const seen = new Set(), best = []; for (const x of list) { const k = x.rel.join(','); if (seen.has(k)) continue; seen.add(k); best.push(x); if (best.length >= 3) break }
      const res = { list: best, iv }; CACHE.set(key, res); return res;
    }
    /* frets for a real root: the lowest spot where every note is fretted (movable shapes never lean on open strings) */
    function place(rel, s, r) {
      for (let f0 = mod(r - T[s]); f0 <= 24; f0 += 12) { const fs = rel.map(x => x === null ? null : x + f0); const fr = fs.filter(f => f !== null); if (Math.min(...fr) >= 1) return fs }
      return rel.map(x => x === null ? null : x + 12);
    }
    function diagram(fs, labels, rootS, showFr) {
      const NS = 'http://www.w3.org/2000/svg', fr = fs.filter(f => f !== null), mn = Math.min(...fr), mx = Math.max(...fr);
      const rows = Math.max(4, mx - mn + 1), sx = 19, fy = 21, L = 24, Tp = 20, W = L + 5 * sx + 14, H = Tp + rows * fy + 8;
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'econBox'); svg.setAttribute('aria-hidden', 'true');
      const mk = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; svg.append(e); return e };
      for (let i = 0; i <= rows; i++)mk('line', { x1: L, y1: Tp + i * fy, x2: L + 5 * sx, y2: Tp + i * fy, class: 'econFret' });
      for (let s = 0; s < 6; s++)mk('line', { x1: L + s * sx, y1: Tp, x2: L + s * sx, y2: Tp + rows * fy, class: 'econStr' + (s === rootS ? ' econStrRoot' : ''), 'stroke-width': (2 - s * .25).toFixed(2) });
      if (showFr) mk('text', { x: L - 6, y: Tp + fy * .5 + 4, class: 'econFr', 'text-anchor': 'end' }, mn + 'fr');
      fs.forEach((f, s) => {
        const x = L + s * sx; if (f === null) { mk('text', { x, y: Tp - 6, class: 'econX', 'text-anchor': 'middle' }, '×'); return }
        const cy = Tp + (f - mn + .5) * fy, root = labels[s] === '1';
        mk('circle', { cx: x, cy, r: 8.2, class: 'econDot' + (root ? ' econRootDot' : '') });
        mk('text', { x, y: cy + 3.3, class: 'econLab' + (root ? ' econRootLab' : ''), 'text-anchor': 'middle' }, labels[s]);
      });
      return svg;
    }

    /* the section */
    const sec = el('section', 'panel econ'); sec.id = 'econShapes';
    sec.append(el('div', 'eyebrow', 'Chord shapes'), el('h2', '', 'Economical shapes'),
      el('p', 'hint', 'Tap a chord type to see its most economical shape with the root on each string, from low E to high E. Every shape is movable: slide it so the 1 sits on the root you want. Tap a shape to hear it.'));
    const top = el('div', 'econTop'), lab = el('label', 'field econRootF'), key = el('div', 'econKey'); key.append(el('i'), 'the 1 (root). The other dots show each note as a degree of the chord.'); lab.append(el('span', '', 'Frets for'));
    const rootSel = el('select'); rootSel.id = 'econRoot'; rootSel.append(new Option('Any root (movable)', ''));
    ROOTS.forEach((n, i) => rootSel.append(new Option(n, String(i)))); lab.append(rootSel); top.append(lab, key); sec.append(top);
    const types = el('div', 'econTypes'); sec.append(types);
    const head = el('div', 'econHead'), title = el('h3', '', ''), formula = el('span', 'econFormula', ''); head.append(title, formula); sec.append(head);
    const grid = el('div', 'econGrid'); grid.id = 'econGrid'; sec.append(grid);
    tab.append(sec);

    let cur = 'maj7';
    const pick = {};
    const sym = q => q === 'maj' ? 'major' : q === 'min' ? 'minor' : (C.chordName ? C.chordName(0, q).slice(1) : q) || q;
    function drawTypes() {
      types.replaceChildren();
      const groups = C.qualityGroups ? C.qualityGroups() : [['Chord types', Object.keys(C.CHORDS)]];
      for (const [name, ks] of groups) {
        const list = ks.filter(k => k !== 'custom' && C.CHORDS[k] && C.CHORDS[k].length); if (!list.length) continue;
        const g = el('div', 'econGroup'); g.append(el('b', '', name)); const row = el('div', 'econChips');
        for (const k of list) {
          const b = el('button', 'econChip' + (k === cur ? ' on' : ''), sym(k)); b.type = 'button'; b.title = (C.LABELS && C.LABELS[k]) || k; b.dataset.q = k;
          b.setAttribute('aria-pressed', k === cur ? 'true' : 'false');
          b.addEventListener('click', () => { cur = k; types.querySelectorAll('.econChip').forEach(x => { const on = x.dataset.q === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false') }); draw() });
          row.append(b);
        }
        g.append(row); types.append(g);
      }
    }
    async function play(fs) {
      try { if (C.prepareAudio) await C.prepareAudio(); const ctx = C.getAudioCtx && C.getAudioCtx(); if (ctx && C.strum) C.strum(fs, ctx.currentTime + .05) } catch (e) { }
    }
    function draw() {
      const q = cur, d = C.CHORDS[q] || [], r = rootSel.value === '' ? null : +rootSel.value;
      title.textContent = (r === null ? sym(q) : C.chordName ? C.chordName(r, q) : ROOTS[r] + sym(q)) + ' · ' + ((C.LABELS && C.LABELS[q]) || q);
      formula.textContent = d.join(' · ');
      grid.replaceChildren();
      for (let s = 0; s < 6; s++) {
        const { list, iv } = shapes(q, s), card = el('div', 'econCard');
        const h = el('div', 'econStrName'); h.append('Root on ', el('b', '', SN[s][0]), ' ', el('small', '', SN[s][1])); card.append(h);
        if (!list.length) { card.classList.add('none'); card.append(el('p', 'micro', 'No shape with every note of this chord fits under four fingers with the root here.')); grid.append(card); continue }
        const i = (pick[q + '|' + s] || 0) % list.length, v = list[i], fs = place(v.rel, s, r === null ? 0 : r);
        const labels = fs.map((f, st) => f === null ? '' : iv.get(mod(T[st] + f - (T[s] + fs[s]))) || '');
        const box = el('div', 'econDia'); box.append(diagram(fs, labels, s, r !== null)); card.append(box);
        const order = v.notes.map(n => labels[n.s]);
        card.append(el('div', 'econDeg', order.join(' · ')));
        const bass = order[0], kind = bass === '1' ? 'Root in the bass' : (ORD[bass] || bass) + ' in the bass';
        card.append(el('div', 'econNote', kind + ' · ' + order.length + ' notes' + (v.dropped ? ' · leaves out the ' + v.dropped : '')));
        card.tabIndex = 0; card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${sym(q)}, root on the ${SN[s][0]} string: ${order.join(' ')}. Tap to hear it.`);
        const hear = () => play(r === null ? place(v.rel, s, 0) : fs);
        card.addEventListener('click', e => { if (e.target.closest('.econAlt')) return; hear() });
        card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hear() } });
        if (list.length > 1) {
          const b = el('button', 'btn small econAlt', `Another shape (${i + 1}/${list.length})`); b.type = 'button';
          b.addEventListener('click', () => { pick[q + '|' + s] = i + 1; draw() }); card.append(b);
        }
        grid.append(card);
      }
    }
    rootSel.addEventListener('change', draw);
    drawTypes(); draw();
    window.GuitarLabEconomical = { shapes, place, need, redraw: () => { drawTypes(); draw() } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(boot, 1200);
})();
