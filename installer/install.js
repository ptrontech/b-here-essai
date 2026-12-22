// Ce choix ne quitte pas la page. La démo garde ses propres réglages.
(() => {
  const byId = id => document.getElementById(id);
  const install = byId('install');
  const display = window.matchMedia?.('(display-mode: standalone)');
  const copy = {
    fr: {
      title: 'Installer B-here',
      heading: 'B-here sur ton écran d’accueil.',
      language: 'Langue',
      platform: 'Téléphone',
      note: 'Démo locale sur cet appareil. Utilise des données fictives. Les paiements sont simulés.',
      open: 'Ouvrir la démo',
      ios: [
        'Dans *Safari*, touche *Partager*.',
        'Choisis *Sur l’écran d’accueil*.',
        'Active *Ouvrir comme app web* si proposé, puis touche *Ajouter*.',
      ],
      android: [
        'Dans *Chrome*, touche *Plus* (⋮).',
        'Choisis *Installer et créer un raccourci* ou *Ajouter à l’écran d’accueil*.',
        'Touche *Installer* et confirme.',
      ],
      standalone: 'Tu utilises déjà la démo en mode app.',
      installed: 'B-here est installé sur cet appareil.',
      accepted: 'Demande acceptée. Vérifie si l’icône apparaît sur ton appareil.',
      dismissed: 'Installation annulée. La démo reste accessible ici.',
      error: 'Le navigateur n’a pas proposé l’installation. Suis les étapes ci-dessus.',
      privacy: 'Données et connexion',
      local: 'Tes essais ne sont pas transmis aux autres membres. GitHub Pages reçoit ton adresse IP quand il sert la démo. Sur Android, Google ou le fabricant peut préparer l’installation à partir des informations publiques de l’app.',
      feedback: 'Si le formulaire propose un envoi réel, ton accord et un appui sur « Envoyer » transmettent tes réponses, la langue et la version à P-TRON TECH via Supabase à Zurich. Appareil facultatif. Retours gardés 30 jours, puis purge horaire. Les journaux techniques peuvent contenir ton IP et des informations sur ton navigateur.',
      map: 'En ligne, Esri reçoit ton adresse IP, la zone affichée, le zoom et des informations sur ton navigateur. Pour trouver un lieu, Open-Meteo, Photon (Komoot) ou Nominatim peuvent recevoir ton adresse IP, des informations sur ton navigateur et ta recherche ou la zone. « Itinéraire » ouvre Google Maps avec la destination.',
      network: 'Ouvre l’icône une première fois en ligne. Sur iPhone, la démo peut repartir de zéro. La carte, les recherches en ligne et les liens externes nécessitent une connexion.',
    },
    en: {
      title: 'Install B-here',
      heading: 'B-here on your Home Screen.',
      language: 'Language',
      platform: 'Phone',
      note: 'This demo runs on your device. Use fictional data. Payments are simulated.',
      open: 'Open demo',
      ios: [
        'In *Safari*, tap *Share*.',
        'Choose *Add to Home Screen*.',
        'Turn on *Open as Web App* if available, then tap *Add*.',
      ],
      android: [
        'In *Chrome*, tap *More* (⋮).',
        'Choose *Install and create shortcut* or *Add to Home screen*.',
        'Tap *Install* and confirm.',
      ],
      standalone: 'You’re already using the demo in app mode.',
      installed: 'B-here is installed on this device.',
      accepted: 'Request accepted. Check your device for the app icon.',
      dismissed: 'Installation canceled. You can still open the demo here.',
      error: 'Your browser couldn’t start the installation. Follow the steps above.',
      privacy: 'Data and connectivity',
      local: 'Your demo activity isn’t sent to other members. GitHub Pages receives your IP address when serving the demo. On Android, Google or the device maker may use public app details to prepare the installation.',
      feedback: 'If feedback is enabled, agreeing and tapping “Send” shares your answers, app language and version with P-TRON TECH via Supabase in Zurich. Device type is optional. Feedback expires after 30 days and is deleted on the next hourly run. Technical logs may include your IP address and browser information.',
      map: 'When online, Esri receives your IP address, the map area and zoom level you view, and browser information. To find a place, Open-Meteo, Photon (Komoot) or Nominatim may receive your IP address, browser information and your search or the area. “Directions” opens Google Maps with the destination.',
      network: 'Open the app from its icon online the first time. On iPhone, you may start with a fresh demo. Maps, online searches and external links need a connection.',
    },
  };
  let language = /^fr/i.test(navigator.language) ? 'fr' : 'en';
  let platform = /Android/i.test(navigator.userAgent) ? 'android' : 'ios';
  let offer;
  let installed = false;
  let waiting = false;
  let result = '';
  const standalone = () => navigator.standalone === true || display?.matches;
  const ready = () => installed || standalone();

  function step(instruction) {
    const row = document.createElement('li');
    const line = document.createElement('span');
    instruction.split('*').forEach((part, index) => {
      if (index % 2) {
        const word = document.createElement('strong');
        word.textContent = part;
        line.append(word);
      } else {
        line.append(part);
      }
    });
    row.append(line);
    return row;
  }

  function render() {
    const c = copy[language];
    document.documentElement.lang = language;
    document.title = ready() ? 'B-here' : c.title;
    byId('languages').setAttribute('aria-label', c.language);
    byId('platforms').setAttribute('aria-label', c.platform);
    for (const lang of ['fr', 'en']) byId('lang-' + lang).setAttribute('aria-pressed', String(lang === language));
    for (const name of ['ios', 'android']) byId(name).setAttribute('aria-pressed', String(name === platform));
    byId('heading').textContent = ready() ? 'B-here.' : c.heading;
    byId('note').textContent = c.note;
    byId('open-demo').textContent = c.open;
    byId('privacy-title').textContent = c.privacy;
    byId('local-info').textContent = c.local;
    byId('feedback-info').textContent = c.feedback;
    byId('map-info').textContent = c.map;
    byId('network-info').textContent = c.network;
    byId('guide').hidden = Boolean(ready());
    byId('steps').replaceChildren(...c[platform].map(step));
    byId('status').textContent = standalone() ? c.standalone : installed ? c.installed : c[result] || '';
    install.textContent = c.title;
    install.disabled = waiting;
    install.hidden = Boolean(ready() || (!offer && !waiting));
  }

  for (const lang of ['fr', 'en']) {
    byId('lang-' + lang).addEventListener('click', () => { language = lang; render(); });
  }
  for (const name of ['ios', 'android']) {
    byId(name).addEventListener('click', () => { platform = name; render(); });
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (ready() || waiting || typeof event.prompt !== 'function') return;
    event.preventDefault();
    offer = event;
    result = '';
    render();
  });
  install.addEventListener('click', async () => {
    if (ready() || !offer || waiting) return;
    const prompt = offer;
    offer = null;
    waiting = true;
    try {
      // Un geste explicite, une seule utilisation de l’événement.
      install.disabled = true;
      const response = await prompt.prompt();
      const choice = response ?? await prompt.userChoice;
      result = ['accepted', 'dismissed'].includes(choice?.outcome) ? choice.outcome : 'error';
    } catch {
      result = 'error';
    } finally {
      waiting = false;
      render();
    }
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    offer = null;
    render();
  });
  display?.addEventListener?.('change', render);
  render();
})();
