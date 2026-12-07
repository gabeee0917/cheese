/* Source-aware melodic replies. The player's call is always retained verbatim. */
((root, make) => {
  const api = make(typeof module === 'object' && module.exports ? require('./riff-model.js') : root.GuitarLabRiffModel);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabDialogue = api;
})(typeof window !== 'undefined' ? window : null, M => {
  'use strict';
  const EPS = 1e-7, copy = M.copy, mod = M.mod, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const methods = {
    rhyme: 'Share the opening, find a new ending',
    tail: 'Reply with the ending fragment',
    contrary: 'Turn the contour back',
    accent: 'Answer the stressed note',
    activity: 'Trade activity and space',
  };
  const median = ns => { const a = ns.slice().sort((a, b) => a - b); return a[Math.floor(a.length / 2)]; };
  const touch = e => (e.velocity ?? .75) * (e.vault?.x?.acc === 2 ? 1.6 : e.vault?.x?.acc ? 1.32 : 1) * (e.vault?.x?.ghost ? .35 : 1);
  const noteSignature = es => M.musicalSignature({events: es});

  function profile(events) {
    M.validate(events);
    const notes = events.filter(e => e.midi !== null);
    if (notes.length < 2 || notes.length > 64) throw Error('Select a phrase of 2–64 pitched notes for these replies. The earlier motif approaches remain available for other seeds.');
    if (notes.some((e, i) => i && notes[i - 1].beat + notes[i - 1].duration > e.beat + EPS))
      throw Error('Select one non-overlapping melody line for call and response. The complete layered riff stays in the Vault.');
    const lead = notes[0].beat, length = M.span(events) - lead;
    if (length > 32 + EPS) throw Error('Choose a phrase of up to 32 beats, rather than the whole song, for a musical reply.');
    const gaps = notes.slice(1).flatMap((e, i) => e.beat - notes[i].beat - notes[i].duration > EPS ? [{start: notes[i].beat + notes[i].duration - lead, duration: e.beat - notes[i].beat - notes[i].duration}] : []);
    const intervals = notes.slice(1).map((e, i) => e.midi - notes[i].midi), iois = notes.slice(1).map((e, i) => e.beat - notes[i].beat), medianLength = median(notes.map(e => e.duration));
    const prominence = notes.map(e => touch(e) * 2 + Math.min(2, e.duration / medianLength) * .25);
    const peak = prominence.reduce((best, v, i) => v > prominence[best] + EPS ? i : best, 0);
    return {notes: copy(notes), lead, length, callLength: M.span(events), gaps, intervals, peak, prominence, density: notes.length / length, busy: notes.length / length >= 1.5, min: Math.min(...notes.map(e => e.midi)), max: Math.max(...notes.map(e => e.midi)), pulse: median(iois), touchScale: Math.min(1, .95 / Math.max(...notes.map(touch)))};
  }

  function templates(p, kind, policy, random) {
    const source = p.notes.map((e, i) => ({beat: e.beat - p.lead, duration: e.duration, from: i, pitchFrom: i}));
    const n = source.length, k = Math.min(n, 2 + Math.floor(random() * Math.min(3, n - 1))), begin = n - k;
    if (kind === 'activity' && policy === 'keep') throw Error('Activity contrast changes attacks or lengths. Choose Let the approach shape the rhythm, or use another reply approach.');
    if (kind === 'accent') return {slots: source.map((e, i) => ({...e, from: (p.peak + i) % n, pitchFrom: (p.peak + i) % n})), recalledNotes: Math.min(n - 1, Math.max(2, Math.ceil(n * .35))), rhythm: 'Your exact attack, release and rest pattern; source emphasis follows its recalled notes'};
    if (kind === 'tail') {
      if (policy === 'keep') return {slots: source.map((e, i) => ({...e, pitchFrom: begin + i % k})), fragment: {begin, count: k}, rhythm: 'Your exact attack, release and rest pattern'};
      const fragment = source.slice(begin), origin = fragment[0].beat, cellEnd = fragment.at(-1).beat + fragment.at(-1).duration, cellLength = cellEnd - origin;
      const slots = [], breathing = Math.min(.5, p.gaps.at(-1)?.duration || p.pulse / 4);
      for (let offset = 0; offset < p.length - .0625 + EPS && slots.length < 128; offset += cellLength + breathing) {
        for (const e of fragment) {
          const beat = offset + e.beat - origin, duration = Math.min(e.duration, p.length - beat);
          if (beat < p.length - EPS && duration >= .0625 - EPS) slots.push({...e, beat, duration});
        }
      }
      if (slots.length < 2) throw Error('This ending fragment leaves too little room. Keep the source rhythm or choose another reply.');
      slots.at(-1).duration = p.length - slots.at(-1).beat;
      return {slots, fragment: {begin, count: k}, rhythm: 'The ending cell’s spacing, with room between its returns'};
    }
    if (kind === 'activity') {
      if (p.busy) {
        const size = random() < .5 ? 2 : 3, keep = new Set([0, n - 1]);
        for (let start = 1; start < n - 1; start += size) {
          const group = source.slice(start, Math.min(n - 1, start + size));
          if (group.length) keep.add(group.reduce((a, b) => p.prominence[a.from] >= p.prominence[b.from] ? a : b).from);
        }
        const slots = source.filter(e => keep.has(e.from)).map((e, i, a) => {
          const next = a[i + 1]?.beat ?? p.length;
          const stop = p.gaps.find(g => g.start > e.beat + EPS && g.start < next - EPS)?.start ?? next - Math.min(.25, (next - e.beat) / 4);
          return {...e, duration: Math.max(.0625, Math.min(next - e.beat, Math.max(e.duration, stop - e.beat)))};
        });
        slots.at(-1).duration = p.length - slots.at(-1).beat;
        if (slots.length >= n) throw Error('This short busy cell has no redundant attack to remove. Try an opening, fragment or contour reply.');
        return {slots, rhythm: 'Fewer attacks, retaining the source’s emphatic points and main breaths'};
      }
      const slots = [];
      for (const [i, e] of source.entries()) {
        if (e.duration >= .5) {
          const split = e.duration * (random() < .5 ? .5 : .625);
          slots.push({...e, duration: split}, {...e, beat: e.beat + split, duration: e.duration - split, pickup: true, pitchFrom: Math.min(n - 1, i + 1)});
        } else slots.push({...e});
        const next = source[i + 1];
        if (next && next.beat - e.beat - e.duration >= .5) {
          const room = Math.min(.5, (next.beat - e.beat - e.duration) / 2);
          slots.push({...e, beat: next.beat - room, duration: Math.min(.25, room * .75), pickup: true, pitchFrom: i + 1});
        }
      }
      if (slots.length <= n) throw Error('There is no safe held-note or gap space for a more active answer. Try another approach.');
      return {slots: slots.sort((a, b) => a.beat - b.beat), rhythm: 'Short source-derived pickups inside held notes and before arrivals'};
    }
    return {slots: source, rhythm: 'Your exact attack, release and rest pattern'};
  }

  function answers(events, options = {}) {
    const p = profile(events), {key = 0, mode = 'major', method = 'mix', rhythm = 'related', level = 'balanced', gap = .5, target = null, maxLeap = 7, seed = 1, fingering = {}} = options;
    const amount = {subtle: 1, balanced: 2, adventurous: 3}[level], leap = Number(maxLeap), breath = Number(gap), tonic = Number(key);
    if (!Number.isFinite(Number(seed)) || !Number.isInteger(tonic) || tonic < 0 || tonic > 11 || !Object.hasOwn(M.MODES, mode) || !amount || ![5, 7, 12].includes(leap) || !['related', 'keep'].includes(rhythm) || method !== 'mix' && !Object.hasOwn(methods, method)) throw Error('Choose a supported reply approach, rhythm, key/mode, distance and leap limit.');
    if (!Number.isFinite(breath) || breath < 0 || breath > 4 || breath > 0 && breath < .0625 || target !== null && (!Number.isInteger(Number(target)) || Number(target) < 0 || Number(target) > 11)) throw Error('Choose a valid breathing gap and landing degree.');
    const source = copy(events), offset = p.callLength + breath, total = offset + p.length;
    if (total > 512 || source.length + p.notes.length + (breath ? 1 : 0) > 256) throw Error('Select a shorter phrase to leave room for its answer.');
    if (options.chords?.length) M.validateHarmonyRoute(options.chords);
    const progression = options.chords?.length ? M.extendProgression(options.chords, total, options.cycleLength) : null;
    const pool = Array.from({length: 49}, (_, i) => i + 40).filter(m => M.positions(m, fingering).length);
    const radius = {subtle: 3, balanced: 7, adventurous: 12}[level], medianPitch = median(p.notes.map(e => e.midi)), sourceGrid = p.notes.map(e => [e.beat - p.lead, e.duration]);
    const kinds = Object.keys(methods), seen = new Set(options.exclude || []), ideas = [], coverageCache = new Map(); let lastError = '';
    const inMode = m => M.MODES[mode].includes(mod(m - tonic));
    function coverage(slot) {
      const k = slot.beat + ':' + slot.duration;
      if (!coverageCache.has(k)) coverageCache.set(k, M.melodyContext({midi: 60, beat: offset + slot.beat, duration: slot.duration}, progression, tonic));
      return coverageCache.get(k);
    }
    for (let attempt = 0; attempt < 96 && ideas.length < 4; attempt++) {
      const kind = method === 'mix' ? kinds[mod(Number(seed) + attempt, kinds.length)] : method;
      if (method === 'mix' && ideas.some(r => r.dialogue.method === kind)) continue;
      const recipeSeed = (Number(seed) + attempt * 7919) >>> 0, random = M.rng(recipeSeed), choose = a => a[Math.floor(random() * a.length)];
      try {
        if (kind === 'contrary' && !p.intervals.some(Boolean)) throw Error('A repeated pitch has no directional contour to turn back. Try a stressed-note or activity reply.');
        const template = templates(p, kind, rhythm, random), slots = template.slots;
        if (source.length + slots.length + (breath ? 1 : 0) > 256) throw Error('This answer needs a shorter source phrase.');
        const final = slots.at(-1), endingTime = offset + final.beat + final.duration - EPS;
        const lastChord = progression?.find(c => c.beat <= endingTime && c.beat + c.duration > endingTime);
        const stable = lastChord ? lastChord.pcs.filter(pc => [0, 3, 4, 7].includes(mod(pc - lastChord.r))) : [0, M.MODES[mode][2], 7].map(n => mod(tonic + n));
        const goals = target === null ? stable.length ? stable : lastChord.pcs : [mod(tonic + Number(target))];
        const variant = choose([-amount, -1, 0, 1, amount]), echoCount = Math.min(p.notes.length - 1, Math.max(1, Math.floor(p.notes.length * (amount === 1 ? .5 : .3))));
        let beam = [{notes: [], cost: 0}], oppositeEligible = p.intervals.filter(Boolean).length;
        for (const [i, slot] of slots.entries()) {
          const from = p.notes[slot.pitchFrom], observed = coverage(slot), stress = p.prominence[slot.from] / Math.max(...p.prominence);
          let desired = from.midi;
          if (kind === 'rhyme' && i >= echoCount) desired += variant;
          if (kind === 'contrary') desired = p.notes.at(-1).midi - (p.notes[i].midi - p.notes[0].midi) + variant;
          if (kind === 'accent') desired = from.midi + (i ? variant : 0);
          if (kind === 'activity' && slot.pickup) desired = (p.notes[slot.from].midi + from.midi) / 2;
          const locked = kind === 'rhyme' && (i < echoCount || i === p.peak) && i < slots.length - 1;
          const candidates = pool.filter(m => {
            if (locked) return m === from.midi;
            if (i === slots.length - 1 && !goals.includes(mod(m))) return false;
            if (kind === 'accent' && i === 0 && mod(m) !== mod(p.notes[p.peak].midi)) return false;
            return Math.abs(m - desired) <= radius + 2 && Math.abs(m - medianPitch) <= (amount === 3 ? 19 : 12) && (i === slots.length - 1 || inMode(m) || observed.segments.some(s => s.chord.pcs.includes(mod(m))) || m === from.midi);
          }).map(m => {
            const support = observed.covered ? observed.segments.reduce((v, s) => v + (s.chord.pcs.includes(mod(m)) ? s.duration : 0), 0) / observed.covered : 1;
            return {midi: m, cost: Math.abs(m - desired) * .7 + (1 - support) * (1.5 + stress * 3) + random() * (1 + amount * .45)};
          });
          const next = [];
          for (const path of beam) for (const candidate of candidates) {
            const previous = path.notes.at(-1)?.midi ?? p.notes.at(-1).midi, distance = Math.abs(candidate.midi - previous);
            if (distance > leap) continue;
            if (kind === 'tail' && i > 0 && i < template.fragment.count) {
              const expected = p.notes[slots[i].pitchFrom].midi - p.notes[slots[i - 1].pitchFrom].midi;
              if (candidate.midi - previous !== expected) continue;
            }
            if (kind === 'accent' && i > 0 && i < template.recalledNotes && candidate.midi - previous !== p.notes[slot.pitchFrom].midi - p.notes[slots[i - 1].pitchFrom].midi) continue;
            const velocity = clamp(touch(p.notes[slot.from]) * p.touchScale * (slot.pickup ? .8 : 1), .05, .98);
            const note = {id: 'reply-' + attempt + '-' + i, midi: candidate.midi, beat: slot.beat, duration: slot.duration, velocity, dialogueSource: {index: slot.pitchFrom, beat: from.beat, midi: from.midi, touchIndex: slot.from}};
            const repeat = path.notes.slice(-2).filter(n => n.midi === candidate.midi).length;
            next.push({notes: [...path.notes, note], cost: path.cost + candidate.cost + distance * .12 + (repeat > 1 ? 1.5 : 0)});
          }
          beam = next.sort((a, b) => a.cost - b.cost).slice(0, 32);
          if (!beam.length) throw Error('The reply cannot keep its source connection and requested arrival within this leap/range limit. Try more distance, a wider leap or another approach.');
        }
        const path = choose(beam.slice(0, Math.min(8, beam.length))), reply = M.finger(path.notes, fingering);
        const comparable = p.notes.map(e => ({midi: e.midi, beat: e.beat - p.lead, duration: e.duration}));
        if (noteSignature(reply) === noteSignature(comparable)) continue;
        const motions = reply.slice(1).map((e, i) => e.midi - reply[i].midi);
        const opposite = kind === 'contrary' ? motions.filter((v, i) => v && p.intervals[i] && Math.sign(v) !== Math.sign(p.intervals[i])).length : 0;
        if (kind === 'contrary' && (!opposite || opposite < Math.ceil(oppositeEligible / 2))) continue;
        const answerEvents = reply.map(e => ({...e, beat: offset + e.beat}));
        const trailing = p.length - M.span(reply);
        if (trailing >= .0625 - EPS) answerEvents.push({id: 'reply-tail-rest', midi: null, beat: offset + M.span(reply), duration: trailing});
        const output = [...copy(source), ...(breath ? [{id: 'reply-breath', midi: null, beat: p.callLength, duration: breath}] : []), ...answerEvents];
        M.validate(output);
        const signature = M.musicalSignature({events: output, progression}); if (seen.has(signature)) continue;
        seen.add(signature);
        const gridKept = sourceGrid.length === reply.length && sourceGrid.every((g, i) => Math.abs(g[0] - reply[i].beat) < EPS && Math.abs(g[1] - reply[i].duration) < EPS);
        let opening = 0; while (opening < Math.min(reply.length, p.notes.length) && reply[opening].midi === p.notes[opening].midi) opening++;
        const goalNote = reply.at(-1), role = lastChord ? M.chordToneRole(lastChord, mod(goalNote.midi)) : null;
        const descriptions = {
          rhyme: 'A shared opening and the call’s relative emphasis give the answer a familiar identity; the later notes find another arrival.',
          tail: 'The answer begins by recalling a contiguous piece of the call’s ending, preserving its first interval steps before moving on.',
          contrary: 'The answer turns back against the call’s pitch direction while keeping its rhythmic delivery.',
          accent: 'The call’s prominent note becomes the answer’s opening anchor. The notes following it supply a recalled shape on your attack grid, with a different arrival.',
          activity: p.busy ? 'A busy call receives a more spacious answer, keeping emphatic points and room to breathe.' : 'An open call receives extra source-derived movement inside held notes and before arrivals.',
        };
        const dialogue = {method: kind, rhythm, callLength: p.callLength, answerStart: offset, answerLength: p.length, sourceLead: p.lead, sourceCount: p.notes.length, answerCount: reply.length, peakIndex: p.peak, peakMidi: p.notes[p.peak].midi, peakBeat: p.notes[p.peak].beat, sourceRange: [p.min, p.max], sourceGaps: copy(p.gaps), sourceDensity: p.density, gridKept, openingNotes: opening, oppositeSteps: opposite, fragment: template.fragment || null, recalledNotes: template.recalledNotes || 0, landing: {midi: goalNote.midi, chord: lastChord ? copy(lastChord) : null, role}, links: reply.map(e => ({sourceIndex: e.dialogueSource.index, sourceMidi: e.dialogueSource.midi, sourceBeat: e.dialogueSource.beat, touchIndex: e.dialogueSource.touchIndex, midi: e.midi, beat: e.beat, duration: e.duration})), rhythmExplanation: template.rhythm};
        ideas.push({events: output, progression: copy(progression), arrangement: null, sections: [{label: 'A', title: 'Your exact call', kind: 'original', beat: 0, duration: p.callLength, eventStart: 0, eventCount: source.length}, {label: 'B', title: methods[kind], kind, beat: offset, duration: p.length, eventStart: source.length + (breath ? 1 : 0), eventCount: answerEvents.length}], dialogue, title: methods[kind], why: descriptions[kind] + ' The last note is ' + M.noteName(goalNote.midi) + (lastChord ? ', the ' + role + ' of ' + M.chordName(lastChord) : ', degree ' + M.degree(goalNote.midi, tonic)) + '.', kept: 'The complete original call, including every note, timing value, guitar position and technique. The answer borrows source material and relative emphasis.', changed: 'A reply of ' + reply.length + ' notes after ' + breath + ' beats. ' + template.rhythm + '. Answers start after the chosen gap; the call’s leading empty time is not repeated.', development: {family: 'answer', kind: 'source-dialogue', label: methods[kind], method: kind, rhythm, level, gap: breath, target: target === null ? null : Number(target), maxLeap: leap, key: tonic, mode, seed: Number(seed), attempt, recipeSeed, sourceLead: p.lead, sourceCount: p.notes.length, profile: {peak: p.peak, density: p.density, gaps: copy(p.gaps)}, version: 1}, signature});
      } catch (e) { lastError = e.message; }
    }
    return {ideas, notice: ideas.length < 4 ? lastError || 'Fewer fresh replies fit these settings. Try another approach, more distance or a different phrase.' : ''};
  }
  const paceFigures = {whole:'Whole phrase', opening:'First three notes', ending:'Last three notes', accent:'Three around the strongest note'};
  const beatLabel = value => Number(value.toFixed(3));

  function paceFigure(p, figure = 'whole') {
    if (!Object.hasOwn(paceFigures, figure)) throw Error('Choose the whole phrase, opening, ending or strongest note.');
    const count = p.notes.length;
    if (count <= 3) figure = 'whole';
    function strongest(from, to) {
      let best = from;
      const accent = i => p.notes[i].vault?.x?.ghost ? 0 : Number(p.notes[i].vault?.x?.acc || 0);
      for (let i = from + 1; i < to; i++) {
        if (accent(i) > accent(best) || accent(i) === accent(best) && p.prominence[i] > p.prominence[best] + EPS) best = i;
      }
      return best;
    }
    let first = 0;
    if (figure === 'ending') first = count - 3;
    if (figure === 'accent') first = clamp(strongest(0, count) - 1, 0, count - 3);
    const notes = p.notes.slice(first, figure === 'whole' ? count : first + 3);
    return {figure, first, notes, autoPivot:strongest(first + 1, first + notes.length) - first};
  }

  // Augmentation/diminution scales the whole cell. The two elastic timings
  // transfer time across a real attack, so the same figure can still end on cue.
  function pacedAnswers(events, options = {}) {
    const p = profile(events), cell = paceFigure(p, options.figure);
    const {figure, notes, first} = cell, contrast = options.contrast ?? 'bold';
    if (!['bold', 'gentle'].includes(contrast)) throw Error('Choose a gentle or bold timing contrast.');
    const pivot = options.pivot == null || options.pivot === 'auto' ? cell.autoPivot : Number(options.pivot);
    if (!Number.isInteger(pivot) || pivot < 1 || pivot >= notes.length) throw Error('Choose a turning note after the first note of the motif.');
    const gap = Number(options.gap ?? .5);
    if (!Number.isFinite(gap) || gap < 0 || gap > 4 || gap > 0 && gap < .0625) throw Error('Choose a valid gap before the answer.');
    if (events.length + notes.length + (gap ? 1 : 0) > 256) throw Error('Select fewer notes to leave room for the answer.');
    if (options.chords?.length) M.validateHarmonyRoute(options.chords);

    const start = notes[0].beat, end = notes.at(-1).beat + notes.at(-1).duration, length = end - start;
    const turn = notes[pivot].beat - start, after = length - turn, answerStart = p.callLength + gap;
    const fast = contrast === 'bold' ? .5 : 2 / 3;
    const transfer = Math.min(turn, after) * (1 - fast), pitch = M.noteName(notes[pivot].midi);
    const shapes = [
      {kind:'short', title:contrast === 'bold' ? 'Double-time' : 'Two-thirds as long', left:fast, right:fast},
      {kind:'long', title:contrast === 'bold' ? 'Half-time' : 'One-and-a-half times as long', left:1/fast, right:1/fast},
      {kind:'early', title:'Earlier '+pitch, left:(turn-transfer)/turn, right:(after+transfer)/after},
      {kind:'late', title:'Later '+pitch, left:(turn+transfer)/turn, right:(after-transfer)/after}
    ];
    const figureName = {whole:'whole motif', opening:'opening three', ending:'closing three', accent:'accent figure'}[figure];
    const ids = new Set(events.map(e=>e.id));
    const freshId = label => {
      let id = label;
      while (ids.has(id)) id += '_';
      ids.add(id); return id;
    };
    const rest = gap ? [{id:freshId('pace-gap'), midi:null, beat:p.callLength, duration:gap}] : [];
    const replyIds = notes.map((_,i)=>freshId('pace-'+i));
    const ideas = [], omitted = [], longRoutes = [];
    for (const shape of shapes) {
      const turns = shape.kind === 'early' || shape.kind === 'late';
      const duration = turns ? length : length * shape.left, total = answerStart + duration;
      const reply = notes.map((n,i)=>{
        const beat = n.beat - start;
        const at = i < pivot ? beat * shape.left : turn * shape.left + (beat - turn) * shape.right;
        const d = n.duration * (i < pivot ? shape.left : shape.right);
        // Tolerate only floating-point round-off at the editor's exact limits.
        const written = d < .0625 && d >= .0625-EPS ? .0625 : d > 32 && d <= 32+EPS ? 32 : d;
        return {...copy(n),id:replyIds[i],beat:answerStart+at,duration:written};
      });
      if (total > 512 || reply.some(e=>e.duration < .0625 || e.duration > 32)) {
        omitted.push(shape.title); continue;
      }
      const output = [...copy(events), ...copy(rest), ...reply];
      M.validate(output);
      let progression = null;
      if (options.chords?.length) {
        // A long answer can exceed the harmonic-route limit while shorter takes still fit.
        try { progression = M.extendProgression(options.chords, total, options.cycleLength ?? p.callLength); }
        catch { longRoutes.push(shape.title); continue; }
      }
      const last = reply.at(-1), landingChord = progression?.find(c=>last.beat >= c.beat-EPS && last.beat < c.beat+c.duration-EPS);
      const landing = {beat:last.beat, midi:last.midi, chord:landingChord ? copy(landingChord) : null};
      const turnBeat = reply[pivot].beat, turnDelta = turnBeat - answerStart - turn;
      const timing = turns
        ? pitch+' arrives '+beatLabel(Math.abs(turnDelta))+' beats '+(turnDelta<0?'earlier':'later')+'. The final release stays '+beatLabel(length)+' beats after the answer starts.'
        : 'The motif takes '+beatLabel(duration)+' beats instead of '+beatLabel(length)+'. Every written note length and space between attacks scales together.';
      const title = shape.title+(turns?' · '+(contrast==='bold'?'bold':'gentle'):'')+' · '+figureName;
      const pace = {shape:shape.kind, figure, first, count:notes.length, start, end, pivot, turnBeat, turnMidi:notes[pivot].midi,
        sourceTurn:notes[pivot].beat, answerStart, duration, landing};
      const result = {events:output, progression, arrangement:null, title, pace,
        why:timing, kept:'The complete call. The reply keeps the figure’s pitches, order, guitar positions and accents.',
        changed:'The '+figureName+' returns after a '+beatLabel(gap)+'-beat gap, with new timing at the same song tempo.',
        sections:[{label:'A',title:'Your call',kind:'original',beat:0,duration:p.callLength,eventStart:0,eventCount:events.length},
          {label:'B',title:shape.title,kind:'motif-pace',beat:answerStart,duration,eventStart:events.length+rest.length,eventCount:reply.length}],
        development:{family:'answer',kind:'motif-pace',method:'pace',label:title,shape:shape.kind,figure,contrast,
          pivot:options.pivot??'auto',sourceTurn:notes[pivot].beat,sourceStart:start,sourceEnd:end,gap,version:1}};
      result.signature = M.musicalSignature(result);
      ideas.push(result);
    }
    const notice = [
      omitted.length ? 'These timings exceed the editor’s note-length or phrase limits ('+omitted.join(', ')+'). Try a gentler contrast or another figure.' : '',
      longRoutes.length ? 'These timings exceed 512 repeated chord changes ('+longRoutes.join(', ')+'). Try a shorter figure or Melody alone.' : ''
    ].filter(Boolean).join(' ');
    return {ideas, notice};
  }


  return {methods, profile, answers, paceFigures, paceFigure, pacedAnswers};
});
