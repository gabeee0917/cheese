/* Licks over the changes (18 Dec 2026, Maddie): the Lick library's licks as options for a generated progression.
   A lick fits when its own chords move the same way as a stretch of your progression (same root moves, the same kind
   of chord at every step) and none of its held notes rub against your chords or leave your key. It is moved to your
   key, sits where the Lick library would put it, and its chord change lands on your bar line. Use it, and
   ▶ Hear progression plays it over your chords; it is saved with the progression (current.licks).
   The licks themselves are read from the Lick library page's own source (window.GL_APP_SRC.licks), so the nightly
   batches arrive here with no second copy. */
(function () {
  'use strict';
  const D = document, $ = id => D.getElementById(id);
  const P = window.GuitarLabProgressions, C = window.GuitarLabCore;
  const mod = n => ((n % 12) + 12) % 12;
  const EPS = 1e-6;

  /* ---------- the Lick library's own reading of a lick (same rules as the page, so ids, keys and frets agree) ---------- */
  const OPEN = [64, 59, 55, 50, 45, 40];
  const KEYS = [['C', 0, 0], ['D♭', 1, 1], ['D', 2, 1], ['E♭', 3, 2], ['E', 4, 2], ['F', 5, 3], ['F♯', 6, 3], ['G', 7, 4], ['A♭', 8, 5], ['A', 9, 5], ['B♭', 10, 6], ['B', 11, 6]];
  const STEP = [0, 0, 2, 4, 5, 7, 9, 11], DIA = ['', '', 'm', 'm', '', '', 'm', 'dim'];
  const QI = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], aug: [0, 4, 8], mM7: [0, 3, 7, 11], dim: [0, 3, 6], m7b5: [0, 3, 6, 10] };
  const LV = { f: 'Foundations', p: 'Phrases', i: 'Intermediate', a: 'Advanced' };
  const keyOf = n => KEYS.find(k => k[0] === n) || KEYS[0];
  const pretty = s => s.replace(/b/g, '♭').replace(/#/g, '♯');
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function degTok(t) {
    const m = /^([b#]?)([1-7])$/.exec(t);
    if (!m) throw new Error('Bad chord degree: ' + t);
    const acc = m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0, n = +m[2];
    return { n, acc, semi: (STEP[n] + acc + 12) % 12, lab: pretty(t) };
  }
  function parseCh(str) {
    return str.trim().split(/\s+/).map(tok => {
      const [a, at] = tok.split('@'), [d, q] = a.split(':'), p = degTok(d);
      const qq = q !== undefined ? q : p.acc ? '' : DIA[p.n];
      if (!QI[qq]) throw new Error('Bad chord quality: ' + tok);
      return { at: +at, semi: p.semi, lab: p.lab, q: qq };
    });
  }
  const NOTE = /^([hps]?)([1-6]):(\d+)(?:b(\d))?(r?)(~?)(?:=([b#]?[1-7]))?$/;
  function parseTab(str) {
    const ev = []; let at = 0;
    for (const tok of str.trim().split(/\s+/)) {
      const [body, d] = tok.split('*'), dur = d === undefined ? 2 : d === 't' ? 4 / 3 : +d;
      if (!(dur > 0)) throw new Error('Bad length: ' + tok);
      const notes = body === '_' ? [] : body.split('+').map(x => {
        const m = NOTE.exec(x);
        if (!m) throw new Error('Bad note: ' + x);
        return { t: m[1], s: +m[2], f: +m[3], b: m[4] ? +m[4] : 0, r: !!m[5], v: !!m[6] };
      });
      ev.push({ at, dur, notes }); at += dur;
    }
    ev.forEach((e, i) => e.notes.forEach(n => {
      if (n.t !== 's') return;
      n.from = null;
      for (let j = i - 1; j >= 0; j--) { const p = ev[j].notes.find(x => x.s === n.s); if (p) { n.from = p.f; return; } }
    }));
    return { ev, len: at };
  }
  /* The batches are plain data: ADDED = '…'; lines and L(…) calls with strings, numbers and lists of strings. They are read
     here without running them as code (no eval), so a page that forbids eval still gets its licks. */
  function readBatches(txt, mk) {
    let i = 0, added = '';
    const ws = () => {
      for (;;) {
        while (i < txt.length && /\s/.test(txt[i])) i++;
        if (txt.startsWith('/*', i)) { const j = txt.indexOf('*/', i + 2); i = j < 0 ? txt.length : j + 2; continue; }
        if (txt.startsWith('//', i)) { const j = txt.indexOf('\n', i); i = j < 0 ? txt.length : j + 1; continue; }
        return;
      }
    };
    const str = () => {
      const q = txt[i++]; let out = '';
      while (i < txt.length && txt[i] !== q) {
        if (txt[i] !== '\\') { out += txt[i++]; continue; }
        const c = txt[i + 1]; i += 2;
        if (c === 'n') out += '\n';
        else if (c === 't') out += '\t';
        else if (c === 'u') {
          if (txt[i] === '{') { const j = txt.indexOf('}', i); out += String.fromCodePoint(parseInt(txt.slice(i + 1, j), 16)); i = j + 1; }
          else { out += String.fromCharCode(parseInt(txt.substr(i, 4), 16)); i += 4; }
        } else if (c === 'x') { out += String.fromCharCode(parseInt(txt.substr(i, 2), 16)); i += 2; }
        else if (c !== '\n') out += c;
      }
      if (i >= txt.length) throw new Error('unclosed string');
      i++; return out;
    };
    const list = (close) => { const a = []; ws(); while (i < txt.length && txt[i] !== close) { a.push(val()); ws(); if (txt[i] === ',') { i++; ws(); } else if (txt[i] !== close) throw new Error('expected , at ' + i); } i++; return a; };
    const val = () => {
      ws(); const c = txt[i];
      if (c === "'" || c === '"' || c === '`') return str();
      if (c === '[') { i++; return list(']'); }
      const m = /^-?\d+(\.\d+)?/.exec(txt.slice(i, i + 24)); if (m) { i += m[0].length; return +m[0]; }
      if (txt.startsWith('null', i)) { i += 4; return null; }
      throw new Error('value at ' + i);
    };
    for (;;) {
      ws(); if (i >= txt.length) return;
      if (/^ADDED\s*=/.test(txt.slice(i, i + 12))) { i = txt.indexOf('=', i) + 1; added = val(); ws(); if (txt[i] === ';') i++; continue; }
      if (txt.startsWith('L(', i)) { i += 2; const args = list(')'); ws(); if (txt[i] === ';') i++; mk(added, ...args); continue; }
      throw new Error('unexpected at ' + i + ': ' + txt.slice(i, i + 30));
    }
  }
  let LIB = null, why = '';
  function load() {
    if (LIB) return LIB;
    const src = (window.GL_APP_SRC || {}).licks || '';
    const a = src.indexOf("\nADDED = '"), b = src.indexOf('/* New batches go above this line');
    if (a < 0 || b < a) { why = 'The Lick library is still loading.'; return []; }
    const out = [];
    const mk = (added, lvl, name, key, bpm, chords, tab, desc, tags, from) => {
      let id = slug(name) || 'lick'; while (out.some(x => x.id === id)) id += '-2';
      try {
        const ch = parseCh(chords), t = parseTab(tab), segs = [];
        for (const c of ch) { const l = segs[segs.length - 1]; if (l && l.semi === c.semi && l.q === c.q) continue; segs.push(c); }
        out.push({ id, lvl, name, key, kpc: keyOf(key)[1], bpm, ch, segs, ev: t.ev, len: t.len, desc: String(desc || ''), tags: tags || [], src: from || '', added });
      } catch (e) { out.push({ id, bad: true }); }
    };
    try { readBatches(src.slice(a, b), mk); }
    catch (e) { why = 'The Lick library could not be read.'; return []; }
    LIB = out.filter(x => !x.bad);
    return LIB;
  }
  /* where the Lick library puts a lick in a key: the lowest spot where every note fits between fret 0 and 17 */
  function place(Lk, T) {
    const d = mod(T);
    for (const c of [d - 12, d, d + 12]) {
      let ok = true;
      for (const e of Lk.ev) for (const n of e.notes) { const f = n.f + c, need = n.b || n.t === 's' ? 1 : 0; if (f < need || f > 17) ok = false; }
      if (ok) return c;
    }
    return d;
  }

  /* ---------- fitting a lick to the progression ---------- */
  const REL = { major: 0, minor: 3, harmonicMinor: 3, melodicMinor: 3, dorian: 10, phrygian: 8, lydian: 7, mixolydian: 5, locrian: 1 };
  const ivsOf = q => { const Q = P && P.qualities[q]; return Q ? [...new Set(Q[1].map(mod))] : [0, 4, 7]; };
  const third = iv => iv.includes(4) ? 4 : iv.includes(3) ? 3 : null;
  const fifth = iv => iv.includes(7) ? 7 : iv.includes(6) ? 6 : iv.includes(8) ? 8 : null;
  const seventh = iv => iv.includes(11) ? 11 : iv.includes(10) ? 10 : null;
  /* the lick's chord against yours: same 3rd, same kind of 5th, no clash of 7ths. 1 = the same chord, less = a near cousin. */
  function compat(lq, pq) {
    const L = QI[lq], Pv = ivsOf(pq);
    if (third(L) !== third(Pv) || third(Pv) == null) return 0;
    const lf = fifth(L), pf = fifth(Pv);
    if ((lf === 6) !== (pf === 6) || (lf === 8) !== (pf === 8)) return 0;
    const l7 = seventh(L), p7 = seventh(Pv);
    if (l7 != null && p7 != null && l7 !== p7) return 0;
    if (l7 === 10 && p7 == null) return 0.6;
    if (l7 === 11 && p7 == null) return 0.8;
    if (l7 == null && p7 != null) return 0.9;
    return 1;
  }
  /* every note against the chord sounding under it: a held note a half step from the chord's root, 3rd or 7th, or a held
     note outside your key, means the lick does not fit. Quick passing notes are fine, as in the Lick library itself. */
  function notesFit(cut, z, T, A, bars, scale) {
    const at = cut.segs.map(c => c.at * z);
    let rubs = 0, outs = 0;
    for (const e of cut.ev) {
      if (!e.notes.length) continue;
      const t = e.at * z, dur = e.dur * z;
      let k = 0; while (k + 1 < at.length && at[k + 1] <= t + EPS) k++;
      const ch = A[bars[k]], iv = ch.iv, g3 = third(iv) != null ? third(iv) : (iv.includes(5) ? 5 : null), g7 = seventh(iv);
      const dom = iv.includes(4) && iv.includes(10);
      const strong = Math.abs(t - Math.round(t / 4) * 4) < EPS;
      for (const n of e.notes) {
        const pc = mod(OPEN[n.s - 1] + n.f + n.b + T), rel = mod(pc - ch.pc);
        if (iv.includes(rel)) continue;
        const rub = [0, g3, g7].some(g => g != null && (mod(rel - g) === 1 || mod(g - rel) === 1)) && !(dom && rel === 1 && dur < 4);
        if (rub) { if (dur >= 4 || (dur >= 2 && strong)) return null; rubs++; continue; }
        if (!scale.includes(pc)) { if (dur >= 4) return null; outs++; }
      }
    }
    if (rubs + outs > 4) return null;
    return { rubs, outs };
  }
  /* a lick, or the part of it over a run of its chords (from one chord change to another), with its times from 0 */
  function cutsOf(Lk) {
    if (Lk.cuts) return Lk.cuts;
    const S = Lk.segs, M = S.length, out = [];
    for (let m = M; m >= 2; m--) for (let k = 0; k + m <= M; k++) {
      const whole = k === 0 && m === M, a0 = k === 0 ? 0 : S[k].at, end = k + m < M ? S[k + m].at : Lk.len;
      const ev = Lk.ev.filter(e => e.at >= a0 - EPS && e.at < end - EPS).map(e => ({ at: e.at - a0, dur: Math.min(e.dur, end - e.at), notes: e.notes }));
      const segs = S.slice(k, k + m).map(c => ({ at: Math.max(0, c.at - a0), semi: c.semi, q: c.q, lab: c.lab }));
      const notes = ev.reduce((x, e) => x + e.notes.length, 0);
      /* a part has to be a phrase: notes over its first and its last chord, and at least four */
      if (!whole && (notes < 4 || !ev.some(e => e.notes.length && e.at < segs[1].at - EPS) || !ev.some(e => e.notes.length && e.at >= segs[m - 1].at - EPS))) continue;
      out.push({ k, m, whole, segs, ev, len: end - a0 });
    }
    return (Lk.cuts = out);
  }
  /* the stretches of your progression each lick fits */
  function fits(atoms, key, mode, onlyLick) {
    const L = load(), n = atoms.length, out = [];
    if (!P || !n) return out;
    const scale = (P.modes[mode] || P.modes.major).map(x => mod(x + key)), home = mod(key + (REL[mode] || 0));
    const A = atoms.map(a => ({ pc: mod(key + a.r), q: a.q, iv: ivsOf(a.q) }));
    const seen = new Set();
    for (const Lk of L) {
      if (onlyLick && Lk.id !== onlyLick) continue;
      if (Lk.segs.length < 2) continue;
      for (const cut of cutsOf(Lk)) {
        const m = cut.m;
        if (m > n) continue;
        for (const z of [1, 2]) {
          const at = cut.segs.map(c => c.at * z), len = cut.len * z;
          if (at[1] > 16 + EPS || len - at[m - 1] > 16 + EPS || len - at[m - 1] < 2 - EPS) continue;
          let even = true; for (let k = 1; k < m - 1; k++) if (Math.abs(at[k + 1] - at[k] - 16) > EPS) even = false;
          if (!even) continue;
          let any = false;
          for (let i = 0; i < n; i++) {
            const bars = []; for (let k = 0; k < m; k++) bars.push((i + k) % n);
            const T = mod(A[bars[0]].pc - (Lk.kpc + cut.segs[0].semi));
            let ok = true, sc = 1;
            for (let k = 0; k < m && ok; k++) {
              if (mod(Lk.kpc + cut.segs[k].semi + T) !== A[bars[k]].pc) { ok = false; break; }
              const c = compat(cut.segs[k].q, A[bars[k]].q); if (!c) ok = false; else sc *= c;
            }
            if (!ok) continue;
            const nf = notesFit(cut, z, T, A, bars, scale);
            if (!nf) continue;
            any = true;
            const sig = Lk.id + '|' + i + '|' + m;
            if (seen.has(sig) && !onlyLick) continue; /* the best part of a lick for a stretch is enough */
            seen.add(sig);
            const exact = mod(Lk.kpc + T) === home;
            out.push({ Lk, cut, k: cut.k, i, m, z, T, d: mod(Lk.kpc + T - key), c: place(Lk, T), exact, wrap: i + m > n, lead: 16 - at[1], sc, rubs: nf.rubs, outs: nf.outs,
              score: (exact ? 0 : 1) + (cut.whole ? 0 : 0.7) + (z === 2 ? 0.8 : 0) + (1 - sc) * 2 + nf.rubs * 0.25 + nf.outs * 0.2 + (i + m > n ? 0.3 : 0) });
          }
          if (any) break; /* half speed only for a part that does not fit at its own speed */
        }
      }
    }
    return out.sort((a, b) => a.score - b.score || a.i - b.i);
  }

  /* ---------- sound: each note plucked on the site's guitar, with slides, bends and vibrato ---------- */
  let prev = [], prevTimers = [];
  function stopPreview() {
    for (const s of prev) try { s.stop(); } catch (e) { /* done */ }
    prev = []; prevTimers.forEach(clearTimeout); prevTimers = [];
    D.querySelectorAll('#hpLicks .lkHear.on').forEach(b => { b.classList.remove('on'); b.textContent = '▶ Hear'; });
  }
  function noteOut(n, c, t, durS, srcs) {
    const mi = OPEN[n.s - 1] + n.f + c, leg = n.t === 'h' || n.t === 'p';
    if (n.t === 's' && n.from != null) {
      const fm = OPEN[n.s - 1] + n.from + c, s = C.pluck(fm, t, durS + 0.25, 0.2);
      if (!s) return;
      srcs.push(s);
      const r0 = s.playbackRate.value, r1 = r0 * Math.pow(2, (mi - fm) / 12), st = Math.min(0.12, durS * 0.5);
      s.playbackRate.setValueAtTime(r0, t + 0.02); s.playbackRate.linearRampToValueAtTime(r1, t + 0.02 + st);
      if (n.v && n.f + c > 0) vib(s.playbackRate, r1, t + st + 0.12, durS);
      return;
    }
    const s = C.pluck(mi, t, durS + 0.25, leg ? (n.t === 'p' ? 0.21 : 0.19) : 0.26);
    if (!s) return;
    srcs.push(s);
    const r0 = s.playbackRate.value;
    let vs = t + 0.15, r = r0;
    if (n.b) {
      const rb = r0 * Math.pow(2, n.b / 12), a = t + 0.05, bt = Math.min(0.2, durS * 0.4);
      s.playbackRate.setValueAtTime(r0, a); s.playbackRate.linearRampToValueAtTime(rb, a + bt); r = rb; vs = a + bt + 0.05;
      if (n.r) { const rs = Math.max(t + durS * 0.55, a + bt + 0.05); s.playbackRate.setValueAtTime(rb, rs); s.playbackRate.linearRampToValueAtTime(r0, rs + bt); r = r0; vs = rs + bt + 0.05; }
    }
    if (n.v && n.f + c > 0) vib(s.playbackRate, r, vs, durS - (vs - t));
  }
  function vib(pr, r, t0, durS) {
    const cyc = 0.18, depth = 0.006;
    for (let t = t0, k = 0; t + cyc < t0 + Math.max(0, durS); t += cyc / 2, k++) pr.linearRampToValueAtTime(r * (1 + (k % 2 ? -depth : depth)), t + cyc / 2);
  }
  /* the lick's notes from bar `from` (steps from the start of the window) */
  function lickNotes(f, stepS, at0, srcs, keep) {
    for (const e of f.cut.ev) {
      const step = f.i * 16 + f.lead + e.at * f.z;
      if (keep && !keep(step)) continue;
      const t = at0(step), durS = e.dur * f.z * stepS;
      e.notes.slice().sort((a, b) => b.s - a.s).forEach((n, k) => noteOut(n, f.c, t + k * 0.007, durS, srcs));
    }
  }
  function chordNotes(atom, key, last) { try { return P.voice(atom, key, last); } catch (e) { return []; } }
  async function preview(f, btn) {
    if (!C || !home()) return;
    const was = btn && btn.classList.contains('on');
    const stopBtn = $('hpStop'); if (stopBtn) stopBtn.click(); /* the progression stops, and with it any preview */
    stopPreview();
    if (was) return;
    try {
      await C.prepareAudio();
      const ctx = C.getAudioCtx(), g = home(), atoms = g.atoms, key = g.key, n = atoms.length;
      const bpm = Math.max(40, Math.min(180, +($('hpBpm') || {}).value || 84)), bar = 240 / bpm, stepS = bar / 16;
      const t0 = ctx.currentTime + 0.1 - f.i * bar;
      let last = [];
      for (let k = 0; k < f.m; k++) {
        const atom = atoms[(f.i + k) % n], at = t0 + (f.i + k) * bar, ns = chordNotes(atom, key, last);
        last = ns.slice(1);
        ns.forEach((m, j) => { const s = C.pluck(m, at + j * 0.018, Math.max(0.3, bar * 0.9), j === 0 ? 0.16 : 0.16 / Math.sqrt(Math.max(1, ns.length - 1))); if (s) prev.push(s); });
      }
      lickNotes(f, stepS, step => t0 + step * stepS, prev);
      if (btn) { btn.classList.add('on'); btn.textContent = '■ Stop'; }
      prevTimers.push(setTimeout(stopPreviewSoft, (0.1 + f.m * bar + 0.6) * 1000));
    } catch (e) { status('Audio could not start. Try again.'); }
  }
  function stopPreviewSoft() { prev = []; D.querySelectorAll('#hpLicks .lkHear.on').forEach(b => { b.classList.remove('on'); b.textContent = '▶ Hear'; }); }

  /* ---------- the licks you chose ---------- */
  const home = () => window.GuitarLabHome && window.GuitarLabHome.get();
  const chosen = () => (window.GuitarLabHome && window.GuitarLabHome.licks && window.GuitarLabHome.licks()) || [];
  function resolve(u, g) {
    const L = load(), Lk = L.find(x => x.id === u.id);
    if (!Lk || !g) return null;
    const f = fits(g.atoms, g.key, g.mode, u.id).find(x => x.i === u.i && x.z === u.z && x.d === u.d && x.k === (u.k || 0) && (u.m == null || x.m === u.m));
    return f || null;
  }
  /* called by ▶ Hear progression: the chosen licks over the chords; a lick that runs into bar 1 plays when Loop is on */
  function schedule(o) {
    stopPreview();
    const g = home(), out = [];
    if (!g || !C) return out;
    const n = g.atoms.length, stepS = o.bar / 16, total = n * 16;
    for (const u of chosen()) {
      const f = resolve(u, g);
      if (!f) continue;
      if (f.wrap && !o.loop) continue;
      lickNotes(f, stepS, step => o.start + (step >= total ? step - total : step) * stepS, out,
        step => step < total ? true : !!o.again);
    }
    return out;
  }

  /* called when the chords play as a fingerpicking pattern (Play it as): the chosen licks join the picked part as notes of
     the same guitar. While a lick plays, the thumb keeps the bass on the strings below it and the fingers play the lick, so
     the pattern's notes on the lick's strings and above give way for those beats. A lick running into bar 1 plays between
     two passes of the loop. */
  function forPicking(res) {
    const g = home();
    if (!g || !res || !Array.isArray(res.occ) || !Array.isArray(res.notes)) return 0;
    const n = g.atoms.length, used = chosen().map(u => resolve(u, g)).filter(Boolean);
    if (!used.length) return 0;
    const bl = res.barLen || 4, st = bl / 16, add = [], spans = [];
    const occAt = (i, p) => res.occ.find(o => o.i === i && o.p === p && !o.extra);
    let id = 0;
    for (const f of used) for (let p = 0; p < (res.passes || 1); p++) {
      const o0 = occAt(f.i, p);
      if (!o0) continue;
      if (f.wrap && !occAt((f.i + f.m - 1) % n, p + 1)) continue;
      const base = o0.t0 - f.i * bl, last = {}, mine = [];
      let a = Infinity, b = -Infinity, lo = 9;
      for (const e of f.cut.ev) {
        const t = base + (f.i * 16 + f.lead + e.at * f.z) * st, d = e.dur * f.z * st;
        for (const nt of e.notes) {
          const vs = 6 - nt.s, x = {}, note = { id: 'lk' + (id++), s: vs, f: nt.f + f.c, t: +t.toFixed(4), d: +Math.max(0.06, d).toFixed(4), v: nt.t === 'h' || nt.t === 'p' ? 0.66 : 0.8, x };
          const pv = last[vs];
          if (pv && (nt.t === 'h' || nt.t === 'p')) pv.x.leg = true;
          if (pv && nt.t === 's') pv.x.sl = 'legato';
          if (nt.b) { x.bend = nt.r ? 'br' : 'bend'; x.bamt = nt.b; }
          if (nt.v && nt.f + f.c > 0) x.vib = 1;
          last[vs] = note; mine.push(note);
          a = Math.min(a, t); b = Math.max(b, t + d); lo = Math.min(lo, vs);
        }
      }
      if (!mine.length) continue;
      add.push(...mine); spans.push([a - 0.01, b, lo]);
    }
    if (!add.length) return 0;
    res.notes = res.notes.filter(x => !spans.some(([a, b, lo]) => x.t >= a && x.t < b && x.s >= lo)).concat(add);
    return add.length;
  }

  /* ---------- tab in your key ---------- */
  const NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const SHARP = { 2: 1, 4: 1, 6: 1, 7: 1, 9: 1, 11: 1 };
  const NM = (pc, key) => (SHARP[key] && [1, 3, 6, 8, 10].includes(pc) ? ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] : NAMES)[pc];
  function chordName(a, key) { const Q = P.qualities[a.q]; return NM(mod(key + a.r), key) + (Q ? Q[0] : ''); }
  function tabOf(f, g) {
    const W = 3, n = g.atoms.length, bars = [];
    for (let k = 0; k < f.m; k++) bars.push({ atom: g.atoms[(f.i + k) % n], lines: [0, 1, 2, 3, 4, 5].map(() => Array(16 * W).fill('-')) });
    const put = (s, step, tok) => {
      const b = Math.floor(step / 16 + EPS) - f.i, col = Math.round(step - (f.i + b) * 16);
      if (b < 0 || b >= bars.length || col > 15) return;
      const ln = bars[b].lines[s - 1];
      for (let j = 0; j < tok.length && col * W + j < ln.length; j++) ln[col * W + j] = tok[j];
    };
    for (const e of f.cut.ev) {
      const step = f.i * 16 + f.lead + e.at * f.z;
      for (const n2 of e.notes) {
        const fr = n2.f + f.c, from = n2.from != null ? n2.from + f.c : null;
        let tok = (n2.t === 'h' ? 'h' : n2.t === 'p' ? 'p' : n2.t === 's' ? (from != null && from > fr ? '\\' : '/') : '') + fr + (n2.b ? 'b' : '') + (n2.v ? '~' : '');
        if (tok.length > W && n2.v) tok = tok.replace('~', '');
        put(n2.s, step, tok.slice(0, W));
      }
    }
    const SN = ['e', 'B', 'G', 'D', 'A', 'E'];
    return bars.map(b => {
      const head = P.label(b.atom, 'numbers') + ' · ' + chordName(b.atom, g.key);
      return '<div class="lkBar"><div class="lkBarHead">' + esc(head) + '</div><pre class="lkTab">' + b.lines.map((l, s) => SN[s] + '|' + l.join('') + '|').join('\n') + '</pre></div>';
    }).join('');
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const firstLine = s => { const m = /^(.+?[.!?])(\s|$)/.exec(s); return m ? m[1] : s; };

  /* ---------- the panel ---------- */
  let shown = {}, openTab = {}, panel = null;
  const status = m => { const s = $('hpStatus'); if (s) s.textContent = m; };
  function mount() {
    if (panel && D.contains(panel)) return panel;
    const host = $('hpGenerator');
    if (!host) return null;
    const anchor = $('hpPick') || host.querySelector('.hpListen');
    if (!anchor) return null;
    panel = D.createElement('details');
    panel.className = 'mfDetail lkDetail'; panel.id = 'hpLicks';
    panel.innerHTML = '<summary><span>Licks over the changes <small>Licks from the Lick library that fit these exact chord changes, moved to your key. Use one, and ▶ Hear progression plays it over your chords.</small></span><span class="lkCount" id="hpLickCount"></span></summary><div class="mfDetailBody" id="hpLickBody"></div>';
    anchor.after(panel);
    panel.addEventListener('toggle', () => { if (panel.open) render(); });
    panel.addEventListener('click', onClick);
    return panel;
  }
  const keyOfFit = f => KEYS.find(k => k[1] === mod(f.Lk.kpc + f.T))[0];
  const sameFit = (u, f) => u.id === f.Lk.id && u.i === f.i && u.z === f.z && u.d === f.d && (u.k || 0) === f.k && (u.m == null || u.m === f.m);
  let groups = new Map(), lastSig = '';
  const changeTxt = (i, n) => 'Bar ' + (i + 1) + ' → ' + ((i + 1) % n + 1) + (i + 1 >= n ? ' (back to the top)' : '');
  function render() {
    const p = mount(); if (!p) return;
    const g = home(), body = $('hpLickBody'), cnt = $('hpLickCount');
    if (!g || !g.atoms || g.atoms.length < 2) { cnt.textContent = ''; body.innerHTML = '<p class="micro">Make a progression of two chords or more, and the licks that fit its changes appear here.</p>'; return; }
    const all = fits(g.atoms, g.key, g.mode), n = g.atoms.length, use = chosen(), loop = !!($('hpLoop') || {}).checked;
    const sig = JSON.stringify([g.atoms.map(a => [a.r, a.q]), g.key]);
    if (sig !== lastSig) { lastSig = sig; shown = {}; openTab = {}; }
    groups = new Map();
    for (let i = 0; i < n; i++) {
      const list = all.filter(f => f.i === i && (f.m === 2 || (f.cut.whole && !f.wrap)));
      if (list.length) groups.set(i, list);
    }
    const listed = [...groups.values()].flat();
    const licks = new Set(listed.map(f => f.Lk.id)).size;
    cnt.textContent = !LIB ? '' : licks ? licks + (licks === 1 ? ' lick' : ' licks') : 'none yet';
    if (!p.open) return;
    if (!LIB) { body.innerHTML = '<p class="micro">' + esc(why || 'Loading the Lick library…') + '</p>'; return; }
    let h = '';
    const live = use.map(u => ({ u, f: resolve(u, g) }));
    if (live.length) {
      h += '<div class="lkUsing"><b>Playing over your chords</b>' + live.map(({ u, f }, k) => {
        const L = (LIB || []).find(x => x.id === u.id);
        return '<div class="lkUseRow"><span>' + esc(L ? L.name : u.id) + ' · ' + (f ? barsTxt(f, n) + (f.wrap && !loop ? ' (plays when Loop is on)' : '') : 'no longer fits these chords, so it is skipped') + '</span><button type="button" class="btn small" data-lkdrop="' + k + '">Remove</button></div>';
      }).join('') + (window.GuitarLabHome.isPicking() ? '<p class="micro">With a fingerpicking pattern, the thumb keeps the bass under each lick and the fingers play the lick; a lick into bar 1 plays between two passes of the loop.</p>' : '') + '</div>';
    }
    if (!listed.length) {
      h += '<p class="micro">No lick in the library moves the way these chords do yet. Licks fit when their own chords make the same moves (same root steps, the same kind of chord). Try ↻ Swap on a chord, or another progression; the library grows every night.</p>';
      body.innerHTML = h; return;
    }
    h += '<p class="micro"><b>Written for these chords</b>: the lick as the library has it, in your key. <b>Same moves</b>: a lick written over the same chord moves from another degree, moved onto yours.</p>';
    /* one group per chord change, in the order they come: licks over that change, and whole licks that start there and
       carry on over the next chords too */
    for (const k of groups.keys()) {
      const list = groups.get(k), f0 = list[0], lim = shown[k] || 2;
      h += '<div class="lkGroup"><h4>' + esc(changeTxt(f0.i, n)) + ' <span>' + esc(P.label(g.atoms[f0.i], 'numbers') + ' → ' + P.label(g.atoms[(f0.i + 1) % n], 'numbers')) + '</span></h4>';
      list.slice(0, lim).forEach((f, j) => {
        const on = use.some(u => sameFit(u, f)), tk = k + '|' + j, Lk = f.Lk;
        const fr = span(f);
        h += '<div class="lkCard' + (on ? ' isUsed' : '') + '"><div class="lkTop"><b>' + esc(Lk.name) + '</b><span class="lkMeta">' + esc(LV[Lk.lvl] || '') + ' · ' + (f.exact ? 'Written for these chords' : 'Same moves') + (f.cut.whole ? '' : ' · part of the lick') + (f.z === 2 ? ' · half speed' : '') + ' · frets ' + fr + '</span></div>'
          + '<p>' + (f.m > 2 ? 'Carries on over ' + esc(barsTxt(f, n).replace(/^Bars/, 'bars')) + ': ' + esc(movesTxt(f, g)) + '. ' : '') + (f.cut.whole ? '' : 'Its ' + f.cut.segs.map(c => c.lab).join(' → ') + ' part. ') + esc(firstLine(Lk.desc)) + (f.lead > 0 ? ' Starts ' + leadTxt(f.lead) + ' before the change.' : '') + '</p>'
          + '<div class="lkActs"><button type="button" class="btn small lkHear" data-lkhear="' + tk + '">▶ Hear</button>'
          + '<button type="button" class="btn small' + (on ? ' primary' : '') + '" data-lkuse="' + tk + '" aria-pressed="' + on + '">' + (on ? '✓ Using it' : 'Use it') + '</button>'
          + '<button type="button" class="btn small" data-lktab="' + tk + '" aria-expanded="' + !!openTab[tk] + '">' + (openTab[tk] ? 'Hide tab' : 'Tab') + '</button>'
          + '<button type="button" class="btn small" data-lkopen="' + tk + '">Open in Lick library</button></div>'
          + (openTab[tk] ? '<div class="lkTabs">' + tabOf(f, g) + '</div>' : '') + '</div>';
      });
      if (list.length > lim) h += '<button type="button" class="btn small lkMore" data-lkmore="' + k + '">' + Math.min(5, list.length - lim) + ' more of ' + (list.length - lim) + '</button>';
      h += '</div>';
    }
    body.innerHTML = h;
  }
  const span = f => { const fs = f.cut.ev.flatMap(e => e.notes.map(n => n.f + f.c)); const a = Math.min(...fs), b = Math.max(...fs); return a + (b > a ? '–' + b : ''); };
  const leadTxt = st => st === 4 ? 'a beat' : st === 8 ? 'two beats' : st === 12 ? 'three beats' : st === 2 ? 'an 8th' : st + ' 16ths';
  function barsTxt(f, n) {
    const b = k => ((f.i + k) % n) + 1;
    return f.m === 2 ? 'Bar ' + b(0) + ' → ' + b(1) + (f.wrap ? ' (back to the top)' : '') : 'Bars ' + b(0) + '–' + b(f.m - 1) + (f.wrap ? ' (round the loop)' : '');
  }
  function movesTxt(f, g) { const n = g.atoms.length; return Array.from({ length: f.m }, (_, k) => P.label(g.atoms[(f.i + k) % n], 'numbers')).join(' → '); }
  function fitOf(tk) { const [i, j] = tk.split('|').map(Number); return (groups.get(i) || [])[j]; }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    const ds = b.dataset;
    if (ds.lkmore != null) { shown[ds.lkmore] = (shown[ds.lkmore] || 2) + 5; render(); return; }
    if (ds.lkdrop != null) { const l = chosen().slice(); l.splice(+ds.lkdrop, 1); keep(l); status('Removed. Your chords play on their own there again.'); render(); return; }
    const tk = ds.lkhear || ds.lkuse || ds.lktab || ds.lkopen; if (tk == null) return;
    const f = fitOf(tk); if (!f) return;
    if (ds.lkhear != null) { preview(f, b); status('Hearing ' + f.Lk.name + ' over ' + movesTxt(f, home()) + '.'); return; }
    if (ds.lktab != null) { openTab[tk] = !openTab[tk]; render(); return; }
    if (ds.lkopen != null) { openInLibrary(f); return; }
    if (ds.lkuse != null) {
      const g = home(), total = g.atoms.length * 16, l = chosen().slice(), at = l.findIndex(u => sameFit(u, f));
      if (at >= 0) { l.splice(at, 1); keep(l); status(f.Lk.name + ' removed.'); render(); return; }
      /* one lick at a time over any bar: a lick that overlaps this one gives way */
      const r = x => { const a = x.i * 16 + x.lead, b2 = a + x.cut.len * x.z; return [a, b2]; };
      const [a1, b1] = r(f), gone = [];
      const kept = l.filter(u => { const x = resolve(u, g); if (!x) return true; const [a2, b2] = r(x); const hit = (s1, e1, s2, e2) => s1 < e2 - EPS && s2 < e1 - EPS; const o = hit(a1, b1, a2, b2) || hit(a1, b1, a2 + total, b2 + total) || hit(a1 + total, b1 + total, a2, b2); if (o) gone.push(x.Lk.name); return !o; });
      kept.push({ id: f.Lk.id, i: f.i, z: f.z, d: f.d, k: f.k, m: f.m });
      keep(kept);
      status('Using ' + f.Lk.name + ' over ' + barsTxt(f, g.atoms.length).toLowerCase() + (gone.length ? ' (in place of ' + gone.join(', ') + ')' : '') + '. Press ▶ Hear progression' + (f.wrap && !($('hpLoop') || {}).checked ? ' with Loop on' : '') + ' to hear it over your chords.');
      render();
    }
  }
  function keep(l) { if (window.GuitarLabHome && window.GuitarLabHome.keepLicks) window.GuitarLabHome.keepLicks(l); }
  function openInLibrary(f) {
    stopPreview();
    const key = keyOfFit(f), go = window.GuitarLabStudio && window.GuitarLabStudio.navigate;
    if (go) go('licks'); else { const n = D.querySelector('#lab nav button[data-tab="licks"]'); if (n) n.click(); }
    if (window.GuitarLabApps) window.GuitarLabApps.ensure('licks').then(fr => { try { fr && fr.contentWindow.__glLick && fr.contentWindow.__glLick(f.Lk.id, key); } catch (e) { /* page not ready */ } });
  }

  function refresh() { try { render(); } catch (e) { /* the generator keeps working without licks */ } }
  window.GuitarLabProgLicks = { refresh, schedule, stopPreview, forPicking };
  window.GuitarLabLicks = { load, fits, place, tabOf };
  D.addEventListener('click', e => { if (e.target.closest && e.target.closest('#stop-all')) stopPreview(); }, true);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', refresh); else refresh();
  window.addEventListener('load', refresh);
  const lp = $('hpLoop'); if (lp) lp.addEventListener('change', refresh);
})();
