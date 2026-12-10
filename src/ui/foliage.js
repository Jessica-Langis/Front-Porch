/* Foliage: procedurally drawn sprays of leaves, blooms and berries that frame
   the corners of the porch. Deterministic (seeded), so it never shimmers
   between visits; the palette follows the season. Purely decorative. */
(function (FP) {
  var PALETTES = {
    autumn: {
      leaves: ['#b5381c', '#d9541f', '#e8892b', '#c9962f', '#8a4b1f', '#7a6a2e', '#a63a1e'],
      blooms: ['#ee8a2c', '#f4a340', '#e07020', '#f7c27a'], center: '#7a3a14', berries: '#c2401d', stem: '#6a4426'
    },
    winter: {
      leaves: ['#2f5a45', '#3f6b55', '#58806a', '#7d9b8f', '#a9bfb8'],
      blooms: ['#f4f7f8', '#dbe6ea', '#c3d4da'], center: '#8aa0aa', berries: '#b5382e', stem: '#4a5a52'
    },
    spring: {
      leaves: ['#7fae5a', '#9cc470', '#5f9a56', '#b9d98a', '#4f8a4a'],
      blooms: ['#f6b8c8', '#fbe3ea', '#f3a3b8', '#fff4d6'], center: '#d9a441', berries: '#e07a9a', stem: '#5a7a40'
    },
    summer: {
      leaves: ['#4f8f3f', '#6fae4a', '#3f7a3a', '#9ccf5a', '#5a9a46'],
      blooms: ['#f2c14e', '#f08a4b', '#f7d98a', '#e8703a'], center: '#7a4a14', berries: '#b5382e', stem: '#4a6a30'
    }
  };

  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function f(n) { return n.toFixed(1); }

  function leaf(x, y, ang, size, color) {
    var s = size;
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(ang) + ')">' +
      '<path d="M0 0C' + f(s * .25) + ' ' + f(-s * .42) + ' ' + f(s * .8) + ' ' + f(-s * .38) + ' ' + f(s) + ' 0C' + f(s * .8) + ' ' + f(s * .38) + ' ' + f(s * .25) + ' ' + f(s * .42) + ' 0 0z" fill="' + color + '"/>' +
      '<path d="M0 0H' + f(s * .92) + '" stroke="#000" stroke-opacity=".22" stroke-width=".9" fill="none"/></g>';
  }

  function bloom(x, y, r, pal, rnd) {
    var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rnd() * 360) + ')">';
    var n = 9, c = pal.blooms[(rnd() * pal.blooms.length) | 0];
    for (var i = 0; i < n; i++) {
      out += '<ellipse cx="' + f(r * .62) + '" cy="0" rx="' + f(r * .55) + '" ry="' + f(r * .22) + '" transform="rotate(' + (i * 360 / n) + ')" fill="' + c + '" opacity=".95"/>';
    }
    return out + '<circle r="' + f(r * .22) + '" fill="' + pal.center + '"/></g>';
  }

  function spray(seed, pal) {
    var rnd = rng(seed), out = [];
    function pick(a) { return a[(rnd() * a.length) | 0]; }

    function grow(x, y, ang, len, depth, width) {
      var steps = Math.max(3, Math.floor(len / 22));
      var pts = [[x, y]], a = ang;
      for (var i = 1; i <= steps; i++) {
        a += (rnd() - .5) * 16 + 5;
        x += Math.cos(a * Math.PI / 180) * (len / steps);
        y += Math.sin(a * Math.PI / 180) * (len / steps);
        pts.push([x, y]);
      }
      out.push('<path d="M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + '" stroke="' + pal.stem + '" stroke-width="' + f(width) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
      for (var j = 1; j < pts.length; j++) {
        var p = pts[j], size = 34 + rnd() * 34 - depth * 5;
        var side = j % 2 ? 1 : -1;
        out.push(leaf(p[0], p[1], a + side * (40 + rnd() * 40), size, pick(pal.leaves)));
        if (rnd() > .45) out.push(leaf(p[0], p[1], a - side * (35 + rnd() * 45), size * .85, pick(pal.leaves)));
        if (depth === 2 && j > 2 && rnd() > .8) out.push(bloom(p[0], p[1], 22 + rnd() * 8, pal, rnd));
        if (depth > 0 && j > 1 && rnd() > .55) grow(p[0], p[1], a + side * (28 + rnd() * 30), len * .5, depth - 1, width * .6);
      }
      var end = pts[pts.length - 1];
      out.push(leaf(end[0], end[1], a, 40 + rnd() * 22, pick(pal.leaves)));
      var r = rnd();
      if (depth >= 1 && r > .45) out.push(bloom(end[0], end[1], 26 + rnd() * 14, pal, rnd));
      else if (r > .55) {
        for (var b = 0; b < 4; b++) out.push('<circle cx="' + f(end[0] + (rnd() - .5) * 22) + '" cy="' + f(end[1] + (rnd() - .5) * 22) + '" r="' + f(3 + rnd() * 2.5) + '" fill="' + pal.berries + '"/>');
      }
    }

    var n = 5;
    for (var i = 0; i < n; i++) grow(-6, -6, 8 + (i / (n - 1)) * 74 + (rnd() - .5) * 8, 150 + rnd() * 120, 2, 3.6);
    return out.join('');
  }


  /* ---- Divider ornament: a small botanical sprig per season (120 x 44) ---- */
  function flower5(x, y, r, color, centre) {
    var out = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">';
    for (var i = 0; i < 5; i++) {
      out += '<ellipse cx="0" cy="' + f(-r * .62) + '" rx="' + f(r * .42) + '" ry="' + f(r * .66) + '" transform="rotate(' + (i * 72) + ')" fill="' + color + '" stroke="#000" stroke-opacity=".12" stroke-width=".4"/>';
    }
    return out + '<circle r="' + f(r * .26) + '" fill="' + centre + '"/></g>';
  }
  function curve(p0, p1, p2, t) {
    var u = 1 - t;
    return {
      x: u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      y: u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
      a: Math.atan2(2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])) * 180 / Math.PI
    };
  }

  function ornament(season) {
    var pal = PALETTES[season] || PALETTES.autumn, o = '', i, t, pt, c;
    if (season === 'autumn') {
      var cols = ['#b5381c', '#e8892b', '#d9541f', '#c9962f', '#e8a23b'];
      var angs = [-168, -128, -90, -52, -12], sizes = [19, 23, 26, 23, 19];
      o += '<path d="M60 42 C60 38 60 34 60 30" stroke="' + pal.stem + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      o += '<path d="M60 38 Q48 36 38 38" stroke="' + pal.stem + '" stroke-width="1" fill="none"/><path d="M60 38 Q72 36 82 38" stroke="' + pal.stem + '" stroke-width="1" fill="none"/>';
      for (i = 0; i < angs.length; i++) {
        var side = i < 2 ? [38, 38] : i > 2 ? [82, 38] : [60, 36];
        o += leaf(i === 2 ? 60 : (i < 2 ? 41 : 79), i === 2 ? 36 : 38, angs[i], sizes[i], cols[i]);
      }
      o += '<circle cx="52" cy="40" r="1.5" fill="' + pal.berries + '"/><circle cx="68" cy="40" r="1.5" fill="' + pal.berries + '"/>';
    } else if (season === 'spring') {
      var P0 = [18, 40], P1 = [52, 36], P2 = [100, 12];
      o += '<path d="M' + P0 + ' Q' + P1 + ' ' + P2 + '" stroke="' + pal.stem + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      o += '<path d="M54 33 Q58 22 56 14" stroke="' + pal.stem + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
      o += '<path d="M72 26 Q82 28 90 34" stroke="' + pal.stem + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
      for (i = 0; i < 6; i++) {
        t = 0.1 + i * 0.14; pt = curve(P0, P1, P2, t);
        o += leaf(pt.x, pt.y, pt.a + (i % 2 ? 62 : -62), 11 - i * .5, pal.leaves[i % pal.leaves.length]);
      }
      o += flower5(100, 12, 7.5, pal.blooms[0], pal.center) + flower5(56, 13, 6.2, pal.blooms[1], pal.center) + flower5(90, 34, 5.2, pal.blooms[2], pal.center);
      o += '<circle cx="36" cy="30" r="2" fill="' + pal.berries + '"/><circle cx="68" cy="20" r="1.8" fill="' + pal.blooms[1] + '"/>';
    } else if (season === 'summer') {
      var Q0 = [10, 36], Q1 = [60, 2], Q2 = [110, 36];
      o += '<path d="M' + Q0 + ' Q' + Q1 + ' ' + Q2 + '" stroke="' + pal.stem + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
      for (i = 0; i < 13; i++) {
        t = 0.05 + i * 0.075; pt = curve(Q0, Q1, Q2, t);
        var len = 4 + 9 * Math.sin(Math.PI * Math.min(1, t * 1.02));
        c = pal.leaves[i % pal.leaves.length];
        o += leaf(pt.x, pt.y, pt.a - 58, len, c) + leaf(pt.x, pt.y, pt.a + 58, len, pal.leaves[(i + 2) % pal.leaves.length]);
      }
      o += leaf(110, 36, 20, 8, pal.leaves[0]) + leaf(10, 36, 160, 8, pal.leaves[1]);
    } else { // winter
      var W0 = [10, 30], W1 = [58, 22], W2 = [110, 26];
      o += '<path d="M' + W0 + ' Q' + W1 + ' ' + W2 + '" stroke="#5a4636" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      for (i = 0; i < 17; i++) {
        t = 0.04 + i * 0.058; pt = curve(W0, W1, W2, t);
        var nl = 8 + 6 * Math.sin(Math.PI * t), col = pal.leaves[i % 3];
        [-1, 1].forEach(function (sd) {
          var ang = (pt.a + sd * 48) * Math.PI / 180;
          o += '<path d="M' + f(pt.x) + ' ' + f(pt.y) + ' l' + f(Math.cos(ang) * nl) + ' ' + f(Math.sin(ang) * nl) + '" stroke="' + col + '" stroke-width="1.5" stroke-linecap="round"/>';
        });
        var ang2 = pt.a * Math.PI / 180 - Math.PI / 2;
        if (i % 3 === 1) o += '<path d="M' + f(pt.x) + ' ' + f(pt.y) + ' l' + f(Math.cos(ang2) * 6) + ' ' + f(Math.sin(ang2) * 6) + '" stroke="' + pal.leaves[1] + '" stroke-width="1.2" stroke-linecap="round"/>';
      }
      [[44, 21], [52, 26], [78, 22]].forEach(function (b) {
        o += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.7" fill="#9a3f38"/><circle cx="' + (b[0] - .8) + '" cy="' + (b[1] - .9) + '" r=".8" fill="#fff" opacity=".45"/>';
      });
    }
    return '<svg class="divider__svg" viewBox="0 0 120 44" aria-hidden="true" focusable="false">' + o + '</svg>';
  }

  function setOrnament(season) {
    var host = document.getElementById('divider-orn');
    if (!host || host.dataset.season === season) return;
    host.dataset.season = season;
    host.innerHTML = ornament(season);
  }

  var SEEDS = { tl: 11, tr: 23, bl: 37, br: 53 };

  function render(season) {
    setOrnament(season);
    var host = document.getElementById('foliage');
    if (!host) return;
    var pal = PALETTES[season] || PALETTES.autumn;
    if (host.dataset.season === season) return;
    host.dataset.season = season;
    host.innerHTML = Object.keys(SEEDS).map(function (k) {
      return '<svg class="foliage__spray foliage__spray--' + k + '" viewBox="0 0 420 420" aria-hidden="true" focusable="false">' + spray(SEEDS[k], pal) + '</svg>';
    }).join('');
  }

  FP.foliage = { render: render, seasons: Object.keys(PALETTES) };
})((window.FrontPorch = window.FrontPorch || {}));
