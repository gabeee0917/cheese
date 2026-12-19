/* Guitar Lab bridge — runs first inside each embedded tool (Ear studio, Key Chain,
   Theory Quizzer). The tool's own code is left as it was; this only connects it
   to the site around it:
   1. the site's colours and fonts, light or dark, kept in step with the site;
   2. the tool's height, so the page scrolls as one page (no box inside a box);
   3. inside the Claude app, Ask Claude (sample) and downloads go through the
      site; everything else falls back to this browser's storage, as on GitHub Pages;
   4. Stop all and leaving the page silence the tool and close the mic;
   5. ⌘K / Ctrl K still opens the site search. */
(function () {
  var P = null;
  try { if (window.parent && window.parent !== window && window.parent.document) P = window.parent; } catch (e) { P = null; }
  var root = document.documentElement;
  root.setAttribute('data-gl-embed', window.__GL_EMBED || 'app');

  /* 1. Theme: the site's tokens, copied as inline custom properties so they win
     over the tool's own light and dark palettes. */
  var MAP = {
    canvas: 'canvas', surface: 'surface', ink: 'ink', 'ink-2': 'ink-2', 'ink-3': 'ink-3', hair: 'hair',
    accent: 'accent', 'accent-ink': 'accent-ink', 'accent-tint': 'accent-tint',
    good: 'good', 'good-tint': 'good-tint', bad: 'bad', 'bad-tint': 'bad-tint', warn: 'warn',
    'seg-bg': 'seg-bg', 'seg-thumb': 'seg-thumb', key: 'surface', 'key-alt': 'fill', 'key-press': 'fill',
    'switch-off': 'hair-solid', 'switch-on': 'accent', font: 'font', 'font-round': 'font',
    'gl-fill': 'fill', 'gl-hair-solid': 'hair-solid', 'gl-shadow': 'shadow', 'gl-sand': 'sand', 'gl-gold': 'gold'
  };
  function lum(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return 1;
    var p = m[1].split(',').map(parseFloat);
    return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
  }
  function theme() {
    if (!P) return;
    var pr = P.document.documentElement, cs = P.getComputedStyle(pr), st = root.style, k, v;
    var bg = P.getComputedStyle(P.document.body || pr).backgroundColor;
    var dark = lum(bg) < 0.4;
    for (k in MAP) {
      v = cs.getPropertyValue('--' + MAP[k]).trim();
      if (v) st.setProperty('--' + k, v);
    }
    var warn = cs.getPropertyValue('--warn').trim() || '#a66629';
    var hair = cs.getPropertyValue('--hair').trim() || '#e3e8df';
    if (!cs.getPropertyValue('--bad-tint').trim()) st.setProperty('--bad-tint', 'color-mix(in srgb, ' + (cs.getPropertyValue('--bad').trim() || '#b94f43') + ' 16%, transparent)');
    st.setProperty('--warn-tint', 'color-mix(in srgb, ' + warn + ' 17%, transparent)');
    st.setProperty('--key-shadow', '0 0 0 1px ' + hair);
    st.setProperty('--seg-shadow', dark ? '0 1px 3px rgba(0,0,0,.45)' : '0 1px 3px rgba(37,57,46,.14)');
    st.setProperty('color-scheme', dark ? 'dark' : 'light');
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-gl-theme', dark ? 'dark' : 'light');
    try { window.dispatchEvent(new Event('gl-theme')); } catch (e) { /* old browser */ }
  }
  theme();
  if (P) {
    try {
      new P.MutationObserver(theme).observe(P.document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette', 'class'] });
      if (P.document.body) new P.MutationObserver(theme).observe(P.document.body, { attributes: true, attributeFilter: ['data-theme', 'class'] });
      P.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { setTimeout(theme, 30); });
    } catch (e) { /* theme stays as loaded */ }
  }

  /* The site's own letters (Helvetica, embedded in the page). */
  if (P) {
    try {
      var css = '';
      for (var i = 0; i < P.document.styleSheets.length; i++) {
        var rules;
        try { rules = P.document.styleSheets[i].cssRules; } catch (e) { continue; }
        for (var j = 0; j < rules.length; j++) if (rules[j].type === 5 && /^"?GL/.test(rules[j].style.getPropertyValue('font-family'))) css += rules[j].cssText + '\n';
      }
      if (css) { var fs = document.createElement('style'); fs.setAttribute('data-gl', 'fonts'); fs.textContent = css; document.head.appendChild(fs); }
    } catch (e) { /* system fonts it is */ }
  }

  /* 2. Height: the frame is always exactly as tall as the tool. */
  function frame() { try { return window.frameElement; } catch (e) { return null; } }
  var lastH = 0;
  function fit() {
    var f = frame(), b = document.body;
    if (!f || !b) return;
    var h = Math.ceil(b.getBoundingClientRect().height);
    if (h && Math.abs(h - lastH) > 1) { lastH = h; f.style.height = h + 'px'; }
  }
  window.__glFit = fit;
  function watch() {
    fit();
    try { new ResizeObserver(fit).observe(document.body); } catch (e) { setInterval(fit, 400); }
    window.addEventListener('resize', fit);
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  window.addEventListener('load', fit);

  /* 3. Inside the Claude app: Ask Claude and downloads through the site.
     Anything else (db, user) answers null, so progress stays in this browser. */
  try {
    var pc = P && P.claude;
    if (pc && typeof pc.use === 'function') {
      var wrapSample = function (fn) {
        if (typeof fn !== 'function') return fn;
        var conv = function (input, opts) {
          var o = {}, k;
          opts = opts || {};
          for (k in opts) if (k !== 'signal') o[k] = opts[k];
          if (opts.signal) {
            var ac = new P.AbortController();
            if (opts.signal.aborted) ac.abort(); else opts.signal.addEventListener('abort', function () { ac.abort(); });
            o.signal = ac.signal;
          }
          if (typeof input !== 'string') input = P.JSON.parse(JSON.stringify(input));
          return [input, o];
        };
        var w = function (input, opts) { var a = conv(input, opts); return fn(a[0], a[1]); };
        if (typeof fn.json === 'function') w.json = function (input, opts) { var a = conv(input, opts); return fn.json(a[0], a[1]); };
        if (typeof fn.limits === 'function') w.limits = function () { return fn.limits(); };
        return w;
      };
      window.claude = {
        use: function (name) {
          if (name === 'sample') return pc.use('sample').then(wrapSample);
          if (name === 'downloads') return pc.use('downloads').then(function (dl) {
            if (!dl) return dl;
            return {
              save: function (o) {
                var d = o && o.data;
                try { if (d && typeof d !== 'string') d = new P.Blob([d], { type: d.type || '' }); } catch (e) { /* send as is */ }
                return dl.save({ filename: o.filename, data: d });
              }
            };
          });
          return Promise.resolve(null);
        }
      };
    }
  } catch (e) { /* standalone */ }

  /* 4. Sound: every audio context the tool makes, so Stop all can quiet it. */
  var ctxs = [];
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      var Wrapped = function (o) { var c = o ? new AC(o) : new AC(); ctxs.push(c); return c; };
      Wrapped.prototype = AC.prototype;
      window.AudioContext = Wrapped;
      if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
    }
  } catch (e) { /* leave audio alone */ }
  var els = [];
  try {
    var A0 = window.Audio;
    if (A0) {
      var WrappedAudio = function (src) { var a = src === undefined ? new A0() : new A0(src); els.push(a); return a; };
      WrappedAudio.prototype = A0.prototype;
      window.Audio = WrappedAudio;
    }
  } catch (e) { /* leave audio elements alone */ }
  /* Mics: the site hears how many mic tracks this tool has open (14 Dec 2026), so the metronome can play louder while an
     iPhone sends sound through its call speaker, and the iPhone goes back to its loudspeaker once every mic is closed. */
  try {
    var md = navigator.mediaDevices, mics = [], micId = 'f' + Math.random().toString(36).slice(2), lastN = -1, micT = 0;
    var micReport = function () {
      mics = mics.filter(function (t) { return t.readyState === 'live'; });
      if (mics.length !== lastN) { lastN = mics.length; try { if (P && P.GuitarLabMic) P.GuitarLabMic.report(micId, lastN); } catch (e) { /* site gone */ } }
      clearTimeout(micT); if (mics.length) micT = setTimeout(micReport, 700);
    };
    if (md && typeof md.getUserMedia === 'function') {
      var gum = md.getUserMedia.bind(md);
      md.getUserMedia = function (c) {
        return gum(c).then(function (st) {
          try { st.getAudioTracks().forEach(function (t) { mics.push(t); t.addEventListener('ended', micReport); }); micReport(); } catch (e) { /* not a stream */ }
          return st;
        });
      };
    }
    window.addEventListener('pagehide', function () { try { if (P && P.GuitarLabMic) P.GuitarLabMic.report(micId, 0); } catch (e) { /* gone */ } });
  } catch (e) { /* leave the mic alone */ }
  window.__glStop = function () {
    try { if (typeof window.__glAppStop === 'function') window.__glAppStop(); } catch (e) { /* tool's own stop failed */ }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* no speech */ }
    els.forEach(function (a) { try { a.pause(); } catch (e) { /* gone */ } });
    if (typeof window.__glAppStop !== 'function') ctxs.forEach(function (c) { try { if (c.state === 'running') c.suspend(); } catch (e) { /* gone */ } });
  };
  // A context paused by Stop all wakes on the next tap inside the tool.
  // iPhone Safari (19 Dec 2026): a tap also wakes a context the phone paused after a call, Siri or the lock screen
  // ('interrupted'), and asks for the media volume so the ring/silent switch does not mute the site. Not while a mic is open.
  var micLive = function () {
    try { if (mics.length) return true; } catch (e) { /* no mic tracking */ }
    try { return !!(P && P.GuitarLabMic && P.GuitarLabMic.live() > 0); } catch (e) { return false; }
  };
  var wakeSound = function () {
    try { var s = navigator.audioSession; if (s && !micLive() && s.type !== 'playback') s.type = 'playback'; } catch (e) { /* not an iPhone */ }
    ctxs.forEach(function (c) {
      try { if (c.state === 'suspended' || c.state === 'interrupted') { var r = c.resume(); if (r && r.catch) r.catch(function () {}); } } catch (e) { /* gone */ }
    });
    try { if (P && P.__glSoundKeeper) P.__glSoundKeeper.wake(); } catch (e) { /* site gone */ }
  };
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(function (t) { document.addEventListener(t, wakeSound, true); });

  /* Practice ideas and links from the site: open a view, press a few buttons. */
  window.__glGo = function (o) {
    o = o || {};
    var steps = [];
    if (o.view) steps.push('#tab-' + o.view);
    (o.clicks || []).forEach(function (c) { steps.push(c); });
    var i = 0;
    (function next() {
      if (i >= steps.length) { fit(); return; }
      var el = document.querySelector(steps[i++]);
      if (el) el.click();
      setTimeout(next, 90);
    })();
  };

  /* 5. ⌘K / Ctrl K: the site's search, even with the focus in here. */
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K') && P) {
      e.preventDefault();
      try { P.document.dispatchEvent(new P.KeyboardEvent('keydown', { key: 'k', metaKey: e.metaKey, ctrlKey: e.ctrlKey, bubbles: true })); } catch (x) { /* no search */ }
    }
  });
})();
