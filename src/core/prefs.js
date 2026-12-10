/* Preferences: tiny observable store persisted to localStorage.
   Everything is optional; with no saved data the porch uses registry defaults.
   Storage failures (private mode, quota) degrade silently to in-memory. */
(function (FP) {
  var KEY = 'frontporch:prefs:v1';

  var DEFAULTS = {
    order: [],            // app ids in the user's preferred order
    favorites: {},        // id -> true/false overrides of the registry default
    showPlanned: true,    // tabs: "Want to build" + "Fun ideas"
    showShelf: true,      // tabs: "On hold" + "Archived"
    tab: 'active',        // last-viewed lifecycle tab
    openIn: 'app',        // 'app' (per-app default) | 'same' | 'new'
    theme: 'botanical',   // see CHOICES.theme
    season: 'autumn',     // 'autumn' | 'winter' | 'spring' | 'summer' | 'auto'
    ambient: 'auto'       // 'auto' (follows system motion setting) | 'calm'
  };

  var CHOICES = {
    openIn: ['app', 'same', 'new'],
    theme: ['botanical', 'woodland', 'celestial', 'earth-clay', 'coastal', 'vintage'],
    season: ['autumn', 'winter', 'spring', 'summer', 'auto'],
    ambient: ['auto', 'calm']
  };

  var state = clone(DEFAULTS);
  var listeners = [];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function sanitize(raw) {
    var s = clone(DEFAULTS);
    if (!raw || typeof raw !== 'object') return s;
    if (Array.isArray(raw.order)) s.order = raw.order.filter(function (x) { return typeof x === 'string'; });
    if (raw.favorites && typeof raw.favorites === 'object') {
      Object.keys(raw.favorites).forEach(function (k) { s.favorites[k] = !!raw.favorites[k]; });
    }
    if (typeof raw.showPlanned === 'boolean') s.showPlanned = raw.showPlanned;
    if (typeof raw.showShelf === 'boolean') s.showShelf = raw.showShelf;
    if (typeof raw.tab === 'string') s.tab = raw.tab;
    Object.keys(CHOICES).forEach(function (k) {
      if (CHOICES[k].indexOf(raw[k]) !== -1) s[k] = raw[k];
    });
    return s;
  }

  function read() {
    try { return sanitize(JSON.parse(localStorage.getItem(KEY))); }
    catch (e) { return clone(DEFAULTS); }
  }

  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* in-memory only */ }
  }

  function emit() { listeners.forEach(function (fn) { fn(state); }); }

  FP.prefs = {
    defaults: DEFAULTS,
    init: function () {
      state = read();
      // Keep several open tabs in step.
      window.addEventListener('storage', function (e) {
        if (e.key === KEY) { state = read(); emit(); }
      });
      return state;
    },
    get: function () { return state; },
    set: function (patch) {
      state = sanitize(Object.assign({}, state, patch));
      write();
      emit();
    },
    reset: function () {
      state = clone(DEFAULTS);
      try { localStorage.removeItem(KEY); } catch (e) {}
      emit();
    },
    subscribe: function (fn) { listeners.push(fn); },
    isFavorite: function (app) {
      var o = state.favorites[app.id];
      return typeof o === 'boolean' ? o : app.favorite;
    },
    setFavorite: function (app, value) {
      var f = Object.assign({}, state.favorites);
      f[app.id] = !!value;
      FP.prefs.set({ favorites: f });
    },
    effectiveLaunch: function (app) {
      return state.openIn === 'app' ? app.launch : state.openIn;
    }
  };
})((window.FrontPorch = window.FrontPorch || {}));
