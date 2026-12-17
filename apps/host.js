/* Ear studio, Key Chain and Theory Quizzer: each runs in a frame on its own page,
   opened the first time you visit that page, sized to its content so the page
   scrolls as one. Leaving the page or pressing Stop all quiets it. */
(function () {
  const D = document;
  const PAGES = { earStudio: 'ear', keyChain: 'keychain', theoryQuiz: 'quiz', fretRecall: 'fretrecall', grooves: 'grooves', licks: 'licks' };
  const state = {};
  const pageOf = id => D.getElementById(id);
  const frameOf = id => { const p = pageOf(id); return p && p.querySelector('iframe.glAppFrame'); };
  function ensure(id) {
    if (state[id]) return state[id].ready;
    const f = frameOf(id), src = (window.GL_APP_SRC || {})[PAGES[id]];
    if (!f || !src) return Promise.resolve(null);
    let done;
    const ready = new Promise(r => { done = r; });
    state[id] = { ready, loaded: false };
    f.addEventListener('load', () => {
      state[id].loaded = true;
      pageOf(id).classList.add('glAppReady');
      try { f.contentWindow.__glFit && f.contentWindow.__glFit(); } catch (e) { /* sized on its own */ }
      done(f);
    }, { once: true });
    f.srcdoc = src;
    return ready;
  }
  function stop(id) {
    const f = frameOf(id);
    try { if (state[id] && state[id].loaded && f.contentWindow.__glStop) f.contentWindow.__glStop(); } catch (e) { /* frame gone */ }
  }
  function activeId() {
    for (const id in PAGES) { const p = pageOf(id); if (p && p.classList.contains('active')) return id; }
    return null;
  }
  let current = null;
  function sync() {
    const a = activeId();
    if (a) ensure(a);
    if (current && current !== a) stop(current);
    current = a;
  }
  function init() {
    for (const id in PAGES) { const p = pageOf(id); if (p) new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ['class'] }); }
    sync();
    D.addEventListener('click', e => { if (e.target.closest && e.target.closest('#stop-all')) for (const id in PAGES) stop(id); }, true);
    // Links inside the pages' intros: data-app-go="view" opens that part of the tool.
    D.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-app-go]');
      if (!b) return;
      const page = b.closest('.glAppPage');
      if (page) { e.preventDefault(); window.GuitarLabApps.go(page.id, JSON.parse(b.dataset.appGo)); }
    });
  }
  window.GuitarLabApps = {
    ensure,
    frame: frameOf,
    stopAll: () => { for (const id in PAGES) stop(id); },
    go(id, o) {
      return ensure(id).then(f => new Promise(res => {
        if (!f) return res(false);
        setTimeout(() => {
          try { f.contentWindow.__glGo(o || {}); } catch (e) { /* not ready */ }
          if (o && o.scroll !== false) { try { f.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* fine */ } }
          res(true);
        }, 80);
      }));
    },
  };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
