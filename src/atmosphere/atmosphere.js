/* Atmosphere: the season. It sets the foliage palette, the drifting particles
   and a data attribute CSS can hook into. Autumn is the default look; "auto"
   follows the calendar (northern hemisphere). No network, no APIs. */
(function (FP) {
  var html = document.documentElement;
  var NAMES = { auto: 'Follow the calendar', autumn: 'Autumn', winter: 'Winter', spring: 'Spring', summer: 'Summer' };

  function seasonForMonth(m) { // m = 0..11
    if (m === 11 || m <= 1) return 'winter';
    if (m <= 4) return 'spring';
    if (m <= 7) return 'summer';
    return 'autumn';
  }

  function apply() {
    var prefs = FP.prefs.get();
    var season = prefs.season === 'auto' ? seasonForMonth(new Date().getMonth()) : prefs.season;
    html.dataset.season = season;
    if (prefs.ambient === 'calm') html.setAttribute('data-calm', ''); else html.removeAttribute('data-calm');
    if (FP.foliage) FP.foliage.render(season);
    if (FP.particles) FP.particles.update(season);
  }

  FP.atmosphere = { names: NAMES, apply: apply, init: apply };
})((window.FrontPorch = window.FrontPorch || {}));
