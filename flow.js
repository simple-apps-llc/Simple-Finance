/* Follow a paycheck. One set of dots, six shapes, scrubbed by scroll.
   Every dot is the same money ($2, or $3 on a phone), so each shape is a true picture of the numbers. */
(function () {
  var sec = document.getElementById('flow'); if (!sec) return;
  var cv = sec.querySelector('canvas'), cx = cv.getContext('2d'), stage = sec.querySelector('.fw-stage');
  var caps = [].slice.call(sec.querySelectorAll('.fw-cap')), labs = [].slice.call(sec.querySelectorAll('.fw-lab')), mid = sec.querySelector('.fw-mid');
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var AMT = [1350, 420, 290, 160, 118, 380, 500, 400], TOT = 3618;
  var COL = ['#2EDDB0', '#8BE36F', '#5AA9FF', '#FFB454', '#B79BFF', '#FF7AA8', '#49D3F2', '#FFFFFF'];
  var S = 6, W, H, D, N, unit, cat, X, Y, C, R, seed, dly, path, running = 0, P = null, ptr = { x: -1e4, y: -1e4, a: 0 }, lastCap = -1, last = 0;
  var rs = 7; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
  function gauss() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.28318 * rnd()); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Fill any drawn shape with about n evenly spaced points. */
  function fill(w, h, draw, n) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    var o = document.createElement('canvas'); o.width = w; o.height = h; var g = o.getContext('2d', { willReadFrequently: true }); draw(g, w, h);
    var px = g.getImageData(0, 0, w, h).data, lo = .8, hi = 60, best = [], st = 4;
    for (var k = 0; k < 16; k++) {
      st = (lo + hi) / 2; var pts = [], row = 0;
      for (var y = st / 2; y < h; y += st * .866, row++) for (var x = (row % 2 ? st : st / 2); x < w; x += st) {
        var q = ((y | 0) * w + (x | 0)) * 4; if (px[q + 3] > 120) pts.push([x, y, px[q + 1] < 90 ? 1 : 0]);
      }
      if (pts.length >= n) { best = pts; lo = st; } else hi = st;
    }
    shuffle(best); best.step = lo; return best;
  }
  function put(k, i, x, y, c) { X[k][i] = x; Y[k][i] = y; C[k][i] = c; }

  function build() {
    var b = stage.getBoundingClientRect(); W = Math.round(b.width); H = Math.round(b.height); if (!W || !H) return;
    D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; rs = 7;
    var phone = W < 700; unit = phone ? 3 : 2; N = Math.round(TOT / unit);
    var un = sec.querySelector('.fw-u'); if (un) un.textContent = un.dataset.f.replace('#', unit);
    X = []; Y = []; C = []; R = []; for (var k = 0; k <= S; k++) { X.push(new Float32Array(N)); Y.push(new Float32Array(N)); C.push(new Uint8Array(N)); R.push(1.5); }
    cat = new Uint8Array(N); seed = new Float32Array(N); dly = new Float32Array(N);
    var i, c, n = 0, cnt = AMT.map(function (a) { return Math.round(a / unit); }); cnt[0] += N - cnt.reduce(function (a, v) { return a + v; }, 0);
    var from = []; for (c = 0; c < 8; c++) { from.push(n); for (i = 0; i < cnt[c]; i++) cat[n++] = c; }
    for (i = 0; i < N; i++) { seed[i] = rnd(); dly[i] = rnd(); }
    var top = Math.max(caps[0].offsetTop + Math.max.apply(0, caps.map(function (e) { return e.offsetHeight; })) + 14, H * .3), bot = H - (phone ? 96 : 44), rh = bot - top, cxm = W / 2, cym = (top + bot) / 2, pts;

    /* 0: off above the screen, then the amount itself */
    for (i = 0; i < N; i++) put(0, i, cxm + gauss() * W * .3, -40 - rnd() * H * .9, 0);
    var txt = sec.dataset.amount, tw = Math.min(W * .9, 1080), fs = 400; cx.font = '800 100px -apple-system,"SF Pro Display",Helvetica,Arial,sans-serif';
    fs = Math.min(tw / cx.measureText(txt).width * 100, rh * 1.15);
    pts = fill(tw, fs * 1.02, function (g, w, h) { g.font = '800 ' + fs + 'px -apple-system,"SF Pro Display",Helvetica,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2 + fs * .03); }, N);
    for (i = 0; i < N; i++) put(1, i, cxm - tw / 2 + pts[i % pts.length][0], cym - fs * .51 + pts[i % pts.length][1], seed[i] < .2 ? 7 : 0);
    R[1] = pts.step * .37; R[0] = R[1];

    /* 2: one cluster per category; area is money */
    var cols = phone ? 2 : 4, rows = 8 / cols, gw = Math.min(W * .92, 1160) / cols, gh = rh / rows, lab = phone ? 38 : 48;
    var rmax = Math.min(gw * .44, (gh - lab) / 2), sp = rmax / Math.sqrt(cnt[0]);
    for (c = 0; c < 8; c++) {
      var r0 = sp * Math.sqrt(cnt[c]), gx = cxm + ((c % cols) - (cols - 1) / 2) * gw, base = top + Math.floor(c / cols) * gh + gh - lab, gy = base - Math.max(r0, 8) - 4;
      for (i = 0; i < cnt[c]; i++) { var a = i * 2.399963, rr = sp * Math.sqrt(i + .5); put(2, from[c] + i, gx + Math.cos(a) * rr, gy + Math.sin(a) * rr, c); }
      labs[c].style.transform = 'translate(' + gx + 'px,' + (base + 2) + 'px) translateX(-50%)';
    }
    R[2] = sp * .72;

    /* 3: the budget ring, in category order */
    var Ro = Math.min(rh * .49, W * .42), Ri = Ro * .66, area = Math.PI * (Ro * Ro - Ri * Ri), s = Math.sqrt(area / N), all = [];
    for (var tries = 0; tries < 30; tries++) {
      all = []; var nr = Math.max(2, Math.round((Ro - Ri) / s));
      for (k = 0; k < nr; k++) { var rk = Ri + (k + .5) * (Ro - Ri) / nr, m = Math.round(6.28318 * rk / s); for (i = 0; i < m; i++) all.push([i / m, rk]); }
      if (all.length >= N) break; s *= .985;
    }
    all.sort(function (p, q) { return p[0] - q[0]; });
    for (i = 0; i < N; i++) { var e = all[Math.floor(i * all.length / N)], an = e[0] * 6.28318 - 1.5708; put(3, i, cxm + Math.cos(an) * e[1], cym + Math.sin(an) * e[1], cat[i]); }
    R[3] = s * .37; mid.style.transform = 'translate(' + cxm + 'px,' + cym + 'px) translate(-50%,-50%)';

    /* 4: net worth, climbing */
    var cw = Math.min(W * .9, 1100), ch = rh * .94, f = function (u) { return .1 + .8 * Math.pow(u, 1.55) + .035 * Math.sin(u * 17) * (1 - u * .4) + .02 * Math.sin(u * 41); };
    var line = Math.round(N * .3); pts = fill(cw, ch, function (g, w, h) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, h); for (var u = 0; u <= 1.001; u += .005) g.lineTo(u * w, h - f(u) * h + 8); g.lineTo(w, h); g.fill(); }, N - line);
    for (i = 0; i < N; i++) {
      var g = Math.floor(seed[i] * 1e6) % N;
      if (i < line) { var u = i / line; put(4, i, cxm - cw / 2 + u * cw, cym + ch / 2 - f(u) * ch, 7); }
      else { var z = pts[(i - line) % pts.length]; put(4, i, cxm - cw / 2 + z[0], cym - ch / 2 + z[1], 6); }
    }
    R[4] = Math.min(pts.step * .3, 2.6);

    /* 5: 500 futures; dots travel along sampled paths */
    path = []; var steps = 48, ret = .42;
    for (k = 0; k < 500; k++) {
      var v = .16, p = [], dead = 0;
      for (i = 0; i <= steps; i++) { p.push(v); v = i / steps < ret ? v + .0135 + v * (.012 + gauss() * .045) : v + v * (.02 + gauss() * .075) - .0165; if (v <= 0) { v = 0; dead = 1; } if (v > 1) v = 1 - rnd() * .02; }
      p.dead = dead; path.push(p);
    }
    trails(cw, ch, phone);
    path.w = cw; path.x = cxm - cw / 2; path.y = cym + ch / 2; path.h = ch; path.n = steps;
    for (i = 0; i < N; i++) { C[5][i] = path[i % 500].dead ? 3 : 0; fan(i, 0); }
    R[5] = phone ? 1.35 : 1.8;

    /* 6: the app icon */
    var q0 = Math.min(rh * .8, W * .62, 430);
    pts = fill(q0, q0, function (g, w) {
      var t = w / 100; g.scale(t, t); g.fillStyle = '#fff'; [[17, 60, 23], [34, 47, 36], [51, 34, 49], [68, 20, 63]].forEach(function (b) { g.beginPath(); g.roundRect ? g.roundRect(b[0], b[1], 13, b[2], 3) : g.rect(b[0], b[1], 13, b[2]); g.fill(); });
      g.globalCompositeOperation = 'destination-out'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(19, 63); g.lineTo(71, 21); g.stroke();
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = g.fillStyle = '#f00'; g.lineWidth = 9; g.beginPath(); g.moveTo(19, 63); g.lineTo(70, 22); g.stroke();
      g.beginPath(); g.moveTo(84, 10); g.lineTo(58, 16); g.lineTo(76, 37); g.closePath(); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.roundRect ? g.roundRect(2, 2, 96, 96, 22) : g.rect(2, 2, 96, 96); g.stroke();
    }, N);
    for (i = 0; i < N; i++) { var o = pts[i % pts.length]; put(6, i, cxm - q0 / 2 + o[0], cym - q0 / 2 + o[1], o[2] ? 0 : 7); }
    R[6] = pts.step * .38;
    if (RM) { P = 3; paint(0); }
  }
  /* the 500 futures themselves, drawn once and faded in behind the dots */
  function trails(w, h, phone) {
    var o = document.createElement('canvas'); o.width = Math.ceil(w * D); o.height = Math.ceil(h * D); var g = o.getContext('2d'); g.scale(D, D); g.lineWidth = phone ? .5 : .7;
    [0, 1].forEach(function (dead) { g.strokeStyle = dead ? 'rgba(255,180,84,.16)' : 'rgba(46,221,176,.085)'; path.forEach(function (p) { if (p.dead !== dead) return; g.beginPath(); for (var j = 0; j < p.length; j++) g.lineTo(j / (p.length - 1) * w, h - p[j] * h * .97); g.stroke(); }); });
    path.img = o;
  }
  function fan(i, t) {
    var p = path[i % 500], u = (seed[i] + t * .022) % 1, a = u * path.n, j = a | 0, y = p[j] + ((p[j + 1] === undefined ? p[j] : p[j + 1]) - p[j]) * (a - j);
    X[5][i] = path.x + u * path.w; Y[5][i] = path.y - y * path.h * .97;
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function goal() {
    /* 0 to 1 while the section rises into view, then 1 to 6 across the pinned scroll */
    var r = sec.getBoundingClientRect(), vh = stage.offsetHeight, room = r.height - vh;
    if (r.top > 0) return Math.max(0, Math.min(1, 1.15 - r.top / vh * 1.15));
    var x = Math.min(1, -r.top / room) * 5.15, k = Math.min(5, Math.floor(x)), f = x - k;
    return Math.min(6, 1 + k + ease(Math.max(0, Math.min(1, (f - .3) / .7))) * (k < 5 ? 1 : 0));
  }
  function paint(now) {
    var k = Math.min(S - 1, Math.floor(P)), t = P - k, i, sec5 = now / 1000; if (k === 4 || k === 5) for (i = 0; i < N; i++) fan(i, sec5);
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    var fa = 1 - Math.abs(P - 5) * 2.2; if (fa > 0 && path.img) { cx.globalAlpha = fa; cx.drawImage(path.img, path.x, path.y - path.h, path.w, path.h); cx.globalAlpha = 1; }
    var x0 = X[k], x1 = X[k + 1], y0 = Y[k], y1 = Y[k + 1], c0 = C[k], c1 = C[k + 1], amp = Math.min(W, 1100) * .13 * (k ? 1 : .35), rad = R[k] + (R[k + 1] - R[k]) * t, buckets = [[], [], [], [], [], [], [], []], TAU = 6.2832;
    for (i = 0; i < N; i++) {
      var d = dly[i] * .42, e = Math.max(0, Math.min(1, (t - d) / .58)); e = e * e * (3 - 2 * e);
      var x = x0[i] + (x1[i] - x0[i]) * e, y = y0[i] + (y1[i] - y0[i]) * e, sw = Math.sin(e * Math.PI);
      if (sw > .001) { var a = seed[i] * TAU, w = amp * sw * (.35 + seed[i]); x += Math.cos(a + e * 3.4) * w; y += Math.sin(a + e * 3.4) * w * .6; }
      if (!RM) { x += Math.sin(sec5 * .9 + seed[i] * 40) * .7; y += Math.cos(sec5 * .8 + seed[i] * 57) * .7; }
      if (ptr.a > .01) { var dx = x - ptr.x, dy = y - ptr.y, q = dx * dx + dy * dy; if (q < 12100) { var l = Math.sqrt(q) || 1, m = (1 - l / 110); m = m * m * 46 * ptr.a; x += dx / l * m; y += dy / l * m; } }
      buckets[e > .5 ? c1[i] : c0[i]].push(x, y, rad * (1 + sw * .35));
    }
    for (var c = 0; c < 8; c++) {
      var b = buckets[c]; if (!b.length) continue; cx.fillStyle = COL[c]; cx.beginPath();
      for (i = 0; i < b.length; i += 3) { cx.moveTo(b[i] + b[i + 2], b[i + 1]); cx.arc(b[i], b[i + 1], b[i + 2], 0, TAU); } cx.fill();
    }
    var near = function (s) { return Math.max(0, Math.min(1, 1 - (Math.abs(P - s) - .06) * 5)); };
    var l2 = near(2), l3 = near(3); sec.style.setProperty('--fl', l2.toFixed(3)); sec.style.setProperty('--fm', l3.toFixed(3));
    var cap = Math.max(0, Math.min(5, Math.round(P) - 1)); if (cap !== lastCap) { lastCap = cap; caps.forEach(function (n, j) { n.classList.toggle('on', j === cap); n.classList.toggle('up', j < cap); }); }
  }
  function frame(now) {
    if (!running) return; var g = goal(), dt = Math.min(50, now - last || 16); last = now;
    if (P === null) P = g; P += (g - P) * (1 - Math.pow(.0009, dt / 1000)); if (Math.abs(g - P) < .0004) P = g;
    ptr.a += ((ptr.on ? 1 : 0) - ptr.a) * .12; paint(now); requestAnimationFrame(frame);
  }
  sec.classList.add('live'); if (RM) sec.classList.add('still');
  build();
  var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { var b = stage.getBoundingClientRect(); if (Math.round(b.width) !== W || Math.abs(b.height - H) > 1) build(); }, 120); }).observe(stage);
  if (RM) return;
  if (matchMedia('(hover:hover)').matches) { stage.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; ptr.on = 1; }); stage.addEventListener('pointerleave', function () { ptr.on = 0; }); }
  new IntersectionObserver(function (e) { var on = e[e.length - 1].isIntersecting; if (on && !running) { running = 1; last = 0; requestAnimationFrame(frame); } else if (!on) { running = 0; P = null; } }).observe(sec);
})();
