/* Theme artwork: perimeter art and divider ornaments for the non-Botanical
   themes (Botanical's seasonal foliage lives in foliage.js). All procedural,
   seeded and static, so nothing shimmers between visits. Decorative only. */
(function (FP) {
  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function f(n) { return n.toFixed(1); }
  function pt(a, r, cx, cy) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }

  /* ---------------- Perimeter art (420 x 420, drawn for the top-left corner) ---------------- */
  var ART = {
    woodland: function (seed) {
      var R = rng(seed), o = '', i, j;
      var greens = ['#3f6b45', '#587f4a', '#2f5a3c', '#7a9a5a'];
      // moss at the very corner
      for (i = 0; i < 16; i++) o += '<circle cx="' + f(R() * 120) + '" cy="' + f(R() * 120) + '" r="' + f(14 + R() * 26) + '" fill="' + greens[(R() * 4) | 0] + '" opacity="' + f(.25 + R() * .3) + '"/>';
      // ferns: a curved rachis with paired leaflets
      for (i = 0; i < 3; i++) {
        var a0 = .25 + i * .5 + R() * .12, len = 250 + R() * 120, bend = (R() - .5) * 120;
        var p0 = [-10, -10], p2 = [Math.cos(a0) * len, Math.sin(a0) * len], p1 = [p2[0] / 2 + bend, p2[1] / 2 - bend];
        o += '<path d="M' + p0 + ' Q' + f(p1[0]) + ' ' + f(p1[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]) + '" fill="none" stroke="#3a5a38" stroke-width="2.4" stroke-linecap="round"/>';
        for (j = 3; j < 26; j++) {
          var t = j / 26, u = 1 - t;
          var x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
          var ang = Math.atan2(2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]));
          var ll = (1 - Math.abs(t - .38)) * 30 + 6;
          [-1, 1].forEach(function (sd) {
            var la = ang + sd * 1.15;
            o += '<ellipse cx="' + f(x + Math.cos(la) * ll / 2) + '" cy="' + f(y + Math.sin(la) * ll / 2) + '" rx="' + f(ll / 2) + '" ry="3.2" transform="rotate(' + f(la * 180 / Math.PI) + ' ' + f(x + Math.cos(la) * ll / 2) + ' ' + f(y + Math.sin(la) * ll / 2) + ')" fill="' + greens[(R() * 4) | 0] + '" opacity=".9"/>';
          });
        }
      }
      // evergreen sprigs: needles along a stem
      for (i = 0; i < 2; i++) {
        var b = .55 + i * .5 + R() * .1, L = 200 + R() * 80, ex = Math.cos(b) * L, ey = Math.sin(b) * L;
        o += '<line x1="0" y1="0" x2="' + f(ex) + '" y2="' + f(ey) + '" stroke="#4a3a28" stroke-width="2.4" stroke-linecap="round"/>';
        for (j = 4; j < 30; j++) {
          var tt = j / 30, sx = ex * tt, sy = ey * tt, nl = 26 * (1 - tt * .6);
          [-1, 1].forEach(function (sd) {
            var na = b + sd * (.95 + R() * .15);
            o += '<line x1="' + f(sx) + '" y1="' + f(sy) + '" x2="' + f(sx + Math.cos(na) * nl) + '" y2="' + f(sy + Math.sin(na) * nl) + '" stroke="#2f5a3c" stroke-width="2" stroke-linecap="round"/>';
          });
        }
      }
      return o;
    },

    celestial: function (seed) {
      var R = rng(seed), o = '', i;
      o += '<defs><radialGradient id="cg' + seed + '"><stop offset="0" stop-color="#8fa8ff" stop-opacity=".28"/><stop offset="1" stop-color="#8fa8ff" stop-opacity="0"/></radialGradient></defs>';
      o += '<circle cx="0" cy="0" r="300" fill="url(#cg' + seed + ')"/>';
      // a faint constellation
      var pts = [[40, 60]], k;
      for (i = 0; i < 6; i++) { var l = pts[i]; pts.push([l[0] + 30 + R() * 55, l[1] + (R() - .3) * 75]); }
      o += '<polyline points="' + pts.map(function (p) { return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ') + '" fill="none" stroke="#cfd8ff" stroke-opacity=".28" stroke-width="1"/>';
      pts.forEach(function (p, n) { o += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (n % 3 === 0 ? 3.2 : 2) + '" fill="#f4e6ca" opacity=".85"/>'; });
      // scattered small stars
      for (i = 0; i < 34; i++) {
        var x = R() * 330, y = R() * 330;
        if (x + y > 400) continue;
        o += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(.6 + R() * 1.3) + '" fill="#f4e6ca" opacity="' + f(.3 + R() * .5) + '"/>';
      }
      return o;
    },

    'earth-clay': function (seed) {
      var R = rng(seed), o = '', i, cols = ['#b8643f', '#d08b65', '#8c4a30', '#e0b48a', '#a34e32'];
      // broad dry-brush strokes sweeping out of the corner
      for (i = 0; i < 7; i++) {
        var a = .08 + i * .2 + R() * .06, L = 150 + R() * 230, w = 16 + R() * 26, bend = (R() - .5) * 90;
        var ex = Math.cos(a) * L, ey = Math.sin(a) * L;
        o += '<path d="M-10 -10 Q' + f(ex / 2 + bend) + ' ' + f(ey / 2 - bend) + ' ' + f(ex) + ' ' + f(ey) + '" fill="none" stroke="' + cols[i % 5] + '" stroke-width="' + f(w) + '" stroke-linecap="round" opacity="' + f(.3 + R() * .3) + '"/>';
        o += '<path d="M-10 -10 Q' + f(ex / 2 + bend) + ' ' + f(ey / 2 - bend) + ' ' + f(ex) + ' ' + f(ey) + '" fill="none" stroke="#fff3e0" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round" opacity=".25"/>';
      }
      // clay speckle
      for (i = 0; i < 40; i++) {
        var x = R() * 300, y = R() * 300; if (x + y > 330) continue;
        o += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(1 + R() * 2.4) + '" fill="#7a3a24" opacity="' + f(.2 + R() * .3) + '"/>';
      }
      return o;
    },

    coastal: function (seed) {
      var R = rng(seed), o = '', i, j;
      o += '<defs><filter id="cb' + seed + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter></defs>';
      // watercolor wash
      [['#6fb7c4', 150, 130, 120], ['#9fd3d6', 90, 190, 90], ['#e3d3a6', 200, 60, 70]].forEach(function (b) {
        o += '<circle cx="' + b[1] + '" cy="' + b[2] + '" r="' + b[3] + '" fill="' + b[0] + '" opacity=".4" filter="url(#cb' + seed + ')"/>';
      });
      // shoreline waves
      for (i = 0; i < 4; i++) {
        o += '<path d="M0 ' + (150 + i * 34) + ' q 40 -22 80 0 t 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="2" opacity="' + f(.5 - i * .1) + '"/>';
      }
      // sea grass blades rising from the edge
      for (i = 0; i < 16; i++) {
        var bx = R() * 260, h = 90 + R() * 150, lean = (R() - .3) * 70;
        o += '<path d="M' + f(bx) + ' -6 Q' + f(bx + lean * .4) + ' ' + f(h * .5) + ' ' + f(bx + lean) + ' ' + f(h) + '" fill="none" stroke="' + ['#5f9a7a', '#7fb892', '#4a8a6a'][i % 3] + '" stroke-width="' + f(3 + R() * 2.5) + '" stroke-linecap="round" opacity=".8"/>';
      }
      return o;
    },

    vintage: function (seed) {
      var R = rng(seed), o = '', i;
      o += '<defs><radialGradient id="vg' + seed + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="330"><stop offset="0" stop-color="#6a4a22" stop-opacity=".55"/><stop offset=".55" stop-color="#8a6a3a" stop-opacity=".22"/><stop offset="1" stop-color="#8a6a3a" stop-opacity="0"/></radialGradient></defs>';
      o += '<circle cx="0" cy="0" r="330" fill="url(#vg' + seed + ')"/>';
      // contour lines of an antique map
      for (i = 1; i < 6; i++) {
        o += '<path d="M' + (i * 44) + ' 0 C' + f(i * 44 + 30 + R() * 30) + ' ' + f(i * 30) + ' ' + f(i * 20) + ' ' + f(i * 44 + 30 + R() * 30) + ' 0 ' + (i * 44) + '" fill="none" stroke="#6a4a22" stroke-opacity="' + f(.38 - i * .04) + '" stroke-width="1.2"/>';
      }
      // dashed voyage route with an X
      o += '<path d="M30 250 C 90 190 150 230 200 150 S 290 90 330 50" fill="none" stroke="#8a3a22" stroke-opacity=".5" stroke-width="1.8" stroke-dasharray="7 6"/>';
      o += '<path d="M322 42l16 16m0-16l-16 16" stroke="#8a3a22" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>';
      // graticule ticks
      for (i = 0; i < 18; i++) o += '<line x1="' + (i * 22 + 10) + '" y1="0" x2="' + (i * 22 + 10) + '" y2="' + (i % 4 === 0 ? 14 : 7) + '" stroke="#5a3e1c" stroke-opacity=".5"/>';
      return o;
    }
  };

  /* ---------------- Divider ornaments (120 x 44) ---------------- */
  var ORN = {
    woodland: function () {
      var o = '<path d="M10 30 Q50 12 110 20" fill="none" stroke="#5a4630" stroke-width="2" stroke-linecap="round"/>';
      for (var i = 1; i < 14; i++) {
        var t = i / 14, x = 10 + 100 * t, y = 30 - 10 * Math.sin(t * 3) + (t > .5 ? 0 : 0) - 8 * t;
        y = 30 + (20 - 30) * Math.pow(t, 1.2) - 8 * Math.sin(t * Math.PI) * .9;
        o += '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x + 5) + '" y2="' + f(y - 12 * (1 - t * .4)) + '" stroke="#2f5a3c" stroke-width="1.8" stroke-linecap="round"/>';
        o += '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x + 5) + '" y2="' + f(y + 12 * (1 - t * .4)) + '" stroke="#3f6b45" stroke-width="1.8" stroke-linecap="round"/>';
      }
      [[34, 32], [62, 28]].forEach(function (c) { o += '<ellipse cx="' + c[0] + '" cy="' + (c[1] + 5) + '" rx="4.4" ry="6.4" fill="#8a6a3e" stroke="#5a4630" stroke-width=".8"/><path d="M' + (c[0] - 4) + ' ' + (c[1] + 3) + 'h8M' + (c[0] - 4) + ' ' + (c[1] + 7) + 'h8" stroke="#5a4630" stroke-width=".7"/>'; });
      return o;
    },
    celestial: function () {
      return '<path d="M70 6 A17 17 0 1 0 70 38 A13 13 0 1 1 70 6Z" fill="#f4e6ca" stroke="#d9b474" stroke-width="1"/>' +
        '<circle cx="86" cy="12" r="1.8" fill="#f4e6ca"/><circle cx="96" cy="26" r="1.3" fill="#d9b474"/><circle cx="30" cy="16" r="1.4" fill="#f4e6ca"/><circle cx="40" cy="30" r="1" fill="#d9b474"/>' +
        '<path d="M86 8v8M82 12h8" stroke="#f4e6ca" stroke-width=".8"/>';
    },
    'earth-clay': function () {
      var o = '<circle cx="60" cy="22" r="9" fill="#d08b65" stroke="#a34e32" stroke-width="1.4"/><path d="M48 22a12 12 0 0 1 24 0" fill="none" stroke="#7a3b26" stroke-width="1.4"/>';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, r1 = 14, r2 = i % 2 ? 19 : 23;
        o += '<line x1="' + f(60 + Math.cos(a) * r1) + '" y1="' + f(22 + Math.sin(a) * r1) + '" x2="' + f(60 + Math.cos(a) * r2) + '" y2="' + f(22 + Math.sin(a) * r2) + '" stroke="#a34e32" stroke-width="' + (i % 2 ? 1.6 : 2.4) + '" stroke-linecap="round"/>';
      }
      return o;
    },
    coastal: function () {
      var o = '<path d="M60 38 L36 20 A26 26 0 0 1 84 20Z" fill="#f2d9c4" stroke="#b9805f" stroke-width="1.2" stroke-linejoin="round"/>';
      for (var i = -3; i <= 3; i++) o += '<line x1="60" y1="38" x2="' + f(60 + i * 8.2) + '" y2="' + f(i * i * -.9 + 11) + '" stroke="#b9805f" stroke-width="1" opacity=".8"/>';
      return o + '<path d="M52 40h16l-3 3H55z" fill="#e3b79a" stroke="#b9805f" stroke-width=".8"/>';
    },
    vintage: function () {
      var o = '<circle cx="60" cy="22" r="17" fill="none" stroke="#5a3e1c" stroke-width="1.2"/><circle cx="60" cy="22" r="13" fill="none" stroke="#946039" stroke-width=".8" stroke-dasharray="1.5 2"/>';
      o += '<path d="M60 3 L64 22 L60 41 L56 22Z" fill="#946039" stroke="#5a3e1c" stroke-width=".7"/><path d="M41 22 L60 18 L79 22 L60 26Z" fill="#c9a36a" stroke="#5a3e1c" stroke-width=".7"/>';
      o += '<path d="M47 9 L60 20 L73 9 L62 22 L73 35 L60 24 L47 35 L58 22Z" fill="#e0c89a" stroke="#5a3e1c" stroke-width=".6" opacity=".9"/><circle cx="60" cy="22" r="2.2" fill="#8a3a22"/>';
      return o;
    }
  };

  var SEEDS = { tl: 11, tr: 23, bl: 37, br: 53 };

  function render(theme) {
    var host = document.getElementById('foliage');
    var key = 'theme:' + theme;
    var orn = document.getElementById('divider-orn');
    if (orn && orn.dataset.season !== key) {
      orn.dataset.season = key;
      orn.innerHTML = '<svg class="divider__svg" viewBox="0 0 120 44" aria-hidden="true" focusable="false">' + ORN[theme]() + '</svg>';
    }
    if (!host || host.dataset.season === key) return;
    host.dataset.season = key;
    host.innerHTML = Object.keys(SEEDS).map(function (k) {
      return '<svg class="foliage__spray foliage__spray--' + k + '" viewBox="0 0 420 420" aria-hidden="true" focusable="false">' + ART[theme](SEEDS[k]) + '</svg>';
    }).join('');
  }

  FP.themeart = { render: render, themes: Object.keys(ART) };
})((window.FrontPorch = window.FrontPorch || {}));
