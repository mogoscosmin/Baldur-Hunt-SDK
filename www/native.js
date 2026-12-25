// Only inside the Android and iOS apps (Capacitor): the phone's Back button and the app going to the background. Does nothing on the website.
(() => {
  const C = window.Capacitor, P = C && C.Plugins; if (!window.APP || !P || !P.App) return;
  const shut = id => { const e = document.getElementById(id); return !e || e.hidden; };
  // Back: closes what is open, steps back to the map, and on the map itself sends the app to the background (as Android players expect).
  P.App.addListener('backButton', () => {
    if (window.UI && UI.open()) { UI.back(); return; }   // an open sheet, drawer or menu closes first
    const onMap = typeof view !== 'undefined' && view === 'map' && (typeof mtab === 'undefined' || mtab === 'map');
    if (onMap && shut('ask') && shut('pop')) { P.App.minimizeApp(); return; }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });
  // Sound stops while the app is in the background and comes back with it, if it is switched on.
  P.App.addListener('pause', () => { if (A.x) A.x.suspend().catch(() => { }); });
  P.App.addListener('resume', () => { if (A.x && S.sound) A.x.resume().catch(() => { }); });
})();
