  /* ================= Melody checker =================
     The Sing test hangs every note off a root you can hear. This one takes
     the root away: a few random degrees (2 4 3, 5 6 7, 5 6 7 1 4), nothing
     sounded first, and you sing them. The first note you hold becomes the
     key: it is whichever degree it is meant to be, and every later note is
     marked against it, so what is graded is the moves between notes.

     Each note is marked the way the Sing test marks one (the same mic, the
     same median of five estimates, held in tune for 0.4 s), but the target
     comes from what you actually sang: by default each note is measured from
     the note before it (Judge each note: From the note before), so one
     sharp note does not fail every note after it; From your first note
     holds the whole melody to the key your first note set. Any octave counts,
     as in the Sing test.

     Options: which degrees, how many notes, whether the first note is always
     1, whether you hear the first note (otherwise nothing at all plays), how
     far the leaps go (nearest way, or either way up to an octave), and the
     meter. A tally keeps how often each move (up or down, and how far) came
     out in tune. */
  const MC_STORE = 'ear.melody.v1';
  const MC_SHORT = ['unison', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', '8ve'];
  const MC_LONG = ['the same note', 'a half step', 'a whole step', 'a minor 3rd', 'a major 3rd', 'a perfect 4th', 'a tritone',
    'a perfect 5th', 'a minor 6th', 'a major 6th', 'a minor 7th', 'a major 7th', 'an octave'];
  const MC_REG = { low: 50, mid: 55, high: 60 };
  const MC_FREE_DRIFT = 0.4;      // semitones: a first note that wanders further than this starts again
  const MC_GAP = 0.75;
  const mcMod = n => ((n % 12) + 12) % 12;
  const mcDefaults = () => ({ pool: [0, 2, 4, 5, 7, 9, 11], len: 3, first: 'any', start: 'free', leaps: 'near', judge: 'step',
    reg: 'mid', moves: true, meter: true, speed: 'smooth', autoNext: false });
  let MC = null;
  function mcLoad() {
    const o = mcDefaults();
    let tally = {}, mode = 'root';
    try {
      const v = JSON.parse(localStorage.getItem(MC_STORE) || 'null');
      if (v && v.o) {
        const x = v.o;
        if (Array.isArray(x.pool)) { const p = [...new Set(x.pool.filter(n => Number.isInteger(n) && n >= 0 && n < 12))].sort((a, b) => a - b); if (p.length >= 2) o.pool = p; }
        if (Number.isInteger(x.len) && x.len >= 2 && x.len <= 8) o.len = x.len;
        if (['any', 'one'].includes(x.first)) o.first = x.first;
        if (['free', 'given'].includes(x.start)) o.start = x.start;
        if (['near', 'wide'].includes(x.leaps)) o.leaps = x.leaps;
        if (['step', 'first'].includes(x.judge)) o.judge = x.judge;
        if (MC_REG[x.reg]) o.reg = x.reg;
        if (ST_TAU[x.speed]) o.speed = x.speed;
        ['moves', 'meter', 'autoNext'].forEach(k => { if (typeof x[k] === 'boolean') o[k] = x[k]; });
      }
      if (v && v.tally && typeof v.tally === 'object') tally = v.tally;
      if (v && (v.mode === 'melody' || v.mode === 'root')) mode = v.mode;
    } catch (e) { /* defaults */ }
    return { o, tally, mode };
  }
  function mcSave() {
    try { localStorage.setItem(MC_STORE, JSON.stringify({ o: MC.o, tally: MC.tally, mode: MC.mode })); } catch (e) { /* fine */ }
  }
  function mcInit() {
    if (MC) return;
    const { o, tally, mode } = mcLoad();
    MC = { o, tally, mode, q: null, score: { n: 0, ok: 0, streak: 0 }, last: '', lv: null, take: null, count: 0 };
  }
  function singMode() { mcInit(); return MC.mode; }

  /* ---------- a melody ---------- */
  function mcPick() {
    const o = MC.o, pool = o.pool.length >= 2 ? o.pool : [0, 2, 4, 5, 7, 9, 11];
    let best = null;
    for (let t = 0; t < 60; t++) {
      const degs = o.first === 'one' && pool.includes(0) ? [0] : [];
      while (degs.length < o.len) {
        const prev = degs.length ? degs[degs.length - 1] : null;
        const opts = pool.filter(r => r !== prev);
        degs.push(opts[Math.floor(Math.random() * opts.length)]);
      }
      const pos = [0];
      for (let i = 1; i < degs.length; i++) {
        const up = mcMod(degs[i] - degs[i - 1]), down = up - 12;
        const step = o.leaps === 'near' ? (up <= 6 ? up : down) : (Math.random() < 0.5 ? up : down);
        pos.push(pos[i - 1] + step);
      }
      const span = Math.max(...pos) - Math.min(...pos);
      best = { degs, pos };
      if (span > 14) continue;
      if (degs.join() === MC.last && t < 59) continue;
      return best;
    }
    return best;
  }
  function mcNext() {
    mcInit();
    mcStopMic(true);
    if (MC.take) { try { URL.revokeObjectURL(MC.take); } catch (e) { /* fine */ } MC.take = null; }
    clearTimeout(MC.autoTimer);
    const { degs, pos } = mcPick();
    MC.last = degs.join();
    // A hidden key, only for the first note you can ask to hear and for Check without mic.
    const rootPc = Math.floor(Math.random() * 12);
    const lo = Math.min(...pos), hi = Math.max(...pos), want = MC_REG[MC.o.reg] - (lo + hi) / 2;
    let f0 = Math.round(want);
    while (mcMod(f0) !== mcMod(rootPc + degs[0])) f0 += (mcMod(rootPc + degs[0] - f0) <= 6 ? 1 : -1);
    const midis = pos.map(p => f0 + p);
    MC.count++;
    MC.q = { degs, pos, midis, rootPc, step: 0, phase: 'ask', done: degs.map(() => null), seen: degs.map(() => []),
      sung: [], cents: [], result: null, self: null };
    $('#mcFeedback').hidden = true;
    $('#mcMicNote').hidden = true;
    mcRender();
  }

  /* What note i should be, in sung pitch: null for a free first note. */
  function mcTarget(i) {
    const q = MC.q;
    if (!q) return null;
    if (i === 0) return MC.o.start === 'given' ? q.midis[0] : null;
    if (MC.o.judge === 'first' && q.sung[0] != null) return q.sung[0] + q.pos[i] - q.pos[0];
    if (q.sung[i - 1] != null) return q.sung[i - 1] + q.pos[i] - q.pos[i - 1];
    return q.midis[i];
  }
  // Where 1 sits for this melody: from the first note you sang, or the hidden key.
  function mcRootMidi() {
    const q = MC.q;
    if (!q) return null;
    const a = q.sung[0] != null ? q.sung[0] : q.midis[0];
    return a - q.degs[0];
  }

  /* ---------- rendering ---------- */
  function mcRenderModes() {
    const m = singMode();
    document.querySelectorAll('#singModes [data-smode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.smode === m)));
    $('#stPane').hidden = m === 'melody';
    $('#mcPane').hidden = m !== 'melody';
  }
  function mcMoveText(semis) {
    const a = Math.abs(semis);
    return (semis > 0 ? '↑ ' : semis < 0 ? '↓ ' : '') + (MC_SHORT[a] || a + ' st');
  }
  function mcRender() {
    const q = MC.q;
    if (!q) return;
    const o = MC.o;
    $('#mcTitle').textContent = o.start === 'given' ? 'You hear the first note only' : 'No root, nothing played';
    $('#mcFirst').hidden = o.start !== 'given';
    $('#mcDrill').textContent = `Melody · ${q.degs.length} notes`;
    $('#mcCount').textContent = `Melody ${MC.count}` + (q.phase === 'listen' ? ` · note ${Math.min(q.step + 1, q.degs.length)} of ${q.degs.length}` : '');
    $('#mcScore').textContent = MC.score.n ? `${MC.score.ok}/${MC.score.n}${MC.score.streak > 1 ? ` · streak ${MC.score.streak}` : ''}` : '';
    mcRenderTarget();
    const first = CHROM_LAB[q.degs[0]];
    $('#mcSub').textContent = q.phase === 'listen' && q.step === 0 && o.start === 'free'
      ? `Sing any comfortable note and hold it: that note is your ${first}.`
      : o.start === 'free'
        ? `No root. Start anywhere: your first note is the ${first}, and each move is measured from there.`
        : `Hear the first note (the ${first}), then sing all ${q.degs.length}, holding each one.`;
    const listening = q.phase === 'listen';
    const mic = $('#mcMic');
    mic.classList.toggle('on', listening);
    mic.textContent = listening ? (MC.holding ? 'Singing… let go' : '■ Done') : '🎤 Sing';
    mic.disabled = q.phase === 'done';
    $('#mcCheck').hidden = q.phase !== 'ask';
    $('#mcSkip').hidden = q.phase === 'done';
    $('#mcMeter').hidden = !(o.meter && (listening || (q.phase === 'done' && q.result && q.result.mic)));
  }
  function mcRenderTarget() {
    const q = MC.q, box = $('#mcTarget');
    box.innerHTML = '';
    box.classList.toggle('long', q.degs.length > 5);
    box.setAttribute('aria-label', 'Sing ' + q.degs.map(r => sndSpoken(CHROM_LAB[r])).join(', then '));
    q.degs.forEach((r, i) => {
      if (i) {
        const mv = el('span', 'mc-move');
        const semis = q.pos[i] - q.pos[i - 1];
        if (MC.o.moves || q.phase === 'done') { mv.append(el('b', null, semis > 0 ? '↑' : '↓'), el('small', null, MC_SHORT[Math.abs(semis)])); }
        else mv.append(el('b', null, '→'));
        box.append(mv);
      }
      const done = q.done[i];
      const c = el('span', 'st-chip mc-chip' + (done === true ? ' ok' : done === false ? ' miss' : '')
        + (q.phase === 'listen' && i === q.step ? ' now' : ''));
      c.dataset.i = String(i);
      const sub = i === 0 ? (MC.o.start === 'free' ? 'any pitch' : 'start') : (q.phase === 'done' && q.result && q.result.steps[i] && q.result.steps[i].c != null ? mcCentsShort(q.result.steps[i].c) : '');
      c.append(el('span', 'st-chip-hold'), el('span', 'st-chip-deg', CHROM_LAB[r]), el('span', 'st-chip-sub', sub || ' '));
      box.append(c);
    });
  }
  const mcCentsShort = c => { const v = Math.round(c); return v === 0 ? 'dead on' : (v > 0 ? '+' : '−') + Math.abs(v) + '¢'; };
  const mcCents = c => { const v = Math.round(c); return v === 0 ? 'dead on' : `${Math.abs(v)}¢ ${v > 0 ? 'sharp' : 'flat'}`; };

  /* ---------- the meter ---------- */
  function mcDraw() {
    const lv = MC.lv, cv = $('#mcCanvas'), q = MC.q;
    if (!cv || !lv || !q || $('#mcMeter').hidden) return;
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    const C = lv.colors || (lv.colors = stColors());
    const step = Math.min(q.step, q.degs.length - 1), free = mcTarget(step) == null;
    const tol = free ? MC_FREE_DRIFT * 100 : S.settings.singTol, barW = 46, plotW = W - barW - 10;
    x.fillStyle = C.goodT;
    x.fillRect(0, stY(tol, H), W, stY(-tol, H) - stY(tol, H));
    x.strokeStyle = C.good; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke();
    x.setLineDash([3, 4]); x.strokeStyle = C.hair; x.lineWidth = 1;
    [100, -100, 50, -50].forEach(c => { x.beginPath(); x.moveTo(0, stY(c, H)); x.lineTo(plotW, stY(c, H)); x.stroke(); });
    x.setLineDash([]);
    x.font = '600 11px GLHelvetica, Helvetica, Arial, sans-serif';
    x.fillStyle = C.ink3;
    x.textBaseline = 'middle';
    if (free) x.fillText('Hold any note steady', 4, stY(100, H) - 7);
    else {
      const d = q.degs[step];
      x.fillText(`${CHROM_LAB[mcMod(d + 1)]} ↑`, 4, stY(100, H) - 7);
      x.fillText(`${CHROM_LAB[mcMod(d - 1)]} ↓`, 4, stY(-100, H) + 8);
    }
    x.fillText('+50¢', plotW - 32, stY(50, H) - 6);
    x.fillText('−50¢', plotW - 32, stY(-50, H) + 7);
    const now = performance.now(), span = 6000;
    let prev = null;
    x.lineWidth = 2.5; x.lineCap = 'round';
    lv.trace.forEach(p => {
      const px = plotW - ((now - p.t) / span) * plotW;
      if (px < 0 || p.e == null) { prev = null; return; }
      const py = stY(p.e, H);
      if (prev && !p.cut) {
        const a = Math.abs(p.e);
        x.strokeStyle = a <= tol ? C.good : a <= 100 ? C.warn : C.bad;
        x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(px, py); x.stroke();
      }
      prev = [px, py];
    });
    const bx = W - barW;
    x.fillStyle = C.hair;
    x.beginPath(); x.roundRect ? x.roundRect(bx + 14, 6, 18, H - 12, 9) : x.rect(bx + 14, 6, 18, H - 12); x.fill();
    const e = mcErr(lv.disp);
    if (e != null && lv.alpha > 0.02) {
      const y = stY(e, H), a = Math.abs(e);
      x.globalAlpha = lv.alpha;
      x.fillStyle = a <= tol ? C.good : a <= 100 ? C.warn : C.bad;
      x.beginPath(); x.roundRect ? x.roundRect(bx + 4, y - 5, barW - 8, 10, 5) : x.rect(bx + 4, y - 5, barW - 8, 10); x.fill();
      x.globalAlpha = 1;
    }
  }
  // How far a pitch is from what this note should be, in cents (null: nothing to say yet).
  function mcErr(m) {
    const q = MC.q, lv = MC.lv;
    if (m == null || !q) return null;
    const step = Math.min(q.step, q.degs.length - 1), t = mcTarget(step);
    if (t == null) return lv && lv.ref != null ? (m - lv.ref) * 100 : 0;
    return stWrap((m - t) * 100);
  }
  function mcLoop() {
    const lv = MC && MC.lv;
    if (!lv) return;
    const now = performance.now(), dt = Math.min(0.1, (now - lv.lastFrame) / 1000);
    lv.lastFrame = now;
    const voiced = lv.cur != null && now - lv.lastVoiced < 160;
    if (voiced) {
      if (lv.disp == null || lv.fresh) { lv.disp = lv.cur; lv.fresh = false; }
      else {
        const d = lv.cur - lv.disp, k = Math.round(d / 12);
        if (k && Math.abs(d - 12 * k) < 1.5) lv.disp += 12 * k;
        if (Math.abs(lv.cur - lv.disp) > ST_LEAP) lv.disp = lv.cur;
      }
      lv.disp += (lv.cur - lv.disp) * (1 - Math.exp(-dt / ST_TAU[MC.o.speed]));
      lv.alpha = Math.min(1, lv.alpha + dt * 6);
    } else lv.alpha = Math.max(0, lv.alpha - dt * 2.5);
    const q = MC.q;
    if (q) {
      lv.trace.push({ t: now, e: voiced ? mcErr(lv.disp) : null, cut: lv.stepCut });
      lv.stepCut = false;
      while (lv.trace.length && now - lv.trace[0].t > 6500) lv.trace.shift();
    }
    if (voiced && lv.disp != null && now - (lv.readAt || 0) > 120 && q) {
      lv.readAt = now;
      const r = $('#mcRead');
      if (r) {
        const step = Math.min(q.step, q.degs.length - 1), t = mcTarget(step);
        r.innerHTML = '';
        if (t == null) {
          const steady = lv.ref != null && Math.abs(lv.disp - lv.ref) <= MC_FREE_DRIFT;
          r.append(el('b', null, CHROM_LAB[q.degs[0]]), document.createTextNode(steady ? ' · steady · hold it' : ' · settle on one note'));
        } else {
          const R = mcRootMidi(), relF = lv.disp - R, near = Math.round(relF), rel = mcMod(near), c = Math.round((relF - near) * 100);
          const e = mcErr(lv.disp), tol = S.settings.singTol;
          r.append(el('b', null, CHROM_LAB[rel]), document.createTextNode(` · ${c === 0 ? 'in tune' : `${Math.abs(c)}¢ ${c > 0 ? 'sharp' : 'flat'}`}`
            + (Math.abs(e) <= tol ? ' · hold it' : ` · go ${e < 0 ? 'higher' : 'lower'}`)));
        }
      }
    }
    mcDraw();
    if (lv.running || lv.alpha > 0.02) lv.raf = requestAnimationFrame(mcLoop);
    else lv.raf = 0;
  }

  /* ---------- listening ---------- */
  function mcFrame(f) {
    const q = MC && MC.q, lv = MC && MC.lv;
    if (!q || q.phase !== 'listen' || !lv) return;
    const now = performance.now(), dt = Math.min(100, now - (lv.lastT || now));
    lv.lastT = now;
    if (!f.voiced || f.midi == null) {
      if (++lv.quiet >= 3) lv.hold = Math.max(0, lv.hold - dt * 2);
      mcHoldBar();
      if (lv.quiet === 8) { const r = $('#mcRead'); if (r) r.textContent = 'Sing a note…'; }
      return;
    }
    if (lv.quiet >= 16 || !lv.lastVoiced) { lv.med = []; lv.fresh = true; }
    lv.quiet = 0;
    let m = f.midi;
    if (lv.med.length) { const d = m - stMedian(lv.med), k = Math.round(d / 12); if (k && Math.abs(d - 12 * k) < 1.5) m -= 12 * k; }
    lv.med.push(m);
    if (lv.med.length > 5) lv.med.shift();
    const mm = stMedian(lv.med);
    lv.cur = mm;
    lv.lastVoiced = now;
    if (!lv.raf) { lv.lastFrame = now; lv.raf = requestAnimationFrame(mcLoop); }
    const t = mcTarget(q.step);
    if (t == null) {
      // A free first note: any pitch, held steady, becomes the key.
      if (lv.ref == null || Math.abs(mm - lv.ref) > MC_FREE_DRIFT) { lv.ref = mm; lv.hold = 0; lv.holdM = [mm]; }
      else { lv.hold += dt; lv.holdM.push(mm); }
      q.seen[0].push({ e: 0, m: mm });
      mcHoldBar();
      if (lv.hold >= ST_LOCK) {
        const a = lv.holdM.reduce((s, v) => s + v, 0) / lv.holdM.length;
        q.sung[0] = a; q.done[0] = true; q.cents[0] = null;
        mcAdvance();
      }
      return;
    }
    const e = stWrap((mm - t) * 100);
    q.seen[q.step].push({ e, m: mm });
    const tol = S.settings.singTol;
    if (Math.abs(e) <= tol) { lv.hold += dt; lv.holdE.push(e); }
    else { lv.hold = Math.max(0, lv.hold - dt * 2); if (!lv.hold) lv.holdE = []; }
    mcHoldBar();
    if (lv.hold >= ST_LOCK) {
      const c = lv.holdE.reduce((s, v) => s + v, 0) / lv.holdE.length;
      q.done[q.step] = true;
      q.cents[q.step] = c;
      q.sung[q.step] = t + c / 100;
      mcAdvance();
    }
  }
  function mcAdvance() {
    const q = MC.q, lv = MC.lv;
    q.step++;
    lv.hold = 0; lv.holdE = []; lv.holdM = []; lv.ref = null; lv.stepCut = true;
    if (q.step >= q.degs.length) { mcFinish('mic'); return; }
    mcRender();
  }
  function mcHoldBar() {
    const q = MC.q, lv = MC.lv;
    const c = document.querySelector(`#mcTarget .st-chip[data-i="${q.step}"] .st-chip-hold`);
    if (c) c.style.width = Math.min(100, (lv.hold / ST_LOCK) * 100) + '%';
  }
  function mcStartMic(fake) {
    mcInit();
    const q = MC.q;
    if (!q || q.phase === 'done') return;
    stopListening();
    if (MC.take) { try { URL.revokeObjectURL(MC.take); } catch (e) { /* fine */ } MC.take = null; }
    q.phase = 'listen';
    MC.lv = { med: [], cur: null, disp: null, fresh: true, alpha: 0, lastVoiced: 0, lastFrame: performance.now(), lastT: 0,
      hold: 0, holdE: [], holdM: [], ref: null, quiet: 0, trace: [], running: true, raf: 0, stepCut: false, colors: null };
    const s = fake ? { stop() {} } : PitchMic.listen({
      minF: 65, maxF: 1100,
      onFrame: f => mcFrame(f),
      onRecord: blob => { MC.take = URL.createObjectURL(blob); if (MC.q && MC.q.phase === 'done') mcRenderFeedback(); },
      onError: code => {
        stopListening();
        const n = $('#mcMicNote');
        n.textContent = (MIC_FAIL[code] || MIC_FAIL.failed) + ' You can still sing it and use Check without mic.';
        n.hidden = false;
      },
    });
    s.mcSing = true;
    s.onEnd = () => {
      if (MC.lv) MC.lv.running = false;
      if (MC.q === q && q.phase === 'listen') {
        if (MC.finishing) mcFinish('mic');
        else { q.phase = 'ask'; mcRender(); }
      }
      MC.finishing = false;
    };
    micSes = s;
    $('#mcMicNote').hidden = true;
    mcRender();
    if (MC.lv && !MC.lv.raf) MC.lv.raf = requestAnimationFrame(mcLoop);
  }
  function mcStopMic(cancel) {
    if (MC && micSes && micSes.mcSing) { MC.finishing = !cancel; stopListening(); }
  }

  /* ---------- marking ---------- */
  function mcFinish(how) {
    const q = MC.q;
    if (!q || q.phase === 'done') return;
    q.phase = 'done';
    if (micSes && micSes.mcSing) { MC.finishing = false; stopListening(); }
    if (MC.lv) MC.lv.running = false;
    const free = MC.o.start === 'free';
    let steps;
    if (how === 'self') steps = q.degs.map(() => ({ ok: q.self }));
    else {
      steps = q.degs.map((r, i) => {
        if (i === 0 && free) return q.done[0] ? { ok: true, anchor: true } : { ok: false, none: true, anchor: true };
        if (q.done[i]) return { ok: true, c: q.cents[i] };
        const seen = q.seen[i];
        if (!seen.length) return { ok: false, none: true };
        // What was sung most while this was the note: how many half steps out, and how far off that.
        const count = {};
        seen.forEach(x => { const k = Math.round(x.e / 100); count[k] = (count[k] || 0) + 1; });
        const k = +Object.keys(count).sort((a, b) => count[b] - count[a])[0];
        const cs = seen.filter(x => Math.round(x.e / 100) === k).map(x => x.e - k * 100);
        return { ok: false, off: k, c: stMedian(cs) };
      });
      q.done = steps.map(x => x.ok);
    }
    const ok = steps.every(x => x.ok);
    q.result = { ok, steps, mic: how === 'mic' };
    MC.score.n++;
    if (ok) { MC.score.ok++; MC.score.streak++; } else MC.score.streak = 0;
    // The tally is of moves: each one, up or down and how far, and whether it landed.
    for (let i = 1; i < q.degs.length; i++) {
      const mv = String(q.pos[i] - q.pos[i - 1]);
      const t = MC.tally[mv] || (MC.tally[mv] = { n: 0, ok: 0 });
      t.n++;
      if (steps[i].ok) t.ok++;
    }
    mcSave();
    mcRender();
    mcRenderFeedback();
    if (ok && MC.o.autoNext) MC.autoTimer = setTimeout(() => { if (S.view === 'sing' && MC.q === q) mcNext(); }, 1800);
  }
  function mcRenderFeedback() {
    const q = MC.q, res = q && q.result, fb = $('#mcFeedback');
    if (!q || q.phase !== 'done' || !res) return;
    fb.innerHTML = '';
    fb.hidden = false;
    const free = MC.o.start === 'free';
    const graded = res.steps.filter(x => !x.anchor), n = graded.length, good = graded.filter(x => x.ok).length;
    const head = el('div', 'fb-head');
    head.append(el('p', 'fb-verdict ' + (res.ok ? 'ok' : good ? 'warn' : 'bad'),
      res.ok ? (res.mic ? 'In tune all the way' : 'Got it') : res.mic ? `${good} of ${n} in tune` : 'Not this time'));
    fb.append(head);
    if (res.mic) {
      const list = el('div', 'st-steps mc-steps');
      q.degs.forEach((r, i) => {
        const s = res.steps[i], row = el('div', 'st-step');
        const want = i ? q.pos[i] - q.pos[i - 1] : 0;
        let text;
        if (i === 0 && free) text = s.ok ? 'your first note: this set the key' : 'not sung';
        else if (s.none) text = 'not sung';
        else if (s.ok) text = (i ? `${want > 0 ? 'up' : 'down'} ${MC_LONG[Math.abs(want)]} · ` : '') + mcCents(s.c);
        else {
          const sungMove = want + s.off;
          const wantTxt = i ? `${want > 0 ? 'up' : 'down'} ${MC_LONG[Math.abs(want)]}` : `the ${CHROM_LAB[r]}`;
          const gotTxt = i
            ? (sungMove === 0 ? 'you stayed on the same note' : `you went ${sungMove > 0 ? 'up' : 'down'} ${MC_LONG[Math.min(12, Math.abs(sungMove))]}`)
            : `you sang the ${CHROM_LAB[mcMod(r + s.off)]}`;
          text = s.off === 0 ? `right note, but ${mcCents(s.c)}` : `wanted ${wantTxt}; ${gotTxt} (${mcCents(s.off * 100 + s.c)})`;
        }
        row.append(el('b', null, CHROM_LAB[r]), el('span', s.ok ? 'ok' : 'bad', i === 0 && free ? (s.ok ? '•' : '✗') : s.ok ? '✓' : '✗'), el('span', null, text));
        list.append(row);
      });
      fb.append(list);
      // Drift: with each note judged from the one before, the whole line can creep.
      const last = q.degs.length - 1;
      if (MC.o.judge === 'step' && q.done.every(Boolean) && q.sung[0] != null && q.sung[last] != null && last > 0) {
        const drift = (q.sung[last] - (q.sung[0] + q.pos[last] - q.pos[0])) * 100;
        if (Math.abs(drift) >= 15) fb.append(el('p', 'mc-drift', `Over the whole melody you drifted ${mcCents(drift)} from where your first note put the last one.`));
      }
    }
    const btns = el('div', 'st-fb-btns');
    btns.append(button('btn text', '► Hear it', mcHear));
    if (MC.take) btns.append(button('btn text', '► Your take', () => { try { const a = new Audio(MC.take); a.play().catch(() => {}); } catch (e) { /* none */ } }));
    btns.append(button('btn text', '► Find the 1', mcPlayRoot));
    btns.append(button('btn primary', 'Next', mcNext));
    fb.append(btns);
    mcRenderTarget();
  }
  function mcCheckSelf() {
    const q = MC.q;
    if (!q || q.phase !== 'ask') return;
    mcHear();
    const fb = $('#mcFeedback');
    fb.innerHTML = '';
    fb.hidden = false;
    fb.append(el('p', 'fb-verdict muted', 'Did you have it?'));
    fb.append(el('p', 'mc-drift', MC.o.start === 'free' ? 'It plays from its own first note, so listen for the moves, not the starting pitch.' : 'It plays from the same first note you heard.'));
    const btns = el('div', 'st-fb-btns');
    btns.append(button('btn text', '► Hear it again', mcHear));
    btns.append(button('btn text', '✗ Missed', () => { q.self = false; mcFinish('self'); }));
    btns.append(button('btn primary', '✓ Had it', () => { q.self = true; mcFinish('self'); }));
    fb.append(btns);
  }

  /* ---------- sounds: nothing plays unless you ask ---------- */
  function mcStartMidi() {
    const q = MC.q;
    // After singing, play it back from where you started (to the nearest semitone).
    if (q.sung[0] != null) return Math.round(q.sung[0]);
    return q.midis[0];
  }
  function mcHear() {
    const q = MC.q;
    if (!q) return;
    const f0 = mcStartMidi();
    playSpec({ parts: q.pos.map(p => [f0 + p - q.pos[0]]), gap: MC_GAP, mono: true, soft: true }, { lead: 0.06, tag: 'note' });
  }
  function mcPlayFirst() {
    const q = MC.q;
    if (!q) return;
    playSpec({ parts: [[q.midis[0]]], exact: true }, { lead: 0.01, tag: 'note' });
  }
  // The top-right Root button: just the 1, one soft note, nearest the melody's first note.
  function mcRootNote() {
    const q = MC.q;
    if (!q || q.phase === 'listen') return;
    const a = mcStartMidi();
    let R = a - q.degs[0];
    while (R > a + 6) R -= 12;
    while (R < a - 6) R += 12;
    playSpec({ parts: [[R]], exact: true, soft: true }, { lead: 0.03, tag: 'note' });
  }
  function mcPlayRoot() {
    const q = MC.q;
    if (!q) return;
    const a = mcStartMidi();
    let R = a - q.degs[0];
    while (R > a + 6) R -= 12;
    while (R < a - 6) R += 12;
    playSpec({ parts: [[R], [R - 12, R, R + 4 + (MC.o.pool.includes(3) && !MC.o.pool.includes(4) ? -1 : 0), R + 7]], gap: 0.9, soft: true }, { lead: 0.04, tag: 'note' });
  }

  /* ---------- the mic button: tap to start and tap to stop, or hold and let go ---------- */
  function mcMicButton() {
    const b = $('#mcMic');
    let downAt = 0, startedHere = false;
    b.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      const q = MC && MC.q;
      if (!q || q.phase === 'done') return;
      if (q.phase === 'listen') { startedHere = false; mcStopMic(false); return; }
      try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      downAt = performance.now();
      startedHere = true;
      mcStartMic();
      clearTimeout(b._held);
      b._held = setTimeout(() => { if (startedHere) { MC.holding = true; mcRender(); } }, ST_HOLD_MS);
    });
    const up = () => {
      clearTimeout(b._held);
      if (!startedHere) return;
      startedHere = false;
      MC.holding = false;
      if (performance.now() - downAt >= ST_HOLD_MS) mcStopMic(false);
      else mcRender();
    };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        const q = MC.q;
        if (q && q.phase === 'listen') mcStopMic(false); else mcStartMic();
      }
    });
  }

  /* ---------- options ---------- */
  function mcRenderOpts() {
    const o = MC.o, box = $('#mcOptsBody');
    box.innerHTML = '';
    const label = t => box.append(el('p', 'ps-label', t));
    const seg = (name, items, cur, set, fresh) => {
      const s2 = el('div', 'seg wide');
      s2.setAttribute('role', 'group');
      s2.setAttribute('aria-label', name);
      items.forEach(([v, t]) => {
        const b = button(null, t, () => { set(v); mcSave(); mcRenderOpts(); if (fresh) mcNext(); else mcRender(); });
        b.setAttribute('aria-pressed', String(cur === v));
        s2.append(b);
      });
      box.append(s2);
    };
    label('Degrees to use');
    const degs = el('div', 'ps-degs');
    for (let r = 0; r < 12; r++) {
      const b = button('ps-deg', CHROM_LAB[r], () => {
        const on = o.pool.includes(r);
        if (on && o.pool.length <= 2) return;
        o.pool = on ? o.pool.filter(x => x !== r) : o.pool.concat(r).sort((a, c) => a - c);
        mcSave(); mcRenderOpts(); mcNext();
      });
      b.setAttribute('aria-pressed', String(o.pool.includes(r)));
      b.setAttribute('aria-label', `${sndSpoken(CHROM_LAB[r])}`);
      degs.append(b);
    }
    box.append(degs);
    const pre = el('div', 'ps-presets');
    [['Major scale', [0, 2, 4, 5, 7, 9, 11]], ['Minor scale', [0, 2, 3, 5, 7, 8, 10]], ['1 3 5', [0, 4, 7]], ['Pentatonic', [0, 2, 4, 7, 9]],
      ['5 6 7 1', [0, 7, 9, 11]], ['All 12', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]].forEach(([t, rels]) => {
      const b = button('v-set', t, () => { o.pool = rels.slice(); mcSave(); mcRenderOpts(); mcNext(); });
      b.setAttribute('aria-pressed', String(o.pool.join() === rels.join()));
      pre.append(b);
    });
    box.append(pre);
    label('Notes in a melody');
    seg('Notes in a melody', [2, 3, 4, 5, 6, 7, 8].map(n => [n, String(n)]), o.len, v => { o.len = v; }, true);
    label('First note');
    seg('First note', [['any', 'Any degree'], ['one', 'Always 1']], o.first, v => { o.first = v; }, true);
    label('Before you sing');
    seg('Before you sing', [['free', 'Nothing plays'], ['given', 'Hear the first note']], o.start, v => { o.start = v; }, true);
    label('Leaps');
    seg('Leaps', [['near', 'The nearest way'], ['wide', 'Either way, up to an octave']], o.leaps, v => { o.leaps = v; }, true);
    label('Show the moves (↑ m3) before you sing');
    seg('Show the moves', [[true, 'Show them'], [false, 'Hide them']], o.moves, v => { o.moves = v; });
    label('Judge each note');
    seg('Judge each note', [['step', 'From the note before'], ['first', 'From your first note']], o.judge, v => { o.judge = v; });
    label('Melody range');
    seg('Melody range', [['low', 'Low'], ['mid', 'Middle'], ['high', 'High']], o.reg, v => { o.reg = v; }, true);
    label('Meter');
    seg('Meter', [[true, 'Show it'], [false, 'Hide it']], o.meter, v => { o.meter = v; });
    label('Meter speed');
    seg('Meter speed', [['calm', 'Calm'], ['smooth', 'Smooth'], ['quick', 'Quick']], o.speed, v => { o.speed = v; });
    label('In tune within');
    seg('In tune within', [[50, '±50¢ (a quarter tone)'], [25, '±25¢ (strict)']], S.settings.singTol, v => { S.settings.singTol = v; touched(); });
    label('After a melody you got right');
    seg('After a melody you got right', [[false, 'Wait for Next'], [true, 'Next by itself']], o.autoNext, v => { o.autoNext = v; });
    label('Your moves');
    const tally = el('div', 'st-tally mc-tally');
    const keys = [];
    for (let a = 1; a <= 12; a++) { keys.push(String(a)); keys.push(String(-a)); }
    const shown = keys.filter(k => Math.abs(+k) <= 6 || MC.tally[k]);
    shown.sort((a, b) => Math.abs(+a) - Math.abs(+b) || +b - +a).forEach(k => {
      const t = MC.tally[k];
      const p = t && t.n ? Math.round((100 * t.ok) / t.n) : null;
      const c = el('div', 'st-tcell' + (p == null ? '' : p < 50 ? ' low' : p < 80 ? ' mid' : ' high'));
      c.append(el('b', null, mcMoveText(+k)), el('span', null, p == null ? '–' : `${p}% · ${t.n}`));
      tally.append(c);
    });
    box.append(tally);
    box.append(button('btn text', 'Reset these', () => { MC.tally = {}; mcSave(); mcRenderOpts(); }));
    box.append(el('p', 'st-note', 'Use headphones if anything is playing, so the mic hears only you. Without the mic: sing it, then Check without mic plays it and you mark yourself.'));
  }

  function buildMelodyCheck() {
    mcInit();
    document.querySelectorAll('#singModes [data-smode]').forEach(b => b.addEventListener('click', () => {
      if (MC.mode === b.dataset.smode) return;
      stopListening();
      MC.mode = b.dataset.smode;
      mcSave();
      singViewShow();
    }));
    $('#mcNew').addEventListener('click', () => { const q = MC.q; if (q) q.phase = q.phase === 'done' ? 'done' : 'skip'; mcNext(); });
    $('#mcFirst').addEventListener('click', mcPlayFirst);
    $('#mcRoot').addEventListener('click', mcRootNote);
    $('#mcCheck').addEventListener('click', mcCheckSelf);
    $('#mcSkip').addEventListener('click', () => { const q = MC.q; if (!q) return; q.phase = 'skip'; mcStopMic(true); mcNext(); });
    $('#mcOpts').addEventListener('toggle', () => { if ($('#mcOpts').open) mcRenderOpts(); });
    mcMicButton();
  }
  function singViewShow() {
    mcInit();
    mcRenderModes();
    if (MC.mode === 'melody') {
      if (!MC.q) mcNext(); else mcRender();
      if ($('#mcOpts').open) mcRenderOpts();
    } else stShow();
    syncDrone();
  }

  /* Guitar Lab: Stop all, and leaving the page, quiet everything here. */
  window.__glAppStop = () => {
    try { stopListening(); } catch (e) { /* none */ }
    try { sndStop(); } catch (e) { /* none */ }
    try { Sound.hush(); Sound.drone(null); } catch (e) { /* none */ }
    try { stopSpeech(); } catch (e) { /* none */ }
    try { intervalPause(); } catch (e) { /* the Interval lab, in the newer Ear */ }
  };
  // For automated checks, the same way EarTest opens the Sing test.
  window.EarMelody = {
    state: () => MC && { mode: MC.mode, o: JSON.parse(JSON.stringify(MC.o)), score: Object.assign({}, MC.score), tally: JSON.parse(JSON.stringify(MC.tally)),
      q: MC.q && { degs: MC.q.degs.slice(), pos: MC.q.pos.slice(), midis: MC.q.midis.slice(), step: MC.q.step, phase: MC.q.phase,
        done: MC.q.done.slice(), sung: MC.q.sung.slice(), result: MC.q.result && JSON.parse(JSON.stringify(MC.q.result)) } },
    target: i => mcTarget(i),
    listen: () => mcStartMic(true),
    frame: (midi, voiced) => mcFrame({ midi, voiced: voiced !== false && midi != null, freq: 0, clarity: 1, rms: 0.1, t: 0 }),
    done: () => mcStopMic(false),
    next: () => mcNext(),
    set: o => { mcInit(); Object.assign(MC.o, o); mcSave(); mcNext(); },
  };

