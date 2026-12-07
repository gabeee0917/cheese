/* The writing tools run beside the shared editor. Explicit keeps create copies. */
(function () {
  'use strict';
  const W = window, D = document, S = W.GuitarLabSharedData;
  let dialog, frame, ready;
  const clone = value => JSON.parse(JSON.stringify(value));

  function riffSignature(riff) {
    const {view, updated, created, ...content} = riff;
    return S.fingerprint(content);
  }

  function message(text) {
    const box = D.getElementById('writing-status');
    if (box) box.textContent = text;
  }

  function stop() {
    try { frame?.contentWindow.GuitarLabStudio?.stopAll(); } catch (_) {}
  }

  function close() {
    stop();
    dialog?.close();
  }

  function mount() {
    if (dialog) return;
    dialog = D.createElement('dialog');
    dialog.id = 'writing-dialog';
    dialog.setAttribute('aria-labelledby', 'writing-title');
    dialog.innerHTML = '<div class="writing-bar"><div><h2 id="writing-title">Writing studio</h2>' +
      '<p>Explore your riff, compare developments, then keep a copy in the shared Vault.</p></div>' +
      '<button type="button" class="s-btn" id="writing-keep">Keep open riff in shared Vault</button>' +
      '<button type="button" class="s-btn" id="writing-close">Back to shared lab</button></div>' +
      '<p id="writing-status" role="status" aria-live="polite"></p>' +
      '<iframe id="writing-frame" title="Guitar Lab writing tools" allow="microphone; autoplay"></iframe>';
    D.body.append(dialog);
    frame = D.getElementById('writing-frame');
    D.getElementById('writing-close').addEventListener('click', close);
    D.getElementById('writing-keep').addEventListener('click', () => {
      try {
        const riff = frame.contentWindow.GuitarLabVault?._state().V.c;
        if (!riff) throw Error('Open a riff or a saved development in the writing Vault first.');
        keep(riff);
      } catch (e) { message(e.message); }
    });
    dialog.addEventListener('cancel', stop);
    ready = new Promise(resolve => frame.addEventListener('load', () => resolve(frame.contentWindow), {once: true}));
    const source = D.getElementById('writing-source');
    frame.srcdoc = JSON.parse(source.textContent);
  }

  async function open(source) {
    try {
      W.GuitarLabStudio?.stopAll();
      if (W.GuitarLabVault?.flush && !W.GuitarLabVault.flush()) throw Error('Export your current riff edit before opening another editor.');
      mount();
      if (!dialog.open) dialog.showModal();
      message('Opening the writing tools…');
      const child = await ready;
      if (source) {
        const storage = child.localStorage;
        const raw = storage.getItem(S.VAULT);
        const doc = raw == null ? {version: 1, items: []} : JSON.parse(raw);
        if (!Array.isArray(doc.items)) throw Error('The writing Vault could not be read. Export a backup.');
        const c = S.toWritingRiff(source), id = 'shared_' + riffSignature(source);
        if (!doc.items.some(item => item.id === id)) {
          c.id = id;
          c.name = source.name.slice(0, 60) + ' · writing copy';
          doc.items.push(c);
          storage.setItem(S.VAULT, JSON.stringify(doc));
        }
        // Reload the Vault from its scoped storage before selecting the requested copy.
        await child.GuitarLabWritingChild.open(id);
        message('Working from “' + source.name + '”. Use Keep in shared Vault on the development you choose.');
      } else {
        message('Your writing tools save as you work. The full backup includes both workspaces.');
      }
    } catch (e) { message(e.message); }
  }

  function keep(source) {
    const incoming = S.toSharedRiff(source), signature = riffSignature(incoming);
    const vault = W.GuitarLabVault;
    const existing = vault._state().store.items.find(r => r.sharedWritingSignature === signature);
    if (existing) {
      message('This exact take is already in the shared Vault as “' + existing.name + '”.');
      return existing.id;
    }
    incoming.sharedWritingSignature = signature;
    const id = vault.importCreation(incoming);
    if (!id) throw Error('The shared Vault could not save. Export a backup before closing this take.');
    message('Kept “' + incoming.name + '” as a new riff in the shared Vault.');
    return id;
  }

  function addLaunchers() {
    const nav = D.querySelector('#lab nav');
    if (nav && !D.getElementById('writing-launch')) {
      const source = nav.querySelector('[data-tab="vault"]');
      if (source) {
        const b = D.createElement('button');
        b.id = 'writing-launch';
        b.type = 'button';
        b.className = source.className;
        b.textContent = 'Writing studio';
        b.addEventListener('click', () => open());
        source.insertAdjacentElement('afterend', b);
      }
    }
    const host = D.querySelector('#rvEd .rv-top-act') || D.querySelector('#rvEd .rv-top') || D.querySelector('#rvRoot .rv-head-act');
    if (host && !D.getElementById('writing-riff-launch')) {
      const b = D.createElement('button');
      b.id = 'writing-riff-launch';
      b.type = 'button';
      b.className = 's-btn';
      b.textContent = 'Develop in writing studio';
      b.addEventListener('click', () => {
        const riff = W.GuitarLabVault?._state().V.c;
        open(riff ? clone(riff) : null);
      });
      host.append(b);
    }
  }

  W.GuitarLabWriting = {open, keep, close, storage: () => S.mirror(localStorage)};
  function init() {
    // Validate saved companion work without writing or seeding progress.
    try { S.mirror(localStorage).getItem(S.VAULT); } catch (e) { console.warn(e.message); }
    addLaunchers();
    const host = D.getElementById('vault');
    if (host) new MutationObserver(addLaunchers).observe(host, {childList: true, subtree: true});
    D.getElementById('stop-all')?.addEventListener('click', stop);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
