  /* ---------- Random melody (21 Dec 2026, Maddie) ----------
     The board makes a melody of 2 to 8 notes and plays it without saying what
     it is: you work it out by ear (hum it, find it on the pads), then Reveal.
     It is for getting out of habits, so every new melody leans toward the
     moves you have heard least: each step from one degree to another, up or
     down, is counted (kept with your Soundboard settings), and the rarer a
     move, the likelier it comes next. Starts lean the same way. Notes stay
     within a 9th of each other so the melody is easy to hum, and with All 12
     on the in-between notes join in. */
  const RAND_IV = ['unison', 'm2', 'M2', 'm3', 'M3', 'P4', 'tritone', 'P5', 'm6', 'M6', 'm7', 'M7', 'octave'];
  function randNotes() {
    const P = S.snd;
    const all = P.chrom
      ? chromRows(P.padKey, P.binst).flatMap(r => r.up.concat(r.down)).filter(Boolean)
      : padRows(P.padKey, P.binst).flat().filter(Boolean);
    return all.map(n => ({ midi: n.midi, label: n.label, name: n.name, oct: n.oct })).sort((a, b) => a.midi - b.midi);
  }
  const randMove = (a, b) => a.label + (b.midi > a.midi ? '↑' : '↓') + b.label;
  function randPick(list, weight) {
    const w = list.map(weight), tot = w.reduce((s, x) => s + x, 0);
    let r = Math.random() * tot;
    for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function randMake(all, len) {
    const P = S.snd, cov = P.rCov;
    const mid = (all[0].midi + all[all.length - 1].midi) / 2;
    let starts = P.rFrom1 ? all.filter(n => n.label === '1') : all;
    const near = starts.filter(n => Math.abs(n.midi - mid) <= 9);
    if (near.length) starts = near;
    const out = [randPick(starts, n => 1 / (1 + (cov['@' + n.label] || 0)))];
    while (out.length < len) {
      const prev = out[out.length - 1], lo = Math.min(...out.map(n => n.midi)), hi = Math.max(...out.map(n => n.midi));
      // another degree, at most an octave away, and the whole melody inside a 9th (14 semitones)
      const cand = all.filter(n => n.label !== prev.label && Math.abs(n.midi - prev.midi) <= 12
        && Math.max(hi, n.midi) - Math.min(lo, n.midi) <= 14);
      if (!cand.length) break;
      out.push(randPick(cand, n => {
        const leap = Math.abs(n.midi - prev.midi);
        return (1 / (1 + (cov[randMove(prev, n)] || 0)) ** 1.5) * (leap > 9 ? 0.6 : 1);
      }));
    }
    return out;
  }
  function newRand() {
    const P = S.snd;
    const all = randNotes();
    if (all.length < 4) return;
    if (!P.rCov || typeof P.rCov !== 'object') P.rCov = {};
    const was = P.rand && P.rand.notes ? P.rand.notes.map(n => n.midi).join() : '';
    let notes = randMake(all, P.rLen);
    for (let t = 0; t < 6 && notes.map(n => n.midi).join() === was; t++) notes = randMake(all, P.rLen);
    // count what you are about to hear: the start and every move
    P.rCov['@' + notes[0].label] = (P.rCov['@' + notes[0].label] || 0) + 1;
    for (let k = 1; k < notes.length; k++) { const m = randMove(notes[k - 1], notes[k]); P.rCov[m] = (P.rCov[m] || 0) + 1; }
    P.rand = { key: P.pmode + P.ppc + P.binst + (P.chrom ? 'c' : ''), notes, shown: false, n: ((P.rand && P.rand.n) || 0) + 1 };
    sndSave();
    renderRand();
    playRand(false);
  }
  function playRand(show) {
    const P = S.snd, r = P.rand;
    if (!r) return;
    if (P.playing) padStopBack();
    Sound.hush();
    const gap = 0.62, lead = 0.12;
    playSpec({ parts: r.notes.map(n => [n.midi]), gap, mono: true, inst: P.binst }, { lead, tag: 'note', vol: P.vEcho });
    if (show) r.notes.forEach((n, k) => setTimeout(() => padLight(n.midi, 340), (lead + k * gap) * 1000));
  }
  function playRandOne() {
    // the 1 of the key nearest the melody, as a reference
    const P = S.snd, r = P.rand;
    if (!r) return;
    const ones = randNotes().filter(n => n.label === '1');
    if (!ones.length) return;
    const c = r.notes.reduce((s, n) => s + n.midi, 0) / r.notes.length;
    const one = ones.reduce((b, n) => (Math.abs(n.midi - c) < Math.abs(b.midi - c) ? n : b));
    if (P.playing) padStopBack();
    Sound.hush();
    playSpec({ parts: [[one.midi]], gap: 0.6, mono: true, inst: P.binst }, { lead: 0.08, tag: 'note', vol: P.vEcho });
    padLight(one.midi, 600);
  }
  function randHeard() {
    // moves heard out of every move between two different degrees on the board, up or down
    const P = S.snd, labels = [...new Set(randNotes().map(n => n.label))], cov = P.rCov || {};
    let n = 0;
    labels.forEach(a => labels.forEach(b => { if (a !== b) { if (cov[a + '↑' + b]) n++; if (cov[a + '↓' + b]) n++; } }));
    return { n, of: labels.length * (labels.length - 1) * 2 };
  }
  function renderRand() {
    const P = S.snd, box = $('#padRandBox'), r = P.rand;
    $('#padRand').setAttribute('aria-pressed', String(!!r));
    box.hidden = !r;
    box.innerHTML = '';
    if (!r) return;
    const head = el('div', 'echo-head');
    const main = el('div', 'echo-main');
    main.append(el('p', 'echo-title', r.shown ? 'Random melody' : 'What did you hear?'),
      el('p', 'echo-sub', r.shown
        ? 'Each note with its degree, and the move from the note before.'
        : `${r.notes.length} notes. Hum them back, find them on the pads, then Reveal.`));
    const h = randHeard();
    const score = el('span', 'echo-score rand-heard', `${h.n}/${h.of}`);
    score.title = 'Moves heard: each step from one degree to another, up or down';
    const close = button('btn text echo-close', '✕', () => { P.rand = null; renderRand(); });
    close.setAttribute('aria-label', 'Close Random melody');
    head.append(main, score, close);
    const slots = el('div', 'echo-slots rand-slots');
    r.notes.forEach((n, k) => {
      const s = el('div', 'echo-slot' + (r.shown ? ' rand-shown' : ''));
      if (r.shown) {
        const iv = k ? Math.abs(n.midi - r.notes[k - 1].midi) : -1;
        s.append(el('span', 'echo-deg', n.label), el('span', 'echo-name', n.name + n.oct),
          el('span', 'rand-iv', k ? (n.midi > r.notes[k - 1].midi ? '↑ ' : '↓ ') + RAND_IV[iv] : 'start'));
      } else s.append(el('span', 'echo-dot', '?'));
      slots.append(s);
    });
    const btns = el('div', 'echo-btns rand-btns');
    btns.append(button('btn text', '► Again', () => playRand(r.shown)));
    btns.append(button('btn text', 'Hear the 1', playRandOne));
    btns.append(button('btn text', r.shown ? 'Hide' : 'Reveal', () => { r.shown = !r.shown; renderRand(); if (r.shown) playRand(true); }));
    btns.append(button('btn primary echo-next', 'Next', newRand));
    const opts = el('div', 'rand-opts');
    const len = el('div', 'seg echo-len rand-len');
    len.setAttribute('role', 'group');
    len.setAttribute('aria-label', 'Notes in each melody');
    [2, 3, 4, 5, 6, 7, 8].forEach(k => {
      const b = button(null, String(k), () => { P.rLen = k; sndSave(); newRand(); });
      b.setAttribute('aria-pressed', String(P.rLen === k));
      len.append(b);
    });
    const from1 = button('tool-toggle rand-from1', 'Start on the 1', () => { P.rFrom1 = !P.rFrom1; sndSave(); newRand(); });
    from1.setAttribute('aria-pressed', String(!!P.rFrom1));
    opts.append(len, from1);
    const note = el('p', 'rand-note', `Moves you have heard least come up most: ${h.n} of the ${h.of} moves between degrees heard so far${P.chrom ? ' (All 12 is on)' : ''}.`);
    box.append(head, slots, btns, opts, note);
  }

