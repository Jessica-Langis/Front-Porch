/* Rendering + interaction.
   The porch shows every visible app on one page, or search
   results, or the favourites. Pure function of (apps, prefs, ui state) -> DOM;
   the dataset is tiny so it re-renders wholesale. */
(function (FP) {
  var C = FP.config;
  var root, apps = [], dragId = null, pendingFocus = null;
  var ui = { arranging: false, favsOnly: false, query: '' };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- view selection --------------------------------------------- */
  function groupOf(id) { return C.groups.filter(function (g) { return g.id === id; })[0]; }

  function statusShown(status) {
    var g = groupOf(C.lifecycle[status].group), prefs = FP.prefs.get();
    return !g || !g.pref || !!prefs[g.pref];
  }
  function shownStatuses() { return Object.keys(C.lifecycle).filter(statusShown); }

  function matches(app, q) {
    return (app.name + ' ' + app.tagline + ' ' + app.description + ' ' + C.lifecycle[app.status].tabLabel)
      .toLowerCase().indexOf(q) !== -1;
  }

  function visibleFn(a) { return statusShown(a.status); }

  function currentList() {
    var prefs = FP.prefs.get();
    var visible = visibleFn;
    if (ui.query) {
      var q = ui.query.toLowerCase();
      return FP.arrange.list(apps, prefs, function (a) { return visible(a) && matches(a, q); });
    }
    if (ui.favsOnly) {
      return FP.arrange.list(apps, prefs, function (a) { return visible(a) && FP.prefs.isFavorite(a); });
    }
    return FP.arrange.list(apps, prefs, visible);
  }

  /* ---------- cards -------------------------------------------------------- */
  function chipText(app, crossView) {
    if (app.badge) return app.badge;
    if (!app.url && app.tier === 'open') return 'Address needed';
    if (crossView && app.status !== 'active') return C.lifecycle[app.status].label;
    return '';
  }

  function cardEl(app, list, crossView) {
    var fav = FP.prefs.isFavorite(app);
    var li = el('li', 'card');
    li.dataset.id = app.id;
    li.dataset.status = app.status;
    li.dataset.tier = app.tier;
    li.style.setProperty('--accent', app.accent);
    if (!app.url) li.classList.add('is-unhung');

    var link;
    if (ui.arranging) {
      link = el('div', 'card__link');
    } else if (app.url) {
      link = el('a', 'card__link');
      link.href = app.url;
      if (FP.prefs.effectiveLaunch(app) === 'new') { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    } else {
      link = el('button', 'card__link');
      link.type = 'button';
      link.setAttribute('aria-disabled', 'true');
      link.dataset.unhung = '1';
    }
    if (app.description) link.title = app.description;

    var media = el('div', 'card__media');
    media.appendChild(FP.art.media(app));
    var chip = chipText(app, crossView);
    if (chip) media.appendChild(el('span', 'card__chip', chip));
    link.appendChild(media);

    var body = el('div', 'card__body');
    var ic = el('div', 'card__icon');
    ic.appendChild(FP.art.icon(app));
    body.appendChild(ic);
    body.appendChild(el('h3', 'card__name', app.name));
    body.appendChild(el('span', 'card__rule'));
    if (app.tagline) body.appendChild(el('p', 'card__tag', app.tagline));
    var go = el('span', 'card__go');
    go.appendChild(FP.art.glyph('arrow'));
    body.appendChild(go);
    link.appendChild(body);
    li.appendChild(link);

    var star = el('button', 'card__fav');
    star.type = 'button';
    star.dataset.action = 'fav';
    star.setAttribute('aria-pressed', String(fav));
    star.setAttribute('aria-label', 'Keep ' + app.name + ' close');
    star.title = fav ? 'Kept close' : 'Keep close';
    star.appendChild(FP.art.glyph('star'));
    li.appendChild(star);

    if (ui.arranging) {
      li.classList.add('is-arranging');
      li.draggable = true;
      var bar = el('div', 'card__arrange');
      [['earlier', -1, '←'], ['later', 1, '→']].forEach(function (d) {
        var b = el('button', 'card__move', d[2]);
        b.type = 'button';
        b.dataset.action = 'move';
        b.dataset.dir = d[1];
        b.setAttribute('aria-label', 'Move ' + app.name + ' ' + d[0]);
        var j = list.indexOf(app) + d[1];
        if (j < 0 || j >= list.length || FP.prefs.isFavorite(list[j]) !== fav) b.disabled = true;
        bar.appendChild(b);
      });
      li.appendChild(bar);
    }
    return li;
  }

  function emptyMessage() {
    if (ui.query) return 'Nothing matches “' + ui.query + '”.';
    if (ui.favsOnly) return 'No favorites yet. Tap the star on any door to keep it close.';
    return 'Nothing here right now.';
  }

  /* ---------- main render --------------------------------------------------- */
  function render() {
    var list = currentList();
    var cross = true; // always label non-active apps with their stage

    var frag = document.createDocumentFragment();
    var note = $('view-note');
    if (ui.query) note.textContent = 'Results for “' + ui.query + '”';
    else if (ui.favsOnly) note.textContent = 'Kept close';
    else note.textContent = '';
    note.hidden = !note.textContent;

    if (!list.length) {
      frag.appendChild(el('p', 'empty', emptyMessage()));
    } else {
      var ul = el('ul', 'cards');
      ul.style.setProperty('--count', Math.max(1, list.length));
      list.forEach(function (app) { ul.appendChild(cardEl(app, list, cross)); });
      frag.appendChild(ul);
    }
    root.replaceChildren(frag);

    document.body.classList.toggle('is-arranging', ui.arranging);
    $('arrange-bar').hidden = !ui.arranging;
    $('favs-toggle').setAttribute('aria-pressed', String(ui.favsOnly));
    $('favs-toggle').disabled = ui.arranging;
    $('search-toggle').disabled = ui.arranging;

    if (pendingFocus) {
      var t = root.querySelector(pendingFocus);
      if (!t || t.disabled) {
        var m = pendingFocus.match(/data-id="([^"]+)"/);
        t = m && root.querySelector('[data-id="' + m[1] + '"] .card__move:not(:disabled)');
      }
      if (t) t.focus();
      pendingFocus = null;
    }
  }

  /* ---------- helpers -------------------------------------------------------- */
  function findApp(node) {
    var li = node.closest && node.closest('.card');
    if (!li) return null;
    for (var i = 0; i < apps.length; i++) if (apps[i].id === li.dataset.id) return apps[i];
    return null;
  }

  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 4200);
  }

  function reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-calm');
  }

  function unhungMessage(app) {
    if (app.badge) return app.name + ' is ' + app.badge.toLowerCase() + '.';
    if (app.tier === 'sketch') return app.name + ' is still an idea. It has no door to open yet.';
    if (app.tier === 'shut') return app.name + ' is resting for now.';
    return app.name + ' has no address yet. Add its url in src/config/apps.js.';
  }

  function setQuery(q) {
    ui.query = q.trim();
    render();
  }

  function openSearch(open) {
    var box = $('search-box'), input = $('search');
    box.hidden = !open;
    $('search-toggle').setAttribute('aria-expanded', String(open));
    if (open) input.focus();
    else { input.value = ''; if (ui.query) setQuery(''); }
  }

  /* ---------- events ----------------------------------------------------------- */
  function bind() {
    $('favs-toggle').addEventListener('click', function () {
      ui.favsOnly = !ui.favsOnly;
      if (ui.favsOnly && ui.query) { $('search').value = ''; ui.query = ''; }
      render();
    });
    $('search-toggle').addEventListener('click', function () { openSearch($('search-box').hidden); });
    $('search').addEventListener('input', function (e) { setQuery(e.target.value); });
    $('search').addEventListener('keydown', function (e) { if (e.key === 'Escape') { openSearch(false); $('search-toggle').focus(); } });

    root.addEventListener('click', function (e) {
      var app = findApp(e.target);
      if (!app) return;

      if (e.target.closest('[data-action="fav"]')) {
        pendingFocus = '[data-id="' + app.id + '"] .card__fav';
        FP.prefs.setFavorite(app, !FP.prefs.isFavorite(app));
        return;
      }
      var mv = e.target.closest('[data-action="move"]');
      if (mv) {
        var next = FP.arrange.step(apps, FP.prefs.get(), app.id, Number(mv.dataset.dir), visibleFn);
        if (next) {
          pendingFocus = '[data-id="' + app.id + '"] .card__move[data-dir="' + mv.dataset.dir + '"]';
          FP.prefs.set({ order: next });
        }
        return;
      }
      if (e.target.closest('[data-unhung]')) { toast(unhungMessage(app)); return; }

      var a = e.target.closest('a.card__link');
      if (a && !a.target && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !reducedMotion()) {
        // Same-tab launch: a brief, soft "stepping through" moment, then go.
        e.preventDefault();
        var r = a.getBoundingClientRect();
        document.body.style.setProperty('--lx', (r.left + r.width / 2) + 'px');
        document.body.style.setProperty('--ly', (r.top + r.height / 2) + 'px');
        document.body.style.setProperty('--leave', app.accent);
        document.body.classList.add('is-leaving');
        setTimeout(function () { window.location.assign(a.href); }, 320);
      }
    });

    // Drag to reorder (arrange mode; the arrow buttons cover keyboard + touch).
    root.addEventListener('dragstart', function (e) {
      var app = findApp(e.target);
      if (!app || !ui.arranging) return;
      dragId = app.id;
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', app.id); } catch (err) {}
      e.target.closest('.card').classList.add('is-dragging');
    });
    root.addEventListener('dragend', function () { dragId = null; render(); });
    root.addEventListener('dragover', function (e) {
      if (!dragId) return;
      var li = e.target.closest('.card');
      var drag = apps.filter(function (a) { return a.id === dragId; })[0];
      var over = li && findApp(li);
      root.querySelectorAll('.drop-before,.drop-after').forEach(function (n) { n.classList.remove('drop-before', 'drop-after'); });
      if (!over || over.id === dragId || FP.prefs.isFavorite(over) !== FP.prefs.isFavorite(drag)) return;
      e.preventDefault();
      var r = li.getBoundingClientRect();
      li.classList.add(e.clientX > r.left + r.width / 2 ? 'drop-after' : 'drop-before');
    });
    root.addEventListener('drop', function (e) {
      if (!dragId) return;
      var li = e.target.closest('.card');
      var over = li && findApp(li);
      if (!over || !li.matches('.drop-before,.drop-after')) return;
      e.preventDefault();
      var next = FP.arrange.place(apps, FP.prefs.get(), dragId, over.id, li.classList.contains('drop-after'));
      dragId = null;
      if (next) FP.prefs.set({ order: next });
    });

    // Keys: 1-9 open the nth visible door; "/" opens search.
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || ui.arranging) return;
      var t = e.target;
      if (t && (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable)) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === '/') { e.preventDefault(); openSearch(true); return; }
      if (!/^[1-9]$/.test(e.key)) return;
      var target = root.querySelectorAll('.card__link')[Number(e.key) - 1];
      if (target) { e.preventDefault(); target.click(); }
    });

    // Back/forward cache: undo the "stepping through" state.
    window.addEventListener('pageshow', function () { document.body.classList.remove('is-leaving'); });
  }

  FP.ui = {
    toast: toast,
    isArranging: function () { return ui.arranging; },
    setArranging: function (v) {
      ui.arranging = !!v;
      if (ui.arranging) {
        ui.favsOnly = false;
        if (ui.query || !$('search-box').hidden) openSearch(false);
      }
      render();
      if (ui.arranging) toast('Arranging. Drag a card, or use its arrows. Press Done when finished.');
    },
    init: function (list) {
      apps = list;
      root = $('doors');
      bind();
      render();
    },
    render: render
  };
})((window.FrontPorch = window.FrontPorch || {}));
