/* Visual vocabulary: line icons and painted scenes for the cards.
   Everything is keyed by name from the registry. Unknown keys fall back
   gracefully, so a new app never needs new art to appear. Add art by adding
   a key here, or drop a photo in assets/art/ and set `image` in the registry. */
(function (FP) {
  var NS = 'http://www.w3.org/2000/svg';

  /* ---- Icons: 24x24 line art ------------------------------------------ */
  var GLYPHS = {
    people:    '<circle cx="12" cy="8" r="2.8"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/><path d="M7 19.5v-2.2a5 5 0 0 1 10 0v2.2z"/><path d="M1.8 18.5v-1.4a3.6 3.6 0 0 1 3.7-3.5M22.2 18.5v-1.4a3.6 3.6 0 0 0-3.7-3.5"/>',
    compass:   '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    mountains: '<path d="m2.5 19 6.5-11 4 6.5 2.5-3.5 6 8z"/><path d="m7.2 11.5 1.8 1 1.5-1.2"/>',
    ripple:    '<circle cx="12" cy="14" r="1.6"/><path d="M8 11a5.7 5.7 0 0 1 8 0M5 8a10 10 0 0 1 14 0"/><path d="M4 19c3 2 13 2 16 0" opacity=".7"/>',
    water:     '<path d="M3 9c3-3 6 3 9 0s6 3 9 0"/><path d="M3 15c3-3 6 3 9 0s6 3 9 0"/>',
    tower:     '<path d="m8 21 2-11h4l2 11"/><path d="m9 10 3-5 3 5"/><path d="M7 21h10"/>',
    hearth:    '<path d="M3.5 11 12 4l8.5 7v9h-17z"/><path d="M10 20v-5.5a2 2 0 0 1 4 0V20"/>',
    leaf:      '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z"/><path d="M5 19 13 11"/>',
    door:      '<path d="M6 21V10a6 6 0 0 1 12 0v11"/><path d="M4 21h16"/>',
    /* tab icons */
    star:      '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>',
    hammer:    '<path d="m4 20 8.5-8.5"/><path d="m11 6 3-3 7 7-3 3z"/>',
    layers:    '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    bulb:      '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    pause:     '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    archive:   '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
    /* chrome */
    search:    '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
    gear:      '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.4v3M12 18.6v3M2.4 12h3M18.6 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
    arrow:     '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };

  function glyph(name, cls) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'glyph' + (cls ? ' ' + cls : ''));
    svg.innerHTML = GLYPHS[name] || GLYPHS.door;
    return svg;
  }

  function monogram(name) {
    var s = document.createElement('span');
    s.className = 'glyph glyph--mono';
    s.setAttribute('aria-hidden', 'true');
    s.textContent = (name || '?').trim().charAt(0).toUpperCase();
    return s;
  }

  // Icon element: image asset if given (falls back on error), else a named
  // glyph, else a monogram of the app's name.
  function icon(app) {
    var spec = app.icon || {};
    function fallback() {
      return spec.glyph && GLYPHS[spec.glyph] ? glyph(spec.glyph) : monogram(app.name);
    }
    if (spec.src) {
      var img = new Image();
      img.alt = '';
      img.className = 'glyph glyph--img';
      img.decoding = 'async';
      img.addEventListener('error', function () {
        if (img.parentNode) img.parentNode.replaceChild(fallback(), img);
      }, { once: true });
      img.src = spec.src;
      return img;
    }
    return fallback();
  }

  /* ---- Painted scenes: 400x310 -------------------------------------------
     Each scene is a small illustration in the porch's warm palette. Gradient
     ids are made unique per instance so many cards can share a page. */
  var uid = 0;
  function G() { return 'g' + (uid++); }
  function grad(id, stops, x2, y2) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>';
  }
  function svg(defs, body) {
    return '<svg class="scene" viewBox="0 0 400 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' + body + '</svg>';
  }

  var SCENES = {
    /* A warm table: mug, framed sunset, apples, a houseplant */
    hearth: function () {
      var a = G(), b = G(), c = G();
      var spoons = '';
      for (var i = 0; i < 9; i++) spoons += '<circle cx="' + (212 + i * 11) + '" cy="58" r="2.6" fill="#3b2a1c"/>';
      return svg(
        grad(a, [[0, '#d9a362'], [.55, '#a8672f'], [1, '#6a3b1b']]) + grad(b, [[0, '#f6b866'], [.5, '#e08a5a'], [1, '#6c5a86']]) + grad(c, [[0, '#8c552a'], [1, '#4d2c14']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/>' +
        '<circle cx="320" cy="40" r="90" fill="#ffe3a8" opacity=".25"/>' +
        '<g fill="#5d8a3a"><ellipse cx="38" cy="38" rx="46" ry="15" transform="rotate(-30 38 38)"/><ellipse cx="60" cy="14" rx="40" ry="13" transform="rotate(10 60 14)" fill="#74a047"/><ellipse cx="22" cy="78" rx="38" ry="12" transform="rotate(35 22 78)" fill="#4a7530"/><ellipse cx="82" cy="52" rx="30" ry="10" transform="rotate(-8 82 52)" fill="#86b255"/></g>' +
        /* calendar + framed picture */
        '<rect x="200" y="62" width="128" height="112" rx="5" fill="#f1e6d0"/>' + spoons +
        '<rect x="208" y="72" width="112" height="94" rx="3" fill="url(#' + b + ')"/>' +
        '<path d="M208 142 252 104l22 26 16-14 30 36v14H208z" fill="#3e3550" opacity=".85"/>' +
        '<g fill="#1f1a24"><circle cx="248" cy="136" r="3.2"/><rect x="245" y="139" width="6" height="14" rx="2"/><circle cx="262" cy="134" r="3.6"/><rect x="258.5" y="138" width="7" height="16" rx="2"/><circle cx="278" cy="138" r="3"/><rect x="275" y="141" width="6" height="12" rx="2"/></g>' +
        /* table */
        '<rect y="226" width="400" height="84" fill="url(#' + c + ')"/><rect y="226" width="400" height="4" fill="#c18a52" opacity=".55"/>' +
        /* mug */
        '<path d="M120 150c26 8 12 52-8 56" fill="none" stroke="#efe3cf" stroke-width="12" stroke-linecap="round"/>' +
        '<rect x="30" y="132" width="92" height="94" rx="20" fill="#efe3cf"/><rect x="30" y="132" width="92" height="20" rx="10" fill="#fbf4e4"/>' +
        '<g fill="#a98258" opacity=".75"><circle cx="52" cy="170" r="2"/><circle cx="76" cy="186" r="2.4"/><circle cx="98" cy="166" r="1.8"/><circle cx="62" cy="204" r="2"/><circle cx="102" cy="202" r="2.2"/><circle cx="86" cy="152" r="1.6"/></g>' +
        /* apples in a bowl */
        '<ellipse cx="318" cy="228" rx="78" ry="14" fill="#2f1a0d" opacity=".4"/>' +
        '<path d="M244 196h148c-6 34-32 44-74 44s-68-10-74-44z" fill="#6a3f1f"/>' +
        '<g><circle cx="276" cy="190" r="24" fill="#b3261e"/><circle cx="322" cy="182" r="26" fill="#c9372a"/><circle cx="360" cy="194" r="22" fill="#a21f1a"/><circle cx="300" cy="208" r="20" fill="#d0452f"/></g>' +
        '<g fill="#fff" opacity=".35"><ellipse cx="268" cy="180" rx="5" ry="8"/><ellipse cx="314" cy="171" rx="5" ry="9"/><ellipse cx="352" cy="186" rx="4" ry="7"/></g>'
      );
    },
    /* A brass compass on an old map */
    wayfinder: function () {
      var a = G(), b = G(), c = G();
      var contours = '', ticks = '', i;
      for (i = 0; i < 7; i++) contours += '<path d="M-20 ' + (40 + i * 40) + 'C60 ' + (10 + i * 40) + ' 120 ' + (80 + i * 40) + ' 200 ' + (44 + i * 40) + 'S330 ' + (20 + i * 40) + ' 420 ' + (60 + i * 40) + '" stroke-opacity="' + (0.34 - i * 0.03).toFixed(2) + '"/>';
      for (i = 0; i < 24; i++) {
        var ang = i * 15, len = i % 6 === 0 ? 14 : 7;
        ticks += '<line x1="0" y1="-62" x2="0" y2="' + (-62 + len) + '" transform="rotate(' + ang + ')" stroke-width="' + (i % 6 === 0 ? 2.2 : 1.2) + '"/>';
      }
      return svg(
        grad(a, [[0, '#ecdcae'], [1, '#d3b884']]) + grad(b, [[0, '#e9c36a'], [.5, '#a97b2c'], [1, '#5b3f14']], 1, 1) + grad(c, [[0, '#fbf2dc'], [1, '#e8d5a6']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/>' +
        '<g fill="none" stroke="#8a5a2b" stroke-width="1.4">' + contours + '</g>' +
        '<g fill="none" stroke="#9a7a3a" stroke-width="1" stroke-dasharray="3 5" opacity=".6"><path d="M20 260C90 200 150 250 220 190S330 150 390 90"/></g>' +
        '<g fill="#4f6b32"><ellipse cx="46" cy="30" rx="44" ry="11" transform="rotate(35 46 30)"/><ellipse cx="82" cy="14" rx="36" ry="9" transform="rotate(12 82 14)" fill="#668447"/><ellipse cx="24" cy="70" rx="34" ry="9" transform="rotate(62 24 70)" fill="#3e5726"/></g>' +
        /* chain */
        '<path d="M205 40c40-30 120-10 150 60s-10 120-60 140" fill="none" stroke="#6b4a24" stroke-width="5" stroke-dasharray="7 4" stroke-linecap="round"/>' +
        '<circle cx="200" cy="48" r="13" fill="none" stroke="url(#' + b + ')" stroke-width="6"/>' +
        '<ellipse cx="212" cy="262" rx="100" ry="14" fill="#3a230d" opacity=".25"/>' +
        '<g transform="translate(200 168)">' +
          '<circle r="94" fill="url(#' + b + ')"/><circle r="82" fill="#7a5420"/><circle r="78" fill="url(#' + c + ')"/>' +
          '<g stroke="#5a3d16">' + ticks + '</g>' +
          '<g fill="#6b4a1c"><path d="M0-56 7-7 56 0 7 7 0 56-7 7-56 0-7-7z"/></g>' +
          '<path d="M0-56 7-7 0 0z" fill="#b3261e"/><path d="M0 0-7-7 0-56z" fill="#d84a38"/>' +
          '<g transform="rotate(38)"><path d="M0-48 6 0H-6z" fill="#b3261e"/><path d="M0 48-6 0H6z" fill="#f6efe0" stroke="#8a6a3a" stroke-width=".8"/></g>' +
          '<circle r="5" fill="#a97b2c" stroke="#5a3d16"/>' +
        '</g>'
      );
    },
    /* A stag at the edge of a misty valley at golden hour */
    world: function () {
      var a = G(), b = G(), c = G();
      var pines = '', i;
      for (i = 0; i < 16; i++) {
        var x = 10 + i * 25 + (i % 3) * 5, h = 40 + (i * 13) % 26;
        pines += '<path d="M' + x + ' 200l' + (-9) + ' 0 9 -' + h + ' 9 ' + h + 'z" fill="' + (i % 2 ? '#2f4a2a' : '#3a5a30') + '"/>';
      }
      return svg(
        grad(a, [[0, '#f4b76e'], [.45, '#fbd9a0'], [1, '#fdeccb']]) + grad(b, [[0, '#7a8a52'], [1, '#4d5a28']]) + grad(c, [[0, '#a9bccd'], [1, '#d7dfe0']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/>' +
        '<circle cx="320" cy="82" r="70" fill="#fff3d0" opacity=".55"/><circle cx="320" cy="82" r="22" fill="#fff8e3"/>' +
        '<path d="M-10 170 60 96l30 36 50-60 56 70 44-40 70 60 70-52 40 40v60H-10z" fill="url(#' + c + ')"/>' +
        '<path d="m140 72 18 24-12-4-6 10-8-12-10 8z M278 98l14 16-9-2-5 7-6-8-8 4z" fill="#fff" opacity=".9"/>' +
        '<rect y="170" width="400" height="30" fill="#e8d6ac" opacity=".5"/>' +
        '<g>' + pines + '</g><rect y="198" width="400" height="14" fill="#2a4025"/>' +
        '<path d="M-10 222c80-16 140-4 220-20s140-6 200-18v60H-10z" fill="#b7cfd2" opacity=".85"/>' +
        '<path d="M-10 240C70 214 150 262 240 232s120-6 170-16v100H-10z" fill="url(#' + b + ')"/>' +
        '<path d="M-10 276C100 248 200 292 410 262v50H-10z" fill="#3f4a1e"/>' +
        /* the stag */
        '<g transform="translate(98 214)" fill="#4a2e17" stroke="#4a2e17" stroke-linecap="round" stroke-linejoin="round">' +
          '<ellipse cx="0" cy="8" rx="42" ry="17" stroke="none"/>' +
          '<path d="M30 0C44-10 48-26 56-36l12 0 2 9c-8 4-10 14-14 22z" stroke="none"/>' +
          '<ellipse cx="68" cy="-36" rx="13" ry="7" transform="rotate(-24 68 -36)" stroke="none"/>' +
          '<g stroke-width="3.4" fill="none"><path d="M-30 20v32M-14 22v32M18 22v32M34 18v34"/></g>' +
          '<g stroke-width="2.6" fill="none"><path d="M62-42c-4-18-2-32 8-44M66-46c8-12 22-18 34-16M62-54c-10-10-18-12-26-8M68-62c4-8 12-12 22-12M66-78c-2-8-8-12-14-14"/></g>' +
        '</g>' +
        '<g fill="#fff" opacity=".18"><ellipse cx="200" cy="250" rx="220" ry="12"/></g>'
      );
    },
    /* A maple leaf adrift on rippling water */
    ripple: function () {
      var a = G(), b = G(), rings = '', i;
      for (i = 0; i < 6; i++) {
        rings += '<ellipse cx="268" cy="196" rx="' + (26 + i * 28) + '" ry="' + (8 + i * 9) + '" stroke-opacity="' + (0.7 - i * 0.1).toFixed(2) + '" style="--i:' + i + '"/>';
      }
      return svg(
        grad(a, [[0, '#6d8a8d'], [.5, '#34535a'], [1, '#18323a']]) + grad(b, [[0, '#f08a3c'], [1, '#b13a1f']], 1, 1),
        '<rect width="400" height="310" fill="url(#' + a + ')"/>' +
        '<ellipse cx="90" cy="40" rx="140" ry="40" fill="#ffd9a0" opacity=".22"/><ellipse cx="330" cy="30" rx="90" ry="22" fill="#ffd9a0" opacity=".16"/>' +
        '<g class="m-ripple" fill="none" stroke="#e7f1ee" stroke-width="2">' + rings + '</g>' +
        '<ellipse cx="268" cy="206" rx="40" ry="10" fill="#0e1f25" opacity=".4"/>' +
        '<g transform="translate(268 188) rotate(-14) scale(1.25 .72)"><path d="M0-34 7-20 18-26 14-8 30-12 20 2 28 12 10 10 8 30 0 22-8 30-10 10-28 12-20 2-30-12-14-8-18-26-7-20z" fill="url(#' + b + ')"/><path d="M0 24V-24M0 0-18-14M0 0 18-14M0 8-14 6M0 8 14 6" stroke="#7a2a14" stroke-width="1.2" opacity=".7" fill="none"/></g>' +
        '<path d="M-10 262c70-10 140 6 220-2s150 6 200-4v60H-10z" fill="#102830" opacity=".55"/>'
      );
    },
    /* Calm water, one drop */
    stillwater: function () {
      var a = G(), rings = '', i;
      for (i = 0; i < 6; i++) rings += '<ellipse cx="200" cy="170" rx="' + (18 + i * 30) + '" ry="' + (5 + i * 9) + '" stroke-opacity="' + (0.75 - i * 0.11).toFixed(2) + '" style="--i:' + i + '"/>';
      return svg(
        grad(a, [[0, '#b7cfd2'], [.5, '#6f98a4'], [1, '#2f5560']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/><ellipse cx="200" cy="40" rx="220" ry="46" fill="#fff" opacity=".28"/>' +
        '<g class="m-ripple" fill="none" stroke="#f4fbfb" stroke-width="2">' + rings + '</g>' +
        '<path d="M200 96c10 16 16 26 16 36a16 16 0 0 1-32 0c0-10 6-20 16-36z" fill="#eaf6f6" opacity=".85"/>'
      );
    },
    /* A fire tower on the ridge at dusk */
    lookout: function () {
      var a = G();
      return svg(
        grad(a, [[0, '#7c5a78'], [.5, '#e59a68'], [1, '#f6cf8c']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/><circle cx="90" cy="150" r="34" fill="#fff0c4" opacity=".8"/>' +
        '<path d="M-10 200 70 150l60 36 70-56 80 60 80-40 40 30v130H-10z" fill="#6b4a5a" opacity=".7"/>' +
        '<path d="M-10 250 80 210l70 24 90-44 90 46 80-22v96H-10z" fill="#3e3040"/>' +
        '<g fill="#2a2030"><path d="M262 232 272 150h16l10 82z"/><rect x="258" y="138" width="44" height="14"/><path d="m254 138 26-22 26 22z"/></g><circle cx="280" cy="146" r="4" fill="#ffe29a"/>' +
        '<path d="M120 90q8-8 16 0q8-8 16 0M160 60q6-6 12 0q6-6 12 0" fill="none" stroke="#2a2030" stroke-width="2" stroke-linecap="round"/>'
      );
    },
    'default': function () {
      var a = G();
      return svg(
        grad(a, [[0, '#ecdcae'], [1, '#c9a86c']]),
        '<rect width="400" height="310" fill="url(#' + a + ')"/><g fill="none" stroke="#8a5a2b" stroke-opacity=".4" stroke-width="2"><path d="M110 310V150a90 90 0 0 1 180 0v160"/><path d="M150 310V160a50 50 0 0 1 100 0v150"/></g>'
      );
    }
  };
  SCENES.world3d = SCENES.world;

  function scene(key) { return (SCENES[key] || SCENES['default'])(); }

  // Media for a card: the photo if given (falling back to the scene), else the scene.
  function media(app) {
    var wrap = document.createElement('div');
    wrap.className = 'card__art';
    function paint() { wrap.innerHTML = scene(app.motif); }
    if (app.image) {
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.addEventListener('error', function () { paint(); }, { once: true });
      img.src = app.image;
      wrap.appendChild(img);
    } else {
      paint();
    }
    return wrap;
  }

  FP.art = { icon: icon, glyph: glyph, media: media, scene: scene, glyphNames: Object.keys(GLYPHS), sceneNames: Object.keys(SCENES) };
})((window.FrontPorch = window.FrontPorch || {}));
