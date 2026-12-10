/* Ambient particles: falling leaves (autumn), snow, petals, pollen motes.
   One small canvas, a couple dozen particles, DPR-capped, paused when the tab is
   hidden, and completely off for reduced-motion / "Calm" mode. */
(function (FP) {
  var canvas, ctx, w = 0, h = 0, dpr = 1;
  var items = [], kind = 'motes', raf = 0, last = 0;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');

  function calm() {
    return mq.matches || document.documentElement.hasAttribute('data-calm');
  }

  // What drifts depends on the theme first, then the season.
  function chooseKind(theme, season) {
    switch (theme) {
      case 'woodland': return season === 'winter' ? 'snow' : 'pollen';
      case 'celestial': return 'stars';
      case 'coastal': return 'glints';
      case 'earth-clay': case 'vintage': return 'none';
      default: return { winter: 'snow', autumn: 'leaves', spring: 'petals', summer: 'motes' }[season] || 'leaves';
    }
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function make(initial) {
    var p = {
      x: rand(0, w), y: initial ? rand(0, h) : -20,
      r: 1, vx: 0, vy: 0, a: 1, ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-1, 1), c: '255,255,255'
    };
    switch (kind) {
      case 'snow':
        p.r = rand(1.2, 3.4); p.vy = rand(14, 34); p.vx = rand(-6, 6); p.a = rand(0.5, 0.85); p.c = '150,172,190'; break;
      case 'leaves':
        p.r = rand(3, 5.5); p.vy = rand(20, 40); p.vx = rand(-14, 14); p.a = rand(0.55, 0.85);
        p.c = ['201,120,52', '224,160,70', '168,86,48', '190,150,60'][(Math.random() * 4) | 0]; break;
      case 'petals':
        p.r = rand(2.5, 4); p.vy = rand(12, 26); p.vx = rand(4, 16); p.a = rand(0.5, 0.8);
        p.c = ['255,214,226', '255,240,244', '250,200,214'][(Math.random() * 3) | 0]; break;
      case 'pollen':
        p.seed = Math.random() < 0.4; p.y = initial ? rand(0, h) : h + 10;
        p.r = p.seed ? rand(1.6, 2.6) : rand(1, 2.2); p.vy = -rand(2, 8); p.vx = p.seed ? rand(6, 16) : rand(-3, 3);
        p.a = rand(0.35, 0.7); p.c = p.seed ? '238,236,214' : '205,190,70'; break;
      case 'stars':
        p.y = rand(0, h * 0.75); p.r = rand(0.7, 1.9); p.c = '244,230,202'; break;
      case 'glints':
        p.y = rand(h * 0.15, h); p.r = rand(1, 2.4); p.vx = rand(2, 6); p.vy = 0; p.c = '255,250,225'; break;
      case 'fireflies':
        p.y = rand(h * 0.35, h * 0.95); p.r = rand(1.4, 2.6); p.vx = rand(-9, 9); p.vy = rand(-7, 7);
        p.c = '255,233,150'; break;
      default: // motes
        p.y = initial ? rand(0, h) : h + 10;
        p.r = rand(1, 2.4); p.vy = -rand(3, 9); p.vx = rand(-3, 3); p.a = rand(0.3, 0.65); p.c = '214,170,70';
    }
    return p;
  }

  function seed() {
    var n = Math.max(8, Math.min(26, Math.round((w * h) / 80000)));
    items = [];
    for (var i = 0; i < n; i++) items.push(make(true));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      p.ph += dt;
      if (kind === 'fireflies') {
        p.vx += Math.cos(p.ph * 0.9 + i) * 8 * dt;
        p.vy += Math.sin(p.ph * 0.7 + i * 2) * 8 * dt;
        p.vx *= 0.99; p.vy *= 0.99;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(p.ph * 1.6 + i), 2);
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        g.addColorStop(0, 'rgba(' + p.c + ',' + (0.85 * glow) + ')');
        g.addColorStop(1, 'rgba(' + p.c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 6.283); ctx.fill();
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < h * 0.2) p.vy += 4 * dt; if (p.y > h + 10) p.vy -= 6 * dt;
        continue;
      }
      if (kind === 'stars' || kind === 'glints') {
        var tw = Math.pow(0.5 + 0.5 * Math.sin(p.ph * (kind === 'stars' ? 1.3 : 2.1) + i * 1.7), 2);
        p.x += p.vx * dt; if (p.x > w + 10) p.x = -10;
        ctx.fillStyle = 'rgba(' + p.c + ',' + (0.12 + 0.8 * tw) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.5 * tw), 0, 6.283); ctx.fill();
        continue;
      }
      p.x += (p.vx + Math.sin(p.ph * 1.2) * 10) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt * 2;
      ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
      ctx.beginPath();
      if (kind === 'leaves' || kind === 'petals' || p.seed) {
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.55, p.rot, 0, 6.283);
      } else {
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
      }
      ctx.fill();
      if (p.y > h + 24 || p.y < -30 || p.x > w + 30 || p.x < -30) items[i] = make(false);
    }
  }

  function start() { if (!raf && kind !== 'none' && !calm() && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, w, h); }

  FP.particles = {
    init: function () {
      canvas = document.getElementById('ambient');
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext('2d');
      resize();
      var t;
      window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 150); });
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      if (mq.addEventListener) mq.addEventListener('change', function () { calm() ? stop() : start(); });
      start();
    },
    update: function (theme, season) {
      if (!ctx) return;
      var k = chooseKind(theme, season);
      if (k !== kind) { kind = k; seed(); }
      calm() || kind === 'none' ? stop() : start();
    }
  };
})((window.FrontPorch = window.FrontPorch || {}));
