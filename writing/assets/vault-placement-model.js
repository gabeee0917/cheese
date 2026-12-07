/* Put a development back into a complete visual riff without rewriting other parts. */
((root, make) => {
  const api = make(
    typeof module === 'object' && module.exports ? require('./riff-model.js') : root.GuitarLabRiffModel,
    typeof module === 'object' && module.exports ? require('./vault-development-model.js') : root.GuitarLabVaultModel,
    typeof module === 'object' && module.exports ? require('./vault-chord-lane.js') : root.GuitarLabChordLane,
  );
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabVaultPlacement = api;
})(typeof window !== 'undefined' ? window : null, (M, V, lane) => {
  'use strict';
  const EPS = 1e-7, copy = M.copy;
  const overlaps = (a, b) => a.t < b.t + b.d - EPS && a.t + a.d > b.t + EPS;
  const pitch = (c, n) => c.tuning[n.s] + c.capo + n.f;
  const extent = c => Math.max(0, ...c.notes.map(n => n.t + n.d));
  const noteEvents = c => c.notes.map(n => ({midi: n.x.dead || n.x.perc ? null : pitch(c, n), beat: n.t, duration: n.d}));

  // Conservative string occupancy, including written Let ring, capped by the next pick.
  // Preview copies turn this into explicit note lengths; stored notes are never altered.
  function sounding(c, notes = c.notes) {
    const byString = Array.from({length: 6}, () => []), ends = new Map();
    for (const n of notes) byString[n.s].push(n);
    for (const row of byString) {
      row.sort((a, b) => a.t - b.t);
      let lastTime = Infinity, nextTime = Infinity;
      for (let i = row.length - 1; i >= 0; i--) {
        const n = row[i];
        if (n.t < lastTime - EPS) nextTime = lastTime;
        const tail = n.x.lr ? Math.min(8, c.bpm / 10) : 0;
        ends.set(n.id, Math.min(n.t + n.d + tail, nextTime));
        lastTime = n.t;
      }
    }
    return notes.map(n => ({...copy(n), d: Math.max(.01, ends.get(n.id) - n.t)}));
  }

  function routeInWindow(old, replacement, start, end) {
    const kept = [];
    for (const c of old || []) {
      const finish = c.beat + c.duration;
      if (finish <= start + EPS || c.beat >= end - EPS) kept.push(copy(c));
      else {
        if (c.beat < start - EPS) kept.push({...copy(c), duration: start - c.beat});
        if (finish > end + EPS) kept.push({...copy(c), beat: end, duration: finish - end});
      }
    }
    const chords = [...kept, ...replacement.map(c => ({...copy(c), beat: c.beat + start}))].sort((a, b) => a.beat - b.beat);
    M.validateHarmonyRoute(chords, {empty: true});
    return chords;
  }

  // A timing echo only appends notes. Keep authored chord cells, including
  // their spelling, metadata and any written rests before a later change.
  function appendEchoHarmony(original, proposed, oldEnd, end) {
    if (!original?.length) return copy(proposed);
    const writtenEnd = M.span(original), overlapEnd = Math.min(end, writtenEnd);
    if (overlapEnd > oldEnd + EPS) {
      const changes = V.difference({events:[],progression:original}, {events:[],progression:proposed}).harmony;
      if (changes.some(w => w.beat < overlapEnd-EPS && w.beat+w.duration > oldEnd+EPS))
        throw Error('The answer would change later saved harmony. Keep the isolated sketch or choose a passage at the end of the riff.');
    }
    const appendAt = Math.max(oldEnd, writtenEnd);
    const tail = proposed.filter(c => c.beat+c.duration > appendAt+EPS).map(c => {
      const beat = Math.max(c.beat, appendAt);
      return {...copy(c),beat,duration:c.beat+c.duration-beat};
    });
    const progression = [...copy(original), ...tail];
    M.validateHarmonyRoute(progression);
    return progression;
  }

  // Keep the player's spelling and marker IDs wherever the sounding route agrees.
  // Merge only the changed harmonic intervals into a full-riff sibling.
  function placeLane(original, creation, source, replacement, start, end) {
    const before = lane.read(original.marks, start, end);
    if (before.error) throw Error(before.error);
    const delta = V.difference({events:[],progression:before.chords}, {events:[],progression:replacement}).harmony;
    const windows = [];
    for (const gap of delta) {
      const previous = windows.at(-1), finish = gap.beat + gap.duration;
      if (previous && Math.abs(gap.beat - previous.end) < EPS) previous.end = finish;
      else windows.push({from:gap.beat, end:finish});
    }
    const marks = original.marks.filter(m => m.lane === 'chord').sort((a,b) => a.t-b.t);
    const ids = new Set(original.marks.map(m => m.id));
    function add(t,text) {
      let id = 'lane' + creation.marks.length;
      while (ids.has(id)) id += '_';
      ids.add(id);
      creation.marks.push({id,lane:'chord',t,text});
    }
    for (const w of windows) {
      const left = start + w.from, right = start + w.end;
      if (marks.some(m => m.t >= start+source.length-EPS && m.t >= left-EPS && m.t < right-EPS))
        throw Error('The longer phrase would replace a later written chord. Keep this take as a separate sketch.');
      creation.marks = creation.marks.filter(m => m.lane !== 'chord' || m.t < left-EPS || m.t >= right-EPS);
      const boundaries = [...new Set([w.from,...replacement.flatMap(c => [c.beat,c.beat+c.duration])
        .filter(t => t > w.from+EPS && t < w.end-EPS)])].sort((a,b)=>a-b);
      for (const t of boundaries) {
        const cell = replacement.find(c => t >= c.beat-EPS && t < c.beat+c.duration-EPS);
        add(start+t, cell ? V.chordName(cell) : 'N.C.');
      }
      if (!marks.some(m => Math.abs(m.t-right)<EPS)) add(right, marks.findLast(m => m.t < right)?.text || 'N.C.');
    }
  }

  function place(source, result, {reach = 5} = {}) {
    if (!source?.creation || !source.events?.length || !result?.creation?.notes?.length)
      throw Error('Explore a development from the current riff first.');
    if (![3, 5, 7, 12].includes(+reach)) throw Error('Choose a supported new-note fret span.');
    reach = +reach;
    const original = copy(source.creation), part = copy(result.creation);
    if (!Number.isFinite(source.offset) || source.offset < 0 || !Number.isFinite(source.length) || source.length <= 0)
      throw Error('The source passage has invalid timing. Explore it again.');
    const groove=result.thumbGroove,exactLanding=!!result.connection?.position;
    const proposedSlaps=groove&&groove.origin!=='written'?part.notes.filter(n=>n.x.thumbSlap):[];
    if(groove)part.notes=part.notes.filter(n=>!n.x.thumbSlap);
    if(groove||exactLanding)reach=Math.min(reach,3);
    const ids = new Set(source.events.map(e => e.vault?.id || e.id));
    const removed = original.notes.filter(n => ids.has(n.id)), retained = original.notes.filter(n => !ids.has(n.id));
    if (removed.length !== ids.size) throw Error('The source notes changed. Explore the current riff again.');
    if (part.notes.length > 2048) throw Error('Select a shorter phrase before placing this development into the full riff.');
    for (const n of part.notes) {
      const valid = V.sanitizeNote(n);
      if (!valid || !Number.isFinite(pitch(part, n))) throw Error('This development contains invalid note data.');
      Object.assign(n, valid);
    }
    const route = part.lab?.progression || [];
    M.validateHarmonyRoute(route, {empty: true});
    const developedLength = extent(part);
    const start = source.offset, oldEnd = start + source.length, newEnd = start + developedLength, end = Math.max(oldEnd, newEnd);
    if (newEnd > oldEnd + EPS && retained.some(n => !n.x.thumbSlap && !n.x.sharedPercKind && n.t >= oldEnd - EPS && n.t < newEnd - EPS))
      throw Error('This longer answer would run into later notes. Keep it as a sketch, or develop a phrase at the end of the riff. Later notes are never moved.');
    if (retained.length + part.notes.length + proposedSlaps.length > 20000 || end > 65536)
      throw Error('The complete copy would exceed the visual editor’s limits. Keep this as a separate sketch.');

    const reused = [], additions = [], matched = new Set();
    for (const n of part.notes) {
      const at = n.t + start, midi = pitch(part, n);
      const old = n.x.role === 'melody' && removed.find(o => !matched.has(o.id) && pitch(original, o) === midi && Math.abs(o.t - at) < EPS && Math.abs(o.d - n.d) < EPS);
      if (old) { matched.add(old.id); reused.push(copy(old)); }
      else additions.push({...copy(n), t: at, midi});
    }
    if(exactLanding&&additions.some(n=>n.s===0&&retained.some(o=>o.x.thumbSlap&&o.t>=n.t-EPS&&o.t<n.t+n.d-EPS)))
      throw Error('A written thumb slap would interrupt this low-string lick. Choose a different route or keep the lick as a sketch.');
    const fixed = [...retained, ...reused];
    // This groove was fitted against the audible gates, including staccato and let-ring.
    const byTime=groove?[...fixed].sort((a,b)=>a.t-b.t):[];
    const gates=groove?M.replyGates(byTime.map(n=>({beat:n.t,duration:n.d,string:n.s,vault:{x:n.x}})),extent(original)+40,original.bpm):[];
    if(groove&&additions.some(n=>original.notes.some(o=>Math.abs(o.t-n.t)<EPS&&o.x.strum&&
      (n.x.strum==='brushDown'?o.x.strum==='brushDown':!['brushDown','brushUp'].includes(o.x.strum)))))
      throw Error('This stroke would regroup a written strum in the full riff. Keep the sketch or choose a different gesture.');
    const occupied = (groove?byTime.map((n,i)=>({...n,d:gates[i].duration})):sounding(original, fixed)).filter(n => !n.x.thumbSlap && n.t < end + 8 + EPS && n.t + n.d > start - EPS);
    if (occupied.length > 4096 || additions.length * Math.max(1, occupied.length) > 400000) throw Error('This passage has too many overlapping layers to fit safely. Select a shorter phrase or keep the sketch.');
    additions.sort((a, b) => a.t - b.t || (a.x.role === 'melody' ? -1 : 1) - (b.x.role === 'melody' ? -1 : 1) || b.midi - a.midi);
    let beam = [{notes: [], cost: 0}], repositioned = 0;
    const existingIds = new Set(fixed.map(n => n.id));
    const writtenWindow = n => ({...n, d: n.d + (n.x.lr ? Math.min(8, original.bpm / 10) : 0)});
    for (const [index, n] of additions.entries()) {
      let id = 'placed' + index; while (existingIds.has(id)) id += '_'; existingIds.add(id);
      const window = writtenWindow(n), context = occupied.filter(o => overlaps(o, window)), candidates = [];
      for (let s = 0; s < 6; s++) {
        // Keep the playable adjacent strings of a brush, including after capo conversion.
        if((groove||exactLanding)&&s!==n.s)continue;
        const f = n.midi - original.tuning[s] - original.capo;
        if (Number.isInteger(f) && f >= 0 && f <= 24 && !context.some(o => o.s === s)) candidates.push({s, f});
      }
      const next = [];
      for (const state of beam) for (const p of candidates) {
        const active = state.notes.map(writtenWindow).filter(o => overlaps(o, window));
        if (active.some(o => o.s === p.s)) continue;
        // Check at each actual attack, rather than combining notes that never sound together.
        const others = [...context, ...active], times = [n.t, ...others.filter(o => o.t > n.t && o.t < window.t + window.d).map(o => o.t)];
        if (times.some(t => {
          const heldAt = rows => rows.filter(o => o.t <= t + EPS && o.t + o.d > t + EPS).map(o => o.f).filter(Boolean);
          const fixedFrets = heldAt(context), newFrets = [...heldAt(active), ...(p.f ? [p.f] : [])];
          if (newFrets.length && Math.max(...newFrets) - Math.min(...newFrets) > reach) return true;
          if((groove||exactLanding)&&newFrets.length&&(fixedFrets.length+newFrets.length>4||
            Math.max(...fixedFrets,...newFrets)-Math.min(...fixedFrets,...newFrets)>3))return true;
          const before = fixedFrets.length ? Math.max(...fixedFrets) - Math.min(...fixedFrets) : 0;
          const frets = [...fixedFrets, ...newFrets];
          return frets.length && Math.max(...frets) - Math.min(...frets) > Math.max(reach, before);
        })) continue;
        const same = p.s === n.s && p.f === n.f && original.capo === part.capo && original.tuning.every((v, i) => v === part.tuning[i]);
        const safe = ['role', 'pm', 'dead', 'ghost', 'acc', 'stac', 'lr', 'swell', 'pick', 'strum', 'trem', 'rake', 'slap', 'pop'];
        const x = same ? copy(n.x) : V.techniques(Object.fromEntries(safe.filter(k => n.x[k] != null).map(k => [k, n.x[k]])));
        const placed = {id, s: p.s, f: p.f, t: n.t, d: n.d, v: n.v, x};
        const previous = state.notes.findLast(o => o.x.role === n.x.role), movement = previous ? Math.abs(previous.f - p.f) * .12 + Math.abs(previous.s - p.s) * .25 : 0;
        next.push({notes: [...state.notes, placed], cost: state.cost + (same ? 0 : 2) + movement + Math.abs(p.f - 5) * .04});
      }
      beam = next.sort((a, b) => a.cost - b.cost).slice(0, 48);
      if(!beam.length&&exactLanding)throw Error('A kept part occupies a fret or string this lick needs. Keep the isolated lick or try a different route or landing.');
      if (!beam.length) throw Error('The new notes cannot fit around the kept guitar parts without cutting a note or widening the grip. Try a wider new-note fret span, fewer added notes, another branch, or keep the isolated sketch.');
    }
    const fitted = beam[0].notes;
    for (const n of fitted) {
      const inPart = additions.find(o => Math.abs(o.t - n.t) < EPS && o.midi === pitch(original, n) && Math.abs(o.d - n.d) < EPS);
      if (inPart && (inPart.s !== n.s || inPart.f !== n.f || original.capo !== part.capo || original.tuning.some((v, i) => v !== part.tuning[i]))) repositioned++;
    }
    for(const [i,n] of proposedSlaps.entries()){
      let id='placedthumb'+i;while(existingIds.has(id))id+='_';existingIds.add(id);
      fitted.push({...copy(n),id,t:n.t+start});
    }
    const creation = copy(original);
    creation.id = part.id;
    creation.name = V.branchName(original.name, result.title || part.lab?.branchLabel, ' · full riff');
    // Preserve the original ordering of kept notes. Extra notes are sorted only on the new copy.
    creation.notes = [...fixed, ...fitted].sort((a, b) => a.t - b.t || a.s - b.s);
    // Suggested routes sometimes include an unsounded tail. Only the actual passage is replaced.
    const replacement = route.filter(c => c.beat < end - start - EPS).map(c => ({...copy(c), duration: Math.min(c.duration, end - start - c.beat)}));
    const fromLane = part.lab?.recipe?.harmonySource === 'markers';
    const savedPickup = result.bridge?.pickup && part.lab?.recipe?.harmonySource === 'chosen' && source.progression?.length;
    const echoRoute = result.pace && replacement.length && !fromLane;
    // These arrangements add a part over the source harmony. Preserve independent authored layers.
    const keepWrittenHarmony = (result.meeting || groove || exactLanding) && (original.lab?.progression?.length || original.marks.some(m => m.lane === 'chord'));
    const routeChanged = !!replacement.length && !fromLane && !savedPickup && !echoRoute && !keepWrittenHarmony;
    if (echoRoute) {
      const proposed = replacement.map(c => ({...copy(c),beat:c.beat+start}));
      const originalRoute = original.lab?.progression;
      creation.lab = {...creation.lab,progression:appendEchoHarmony(originalRoute,proposed,oldEnd,end)};
      const hasMarks = original.marks.some(m => m.lane === 'chord');
      if (!hasMarks && !originalRoute?.length) placeLane(original,creation,source,replacement,start,end);
    }
    if (savedPickup) {
      const inserted = result.bridge.chords.map(c => ({...copy(c), beat:start+c.beat}));
      const progression = [...copy(original.lab.progression), ...inserted].sort((a,b) => a.beat-b.beat);
      M.validateHarmonyRoute(progression);
      creation.lab = {...creation.lab, progression};
    }
    if (savedPickup || echoRoute && part.lab.recipe.harmonySource === 'chosen') {
      // Some older riffs also mirror their saved route in the Chords lane.
      // Update a mirror in place. An independently authored lane retains its own changes.
      const written = lane.read(original.marks, start, start+source.length);
      if (!written.error && !V.difference({events:[],progression:written.chords}, {events:[],progression:source.progression}).harmony.length)
        placeLane(original, creation, source, replacement, start, end);
    }
    if (fromLane && !keepWrittenHarmony) placeLane(original, creation, source, replacement, start, end);
    if (routeChanged) {
      creation.lab = {...creation.lab, progression: routeInWindow(original.lab?.progression, replacement, start, end)};
      creation.marks = creation.marks.filter(m => m.lane !== 'chord' || m.t < start - EPS || m.t >= end - EPS);
      const resumed = creation.lab.progression.filter(c => Math.abs(c.beat - end) < EPS);
      for (const c of resumed) if (!creation.marks.some(m => m.lane === 'chord' && Math.abs(m.t - end) < EPS))
        {let id = 'resumed' + creation.marks.length; while (creation.marks.some(m => m.id === id)) id += '_'; creation.marks.push({id, lane: 'chord', t: end, text: V.chordName(c)});}
    }
    const markIds = new Set(creation.marks.map(m => m.id));
    for (const [i, m] of part.marks.entries()) {
      if (m.lane === 'chord' && !routeChanged) continue;
      const t = m.t + start;
      if (creation.marks.some(o => o.lane === m.lane && Math.abs(o.t - t) < EPS && o.text === m.text)) continue;
      let id = 'placedmark' + i; while (markIds.has(id)) id += '_'; markIds.add(id);
      creation.marks.push({...copy(m), id, t});
    }
    if (creation.marks.length > 2000) throw Error('The complete copy has too many markers. Keep this development as a sketch.');
    creation.bars = Math.max(original.bars, Math.ceil(extent(creation) / (original.ts[0] * 4 / original.ts[1])));
    const placement = {kind: 'in-riff', sourceOffset: start, sourceLength: source.length, developedLength, reach, referenceKey: part.lab?.key, referenceMode: part.lab?.mode, preservedNotes: retained.length, reusedNotes: reused.length, newPositions: repositioned, extendedBeats: Math.max(0, newEnd - oldEnd)};
    creation.lab = {...creation.lab, sourceId: original.id, sourceName: original.name, sourceKind: 'vault', branchLabel: result.title || 'Development', settings: {...copy(original.lab?.settings || {}), ...(fromLane ? {harmony:'markers'} : echoRoute ? {harmony:'chosen'} : {}), scope: 'whole'}, key: original.lab?.key ?? part.lab?.key, mode: original.lab?.mode || part.lab?.mode, recipe: {...copy(part.lab?.recipe || {}), placement}};
    const delta = V.difference({events: noteEvents(original)}, {events: noteEvents(creation)});
    if(groove){
      delta.start=Math.min(delta.start,start+groove.groups[0].beat,...proposedSlaps.map(n=>start+n.t));
      delta.end=Math.max(delta.end,...proposedSlaps.map(n=>start+n.t+n.d));
    }
    if (!delta.added.length && !delta.removed.length) throw Error('This placement has the same sounding notes and timing as the original. Keep exploring for a musical change.');
    return {creation, original, placement, delta, preservedIds: retained.map(n => n.id), reusedIds: reused.map(n => n.id), newIds: fitted.map(n => n.id)};
  }

  function auditions(plan) {
    const start = Math.max(0, plan.delta.start - 1), end = Math.min(Math.max(extent(plan.original), extent(plan.creation)) + 1, plan.delta.end + 1);
    const local = c => plan.creation.lab?.recipe?.kind==='thumb-groove'?V.thumbClip(c,start,end):V.excerpt({...copy(c), notes: sounding(c).map(n => ({...n, x: {...n.x, lr: false}}))}, start, end);
    return {original: local(plan.original), developed: local(plan.creation), start, end, length: end - start, full: copy(plan.creation), fullLength: Math.max(extent(plan.creation), extent({...plan.creation, notes: sounding(plan.creation)}))};
  }

  return {place, auditions, sounding, routeInWindow};
});
