/* Registry: turns the hand-edited config into clean, safe app objects.
   Never throws; bad entries are repaired or skipped with a console warning. */
(function (FP) {
  var C = (FP.config = FP.config || {});

  function str(v) { return typeof v === 'string' && v.trim() !== ''; }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // Returns an absolute http(s) URL, or null for empty / placeholder / unsafe.
  function cleanUrl(u) {
    if (!str(u)) return null;
    u = u.trim();
    if (/REPLACE|PLACEHOLDER|TODO|example\.invalid/i.test(u)) return null;
    try {
      var parsed = new URL(u, window.location.href);
      return /^https?:$/.test(parsed.protocol) ? parsed.href : null;
    } catch (e) { return null; }
  }

  function normalize(raw, index) {
    raw = raw || {};
    var warn = function (m) { console.warn('[Front Porch] ' + (raw.id || raw.name || '#' + index) + ': ' + m); };
    var id = str(raw.id) ? raw.id.trim() : slug(raw.name || '');
    if (!id) { warn('skipped (no id or name)'); return null; }

    var status = raw.status;
    if (!C.lifecycle[status]) { warn('unknown status "' + status + '", treating as want-to-build'); status = 'want-to-build'; }

    return {
      id: id,
      name: str(raw.name) ? raw.name.trim() : id,
      tagline: str(raw.tagline) ? raw.tagline.trim() : '',
      description: str(raw.description) ? raw.description.trim() : '',
      url: cleanUrl(raw.url),
      badge: str(raw.badge) ? raw.badge.trim() : '',
      image: str(raw.image) ? raw.image.trim() : null,
      icon: raw.icon && typeof raw.icon === 'object' ? raw.icon : {},
      motif: str(raw.motif) ? raw.motif : 'default',
      accent: /^#[0-9a-f]{3,8}$/i.test(raw.accent || '') ? raw.accent : '#9aa3ad',
      order: typeof raw.order === 'number' ? raw.order : 1000 + index,
      status: status,
      group: C.lifecycle[status].group,
      tier: C.lifecycle[status].tier,
      visibility: raw.visibility === 'hidden' ? 'hidden' : 'visible',
      favorite: !!raw.favorite,
      launch: raw.launch === 'new' ? 'new' : 'same',
      meta: raw.meta && typeof raw.meta === 'object' ? raw.meta : {},
      index: index
    };
  }

  function load() {
    var seen = {};
    var out = [];
    (C.apps || []).forEach(function (raw, i) {
      var app = normalize(raw, i);
      if (!app) return;
      if (seen[app.id]) { console.warn('[Front Porch] duplicate id "' + app.id + '" skipped'); return; }
      seen[app.id] = true;
      if (app.visibility === 'hidden') return;
      out.push(app);
    });
    out.sort(function (a, b) { return a.order - b.order || a.index - b.index; });
    return out;
  }

  FP.registry = { load: load, normalize: normalize };
})((window.FrontPorch = window.FrontPorch || {}));
