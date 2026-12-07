/* Loaded before the imported edition, including its embedded ear-training tools. */
(function () {
  'use strict';
  const host = window.parent !== window ? window.parent.GuitarLabWriting : null;
  const storage = host ? host.storage() : window.GuitarLabSharedData.mirror(window.localStorage);
  Object.defineProperty(window, 'localStorage', {value: storage});
  window.GuitarLabWritingChild = {
    keep: riff => {
      if (!host) throw Error('Open Writing studio from the shared lab to keep this take in its Vault.');
      return host.keep(JSON.parse(JSON.stringify(riff)));
    },
    async open(id) {
      window.GuitarLabStudio.navigate('vault');
      // The imported Vault normally loads once at startup. Its reload hook reads
      // the new copy without reloading or touching the shared editor behind it.
      window.GuitarLabVault.reload();
      window.GuitarLabVault.open(id);
      document.getElementById('rvTurn')?.click();
    }
  };
})();
