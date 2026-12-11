/* Theme picker (native <dialog>). Theme, season and motion live in the same
   preference store as everything else; atmosphere.js applies them. */
(function (FP) {
  // Themes that ship their own full set of paintings (backdrop, logo, four cards).
  var ART = ['botanical', 'woodland', 'celestial', 'earth-clay', 'coastal', 'vintage'];
  function hasArt(theme) { return ART.indexOf(theme) !== -1; }
  function slug(path) { return String(path || '').split('/').pop().replace(/\.\w+$/, ''); }
  // Card painting for the current theme; falls back to the app's own image.
  function cardSrc(app) {
    var t = FP.prefs.get().theme;
    return app.image && hasArt(t) ? 'assets/art/' + t + '/' + slug(app.image) + '.webp' : app.image;
  }
  function logoSrc() {
    var t = FP.prefs.get().theme;
    return hasArt(t) ? 'assets/art/' + t + '/logo.webp' : 'assets/art/logo.webp';
  }

  function $(id) { return document.getElementById(id); }

  function sync() {
    var p = FP.prefs.get();
    $('set-season').value = p.season;
    $('set-ambient').value = p.ambient;
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.themeChoice === p.theme));
    });
  }

  function init() {
    var dlg = $('themes');
    function open() { sync(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

    $('open-themes').addEventListener('click', open);
    $('themes-close').addEventListener('click', close);
    $('themes-done').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });

    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'), function (b) {
      b.addEventListener('click', function () { FP.prefs.set({ theme: b.dataset.themeChoice }); });
    });
    $('set-season').addEventListener('change', function (e) { FP.prefs.set({ season: e.target.value }); });
    $('set-ambient').addEventListener('change', function (e) { FP.prefs.set({ ambient: e.target.value }); });

    FP.prefs.subscribe(sync);
    sync();
  }

  FP.themes = { init: init, hasArt: hasArt, cardSrc: cardSrc, logoSrc: logoSrc };
})((window.FrontPorch = window.FrontPorch || {}));
