/* global E25_ROOT */
// Démo publique E22. L’application continue même sans le stockage hors ligne.
(() => {
  const hint = document.getElementById('offline-state');
  const words = {
    online: ['Connexion requise pour le moment.', 'An internet connection is currently required.'],
    loading: ['Préparation du mode hors ligne…', 'Getting the demo ready for offline use…'],
    ready: ['Démo prête hors ligne dans ce navigateur.', 'Demo ready offline in this browser.'],
    update: ['Mise à jour prête. Ferme les fenêtres de la démo pour l’appliquer.',
      'Update ready. Close all demo windows to apply it.'],
  };
  let state = 'online';
  function paint() {
    if (hint) hint.textContent = words[state][document.documentElement.lang === 'fr' ? 0 : 1];
  }
  if (hint) {
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['lang'] });
  }
  const src = document.currentScript?.src;
  if (!src || !window.isSecureContext || !('serviceWorker' in navigator)) return;
  const dir = new URL('./', src);
  // E25 · le générateur précise l'origine uniquement pour la démo autonome.
  // Une copie accidentelle sur le site, GitHub Pages ou un autre hôte ne prend
  // jamais le contrôle de la racine.
  const dedicated = typeof E25_ROOT !== 'undefined';
  const allowed = dedicated && (location.origin === E25_ROOT || /^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(location.origin));
  if (dir.origin !== location.origin || !location.pathname.startsWith(dir.pathname) ||
      (dedicated ? !allowed || dir.pathname !== '/' : dir.pathname === '/')) return;
  const url = new URL('phone-sw.js', dir);
  function show(next) {
    state = next;
    paint();
  }
  function check(reg) {
    if (!hint) return;
    if (reg.waiting) return show('update');
    if (!reg.active || reg.active.state !== 'activated' || reg.active.scriptURL !== url.href) {
      return show(reg.installing || reg.active?.state === 'activating' ? 'loading' : 'online');
    }
    const worker = reg.active;
    const channel = new MessageChannel();
    const finish = ready => {
      clearTimeout(timer);
      channel.port1.close();
      if (worker === reg.active && !reg.waiting) show(ready ? 'ready' : 'online');
    };
    const timer = setTimeout(() => finish(false), 5000);
    channel.port1.onmessage = event => finish(event.data === true);
    try { worker.postMessage('e22-ready', [channel.port2]); } catch { finish(false); }
  }
  function observe(reg) {
    if (!hint) return;
    if (reg.scope !== dir.href) return show('online');
    const changed = () => check(reg);
    const watch = () => {
      reg.installing?.addEventListener('statechange', changed);
      reg.active?.addEventListener('statechange', changed);
      changed();
    };
    reg.addEventListener('updatefound', watch);
    navigator.serviceWorker.addEventListener('controllerchange', changed);
    window.addEventListener('pageshow', changed);
    watch();
  }
  let registered = false;
  function register() {
    if (registered) return;
    registered = true;
    try {
      void navigator.serviceWorker.register(url.href, { scope: dir.href, updateViaCache: 'none' })
        .then(observe).catch(() => show('online'));
    } catch { show('online'); }
  }
  // Le script defer précède Expo : DOMContentLoaded ou load peuvent encore
  // correspondre à un écran vide. Laisser passer une peinture après l'ouverture.
  function afterPaint() {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (window.requestIdleCallback) window.requestIdleCallback(register, { timeout: 1500 });
      else register();
    }));
  }
  show('loading');
  if (!window.requestAnimationFrame) register();
  else if (hint) afterPaint(); // Le guide statique n'exécute pas Expo.
  else {
    window.addEventListener('bhere:displayed', afterPaint, { once: true });
    // Une visite quittée avant la fin de l'ouverture prépare aussi la suivante.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') register();
    });
  }
})();
