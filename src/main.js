/* Bootstrap: wires config -> registry -> prefs -> UI -> atmosphere. */
(function (FP) {
  function start() {
    FP.prefs.init();
    var apps = FP.registry.load();

    var tag = document.getElementById('site-tagline');
    if (tag) tag.textContent = FP.config.site.tagline;

    FP.ui.init(apps);
    FP.settings.init();
    FP.themes.init();
    FP.particles.init();
    FP.atmosphere.init();

    // Any preference change re-renders the doors and re-tunes the sky.
    FP.prefs.subscribe(function () {
      FP.ui.render();
      FP.atmosphere.apply();
    });

    document.documentElement.classList.add('is-ready');
    setTimeout(function () { document.documentElement.classList.remove('intro'); }, 1600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})((window.FrontPorch = window.FrontPorch || {}));
