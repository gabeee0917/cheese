/* Sound on iPhone Safari (19 Dec 2026, Maddie: "I can't hear anything ... it's Safari on the iPhone ... it works in Google
   Chrome ... it used to work on Safari before"). Two things silence a web page in Safari that Chrome on the same iPhone does
   not: the ring/silent switch (Safari treats a page's sound like a notification and mutes it unless the page says it is a
   player), and an "interrupted" audio context (after a call, Siri, another app's sound or the lock screen, WebKit stops the
   context until a tap asks for it back; code that only resumes a 'suspended' context never asks). On every tap this asks to
   play as a player through the loudspeaker (not while a mic is open: the tools need the call route then) and wakes any
   interrupted context. A context the site stopped on purpose ('suspended', e.g. Stop all) is left alone. Runs first in the
   head, so it sees every audio context the page makes; the embedded tools get the same from apps/bridge.js. */
(function () {
  var W = window;
  if (W.__glSoundKeeper) return;
  var ctxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (n) {
    var AC = W[n];
    if (typeof AC !== 'function' || AC.__glKept) return;
    var K = function () {
      var c = Reflect.construct(AC, arguments);
      ctxs.push(c);
      return c;
    };
    K.prototype = AC.prototype;
    K.__glKept = true;
    try { Object.setPrototypeOf(K, AC); } catch (e) { /* static members stay on AC */ }
    W[n] = K;
  });
  function micOpen() { try { return !!(W.GuitarLabMic && W.GuitarLabMic.live() > 0); } catch (e) { return false; } }
  function wake() {
    try {
      var s = navigator.audioSession;
      if (s && !micOpen() && s.type !== 'playback') s.type = 'playback';
    } catch (e) { /* not an iPhone, or no audio session API */ }
    for (var i = 0; i < ctxs.length; i++) {
      var c = ctxs[i];
      try {
        if (c.state === 'interrupted') { var p = c.resume(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) { /* closed */ }
    }
  }
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(function (t) {
    W.addEventListener(t, wake, { capture: true, passive: true });
  });
  W.__glSoundKeeper = { wake: wake, contexts: function () { return ctxs.slice(); } };
})();
