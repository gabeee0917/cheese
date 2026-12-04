  /* ---------- My modes (Guitar Lab, Dec 2026) ----------
     Your own modes beside All, Intervals, Keys and Chords: a name, the drills
     it asks, and (if you like) a difficulty it switches to. Made and changed in
     Settings → My modes, saved with the rest of your progress (in settings.modes).
     A mode asks exactly its own drills; the drill switches in Settings are for
     All and the three built-in sections. */
  const MODE_MAX = 30, MY = 'my:';
  const modeList = () => (Array.isArray(S.settings.modes) ? S.settings.modes : (S.settings.modes = []));
  const modeById = id => modeList().find(m => m.id === id) || null;
  function myMode() {
    const s = S.settings.section;
    return typeof s === 'string' && s.startsWith(MY) ? modeById(s.slice(MY.length)) : null;
  }
  function myModeSection() {
    const m = myMode();
    return m ? { name: m.name, ids: m.drills.filter(id => Q.DRILL[id]), mine: true } : null;
  }
  const isSectionId = id => SECTION_IDS.includes(id) || (typeof id === 'string' && id.startsWith(MY) && !!modeById(id.slice(MY.length)));
  /* Saved modes are kept as they are: a drill id this version does not know is
     kept in the mode (and skipped when asking), never dropped. */
  function sanitizeModes(arr) {
    if (!Array.isArray(arr)) return [];
    const out = [], seen = new Set();
    arr.forEach(m => {
      if (!m || typeof m !== 'object' || out.length >= MODE_MAX) return;
      const id = typeof m.id === 'string' && /^[a-z0-9]{1,24}$/.test(m.id) ? m.id : null;
      if (!id || seen.has(id)) return;
      seen.add(id);
      const drills = Array.isArray(m.drills) ? [...new Set(m.drills.filter(d => typeof d === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(d)))] : [];
      out.push({
        id,
        name: (typeof m.name === 'string' && m.name.trim() ? m.name.trim() : 'My mode').slice(0, 40),
        drills,
        level: LEVEL_IDS.includes(m.level) ? m.level : null,
        made: Number(m.made) || 0,
      });
    });
    return out;
  }
  function modeSummary(m) {
    const ids = m.drills.filter(id => Q.DRILL[id]), n = ids.length;
    const lv = m.level ? (LEVELS.find(l => l.id === m.level) || {}).name : null;
    return `${n} drill${n === 1 ? '' : 's'} · ${lv || 'any difficulty'}`
      + (n ? ': ' + ids.slice(0, 4).map(id => Q.DRILL[id].name).join(', ') + (n > 4 ? '…' : '') : '');
  }
  /* The row of your modes under the section switch on the Quiz tab. */
  function myModesRow() {
    const row = el('div', 'my-modes');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'My modes');
    const mine = modeList();
    mine.forEach(m => {
      const b = button('cf-chip my-chip', m.name, () => setSection(MY + m.id));
      b.dataset.mymode = m.id;
      b.title = modeSummary(m);
      b.setAttribute('aria-pressed', String(S.settings.section === MY + m.id));
      row.append(b);
    });
    const add = button('cf-chip my-chip my-new', mine.length ? '+ New mode' : '+ Make your own mode', () => openModeEditor(null));
    add.title = 'Pick the drills it asks and save it as a mode of your own';
    row.append(add);
    return row;
  }
  /* Settings → My modes */
  function myModesSettings(v) {
    const g = group('My modes');
    g.id = 'myModes';
    g.append(el('p', 'group-note', 'Your own modes sit next to All, Intervals, Keys and Chords on the Quiz tab. '
      + 'Pick the drills a mode asks and, if you like, the difficulty it uses. They are saved with your progress.'));
    const list = el('div', 'list my-list');
    list.id = 'myModeList';
    g.append(list);
    const ed = el('div', 'custom-ed my-ed');
    ed.id = 'myModeEd';
    ed.hidden = true;
    g.append(ed);
    const add = button('btn primary block my-add', '+ New mode', () => openModeEditor(null));
    add.id = 'myModeAdd';
    g.append(add);
    v.append(g);
    renderModeList();
    renderModeEditor();
  }
  function renderModeList() {
    const list = $('#myModeList');
    if (!list) return;
    list.innerHTML = '';
    const mine = modeList();
    if (!mine.length) list.append(el('p', 'row-sub my-empty', 'No modes of your own yet.'));
    mine.forEach(m => {
      const row = el('div', 'row my-row');
      row.dataset.mymode = m.id;
      const main = el('div', 'row-main');
      main.append(el('p', 'row-label', m.name), el('p', 'row-sub', modeSummary(m)));
      const acts = el('div', 'my-acts');
      if (S.modeDel === m.id) {
        acts.append(el('span', 'my-ask', 'Delete it?'),
          button('btn text my-del-yes', 'Delete', () => deleteMode(m.id)),
          button('btn text', 'Keep', () => { S.modeDel = null; renderModeList(); }));
      } else {
        acts.append(
          button('btn text my-use', 'Use', () => { setSection(MY + m.id); showView('quiz'); }),
          button('btn text my-edit', 'Edit', () => openModeEditor(m.id)),
          button('btn text my-del', 'Delete', () => { S.modeDel = m.id; renderModeList(); }));
      }
      row.append(main, acts);
      list.append(row);
    });
    if (S.modeMsg) {
      const p = el('p', 'group-note my-msg');
      p.append(document.createTextNode(S.modeMsg.text + ' '));
      if (S.modeMsg.undo) p.append(button('btn text my-back', '↶ Bring it back', () => restoreMode()));
      list.append(p);
    }
  }
  function openModeEditor(id) {
    if (S.view !== 'settings') showView('settings');
    const m = id ? modeById(id) : null;
    const start = m ? m.drills.filter(x => Q.DRILL[x]) : (curSection() ? sectionPool() : usableDrills());
    S.modeDraft = { id: m ? m.id : null, name: m ? m.name : '', drills: new Set(start), level: m ? m.level : null, err: '' };
    S.modeOpen = new Set();
    S.modeMsg = null;
    renderModeList();
    renderModeEditor();
    const ed = $('#myModeEd');
    if (ed) {
      try { ed.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* older browsers */ }
      const nm = $('#myModeName');
      if (nm && !m) setTimeout(() => { try { nm.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 250);
    }
  }
  function modeCounts() {
    const D = S.modeDraft;
    if (!D) return;
    document.querySelectorAll('#myModeEd .my-dg').forEach(g => {
      const ids = Q.DRILLS.filter(d => d.group === g.dataset.mygroup);
      const on = ids.filter(d => D.drills.has(d.id)).length;
      const c = g.querySelector('.dg-count');
      if (c) c.textContent = `${on} of ${ids.length}`;
      g.classList.toggle('none-on', on === 0);
    });
    const n = DRILL_IDS.filter(x => D.drills.has(x)).length, t = $('#myModeTotal');
    if (t) t.textContent = n ? `${n} drill${n === 1 ? '' : 's'} in this mode.` : 'No drills yet: pick at least one.';
  }
  function renderModeEditor() {
    const ed = $('#myModeEd'), D = S.modeDraft, add = $('#myModeAdd');
    if (!ed) return;
    ed.hidden = !D;
    if (add) add.hidden = !!D;
    ed.innerHTML = '';
    if (!D) return;
    ed.append(el('p', 'ce-label my-ed-title', D.id ? 'Change this mode' : 'A new mode'));
    const name = el('input', 'my-name');
    name.type = 'text';
    name.id = 'myModeName';
    name.maxLength = 40;
    name.placeholder = 'Name it, for example Neck and keys';
    name.setAttribute('aria-label', 'Mode name');
    name.value = D.name;
    name.addEventListener('input', () => { D.name = name.value; });
    name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveMode(false); } });
    ed.append(name);
    ed.append(el('p', 'ce-label', 'Start from'));
    const from = el('div', 'presets my-from');
    [['Intervals', SECTIONS.intervals.ids], ['Keys', SECTIONS.keys.ids], ['Chords', SECTIONS.chords.ids],
      ...PRESETS.map(p => [p.name, p.drills || DRILL_IDS]), ['The drills on now', usableDrills()], ['Nothing', []]]
      .forEach(([n, ids]) => from.append(button('preset', n, () => {
        D.drills = new Set(ids.filter(x => Q.DRILL[x]));
        renderModeEditor();
      })));
    ed.append(from);
    ed.append(el('p', 'ce-label', 'Drills it asks'));
    const list = el('div', 'list drill-list my-drills');
    Q.GROUPS.forEach(grp => {
      const inGroup = Q.DRILLS.filter(d => d.group === grp);
      const wrap = el('details', 'my-dg');
      wrap.dataset.mygroup = grp;
      if (S.modeOpen.has(grp)) wrap.open = true;
      wrap.addEventListener('toggle', () => { S.modeOpen[wrap.open ? 'add' : 'delete'](grp); });
      const sum = el('summary');
      sum.append(el('span', 'dg-name', grp), el('span', 'dg-count'));
      wrap.append(sum);
      const body = el('div', 'dg-body');
      const all = el('div', 'dg-all');
      all.append(
        button('btn text', 'All on', e => { e.preventDefault(); inGroup.forEach(d => D.drills.add(d.id)); renderModeEditor(); }),
        button('btn text', 'All off', e => { e.preventDefault(); inGroup.forEach(d => D.drills.delete(d.id)); renderModeEditor(); }),
      );
      body.append(all);
      inGroup.forEach(d => body.append(switchRow(d.name, d.eg, () => D.drills.has(d.id), val => {
        if (val) D.drills.add(d.id); else D.drills.delete(d.id);
        D.err = '';
        const er = $('#myModeErr');
        if (er) er.hidden = true;
        modeCounts();
      })));
      wrap.append(body);
      list.append(wrap);
    });
    ed.append(list);
    const total = el('p', 'group-note my-total');
    total.id = 'myModeTotal';
    ed.append(total);
    ed.append(el('p', 'ce-label', 'Difficulty'));
    const seg = el('div', 'seg wide my-level');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Difficulty for this mode');
    [[null, 'Any'], ...LEVELS.map(l => [l.id, l.short || l.name])].forEach(([val, txt]) => {
      const b = button(null, txt, () => { D.level = val; renderModeEditor(); });
      b.dataset.mylevel = String(val);
      b.setAttribute('aria-pressed', String(D.level === val));
      seg.append(b);
    });
    ed.append(seg);
    ed.append(el('p', 'group-note', D.level
      ? `Picking this mode switches the difficulty to ${(LEVELS.find(l => l.id === D.level) || {}).name}${D.level === 'custom' ? ' (your Custom dials)' : ''}.`
      : 'Any: the mode uses whatever difficulty you have picked.'));
    const err = el('p', 'group-note my-err');
    err.id = 'myModeErr';
    err.textContent = D.err || '';
    err.hidden = !D.err;
    ed.append(err);
    const acts = el('div', 'my-ed-acts');
    acts.append(
      button('btn primary my-save', D.id ? 'Save changes' : 'Save mode', () => saveMode(false)),
      button('btn my-save-start', 'Save and start', () => saveMode(true)),
      button('btn text my-cancel', 'Cancel', () => { S.modeDraft = null; renderModeEditor(); }),
    );
    ed.append(acts);
    modeCounts();
  }
  function saveMode(start) {
    const D = S.modeDraft;
    if (!D) return;
    const fail = msg => { D.err = msg; const er = $('#myModeErr'); if (er) { er.textContent = msg; er.hidden = false; } };
    const ids = DRILL_IDS.filter(x => D.drills.has(x));
    if (!ids.length) return fail('Pick at least one drill for this mode.');
    const mine = modeList();
    if (!D.id && mine.length >= MODE_MAX) return fail(`You can keep up to ${MODE_MAX} modes. Delete one to make room.`);
    let name = (D.name || '').trim().slice(0, 40);
    if (!name) { let n = mine.length + (D.id ? 0 : 1); while (mine.some(m => m.name === 'My mode ' + n)) n++; name = 'My mode ' + n; }
    if (mine.some(m => m.id !== D.id && m.name.toLowerCase() === name.toLowerCase())) return fail('You already have a mode with that name.');
    let m = D.id ? modeById(D.id) : null;
    if (m) {
      m.name = name;
      m.drills = ids.concat(m.drills.filter(x => !Q.DRILL[x]));
      m.level = D.level;
    } else {
      m = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, drills: ids, level: D.level, made: Date.now() };
      mine.push(m);
    }
    S.modeDraft = null;
    S.modeMsg = { text: `Saved “${name}”.` };
    touched();
    renderModeEditor();
    renderModeList();
    const here = S.settings.section === MY + m.id;
    if (here) {
      if (m.level && m.level !== S.settings.level) changeSetting('level', m.level);
      buildDrillBag();
      S.stale = true;
    }
    if (start) {
      if (!here) setSection(MY + m.id);
      showView('quiz');
    } else if (S.atStart) renderStart();
    else renderSection();
  }
  function deleteMode(id) {
    const mine = modeList(), i = mine.findIndex(m => m.id === id);
    if (i < 0) return;
    const [m] = mine.splice(i, 1);
    const was = S.settings.section === MY + id;
    S.modeGone = { m, i, was };
    S.modeDel = null;
    if (S.modeDraft && S.modeDraft.id === id) { S.modeDraft = null; renderModeEditor(); }
    S.modeMsg = { text: `Deleted “${m.name}”.`, undo: true };
    if (was) { S.settings.section = 'all'; buildDrillBag(); S.stale = true; }
    touched();
    renderModeList();
    if (S.atStart) renderStart(); else renderSection();
  }
  function restoreMode() {
    const g = S.modeGone;
    if (!g) return;
    const mine = modeList();
    if (!mine.some(m => m.id === g.m.id)) mine.splice(Math.min(g.i, mine.length), 0, g.m);
    S.modeGone = null;
    S.modeMsg = { text: `“${g.m.name}” is back.` };
    if (g.was) { S.settings.section = MY + g.m.id; buildDrillBag(); S.stale = true; }
    touched();
    renderModeList();
    if (S.atStart) renderStart(); else renderSection();
  }

