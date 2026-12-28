(function recovery(english) {
  const parent = new URL('./', document.currentScript.src);
  function french() {
    let lang;
    try { lang = localStorage.getItem('bhere.language.v1'); } catch { /* stockage refusé */ }
    return lang === 'fr' || (lang !== 'en' && /^fr/i.test(navigator.language));
  }
  // Hors du français, les textes des exemples arrivent avec l'app et non après elle.
  if (english && !french()) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    link.href = new URL(english, parent).href;
    document.head.append(link);
  }
  function chunk(value) {
    if (!value) return false;
    try {
      const url = new URL(value, document.baseURI);
      return url.href.startsWith(parent.href) && url.pathname.endsWith('.js');
    } catch { return false; }
  }
  function show() {
    if (document.getElementById('bhere-retry')) return;
    const fr = french();
    const box = document.createElement('main');
    box.id = 'bhere-retry';
    box.lang = fr ? 'fr' : 'en';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;display:flex;' +
      'background:#12241A;font-family:system-ui,sans-serif;padding:24px';
    const panel = document.createElement('div');
    panel.style.cssText = 'max-width:400px;width:100%;margin:auto';
    const title = document.createElement('h1');
    title.style.cssText = 'font-size:24px;color:#fff;margin:0;text-align:center';
    title.textContent = fr ? 'Impossible d’afficher cet écran' : 'This screen couldn’t load';
    const detail = document.createElement('p');
    detail.style.cssText = 'color:#F2F2EB;font-size:16px;margin:12px 0 24px;text-align:center';
    detail.textContent = fr ? 'Si le problème persiste, recharge la page.' : 'If the problem continues, reload this page.';
    const button = document.createElement('button');
    button.style.cssText = 'width:100%;min-height:50px;border:none;border-radius:16px;background:#CDF545;' +
      'color:#12241A;font:700 16px system-ui;cursor:pointer';
    button.textContent = fr ? 'Réessayer' : 'Try again';
    button.onclick = () => location.reload();
    panel.append(title, detail, button);
    box.append(panel);
    document.body.append(box);
    button.focus();
  }
  // Dans l'app ouverte, Réglages garde la feuille Langue et y affiche son message.
  // Avant l'ouverture, la page est vide et ce secours reste nécessaire.
  function inSettings(value) {
    return !!english && value === new URL(english, parent).href && !!document.getElementById('root')?.innerText.trim();
  }
  // Les erreurs des tuiles, photos et polices gardent leurs propres replis.
  window.addEventListener('error', event => {
    if ((event.target?.tagName === 'SCRIPT' && chunk(event.target.src) && !inSettings(event.target.src)) ||
        (event.error?.name === 'SyntaxError' && chunk(event.filename))) show();
  }, true);
  window.addEventListener('unhandledrejection', event => {
    if (chunk(event.reason?.request) || chunk(/^Chunk (\S+) did not finish/.exec(event.reason?.message)?.[1])) show();
  });
})("examples-3ca00d39facb554e337a58236bd3db1c.js");
