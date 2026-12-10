/* Ordering rules.
   - Base order = the user's saved order, then registry order for anything new.
   - Within a tab (lifecycle status), favourites sit first; reordering happens
     within the same favourite class so every move is visible.
   - Functions are pure: they return a new id list for prefs to save. */
(function (FP) {
  function baseOrder(apps, order) {
    var pos = {};
    order.forEach(function (id, i) { pos[id] = i; });
    return apps.slice().sort(function (a, b) {
      var ha = a.id in pos, hb = b.id in pos;
      if (ha && hb) return pos[a.id] - pos[b.id];
      if (ha !== hb) return ha ? -1 : 1;
      return a.order - b.order || a.index - b.index;
    });
  }

  // Apps matching `fn`, in saved order, favourites first.
  function list(apps, prefs, fn) {
    var list = baseOrder(apps, prefs.order).filter(fn);
    var favs = list.filter(function (a) { return FP.prefs.isFavorite(a); });
    var rest = list.filter(function (a) { return !FP.prefs.isFavorite(a); });
    return favs.concat(rest);
  }

  function ids(apps, prefs) {
    return baseOrder(apps, prefs.order).map(function (a) { return a.id; });
  }

  // Swap an app with its neighbour (dir = -1 earlier, +1 later). null if blocked.
  function step(apps, prefs, id, dir, fn) {
    var app = apps.filter(function (a) { return a.id === id; })[0];
    if (!app) return null;
    var sec = list(apps, prefs, fn || function () { return true; });
    var i = sec.indexOf(app), j = i + dir;
    if (j < 0 || j >= sec.length) return null;
    if (FP.prefs.isFavorite(sec[i]) !== FP.prefs.isFavorite(sec[j])) return null;
    var all = ids(apps, prefs);
    var a = all.indexOf(sec[i].id), b = all.indexOf(sec[j].id);
    all[a] = sec[j].id; all[b] = sec[i].id;
    return all;
  }

  // Drag-and-drop: put `dragId` before or after `targetId`.
  function place(apps, prefs, dragId, targetId, after) {
    if (dragId === targetId) return null;
    var all = ids(apps, prefs).filter(function (x) { return x !== dragId; });
    var t = all.indexOf(targetId);
    if (t < 0) return null;
    all.splice(after ? t + 1 : t, 0, dragId);
    return all;
  }

  FP.arrange = { list: list, step: step, place: place };
})((window.FrontPorch = window.FrontPorch || {}));
