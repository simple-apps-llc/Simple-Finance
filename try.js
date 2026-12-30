/* "Try it right here" on the home pages: three live demos on sample numbers. Nothing is saved or sent. */
{
const root = document.getElementById('try');
if (root) {
const lang = (document.documentElement.lang || 'en').slice(0, 2);
const T = ({
  en: { left: 'left this month', over: 'over this month', cover: 'Cover {a} from Travel', covered: 'Covered. Same total, still on budget.', overBy: '{c} is {a} over.', added: '{n}, {a} from {c}.', start: 'Tap a purchase to start.', none: 'Travel has nothing left to cover it.', of: '{a} of {b}', ym: '{y} yr {m} mo', y: '{y} yr', m: '{m} mo', agreed: 'As agreed', extra: 'With extra', year: 'Year {n}', age: 'Age {n}' },
  es: { left: 'te quedan este mes', over: 'de más este mes', cover: 'Cubrir {a} con Viajes', covered: 'Cubierto. El mismo total y sin pasarte.', overBy: '{c} se pasa por {a}.', added: '{n}, {a} de {c}.', start: 'Toca una compra para empezar.', none: 'En Viajes no queda nada para cubrirlo.', of: '{a} de {b}', ym: '{y} a {m} m', y: '{y} a', m: '{m} m', agreed: 'Lo acordado', extra: 'Con el extra', year: 'Año {n}', age: '{n} años' },
  de: { left: 'übrig diesen Monat', over: 'drüber diesen Monat', cover: '{a} aus Reisen decken', covered: 'Gedeckt. Gleiche Summe, weiter im Budget.', overBy: '{c} liegt {a} drüber.', added: '{n}, {a} aus {c}.', start: 'Tippe auf einen Kauf, um zu starten.', none: 'In Reisen ist nichts mehr übrig, um es zu decken.', of: '{a} von {b}', ym: '{y} J. {m} M.', y: '{y} J.', m: '{m} M.', agreed: 'Wie vereinbart', extra: 'Mit Extra', year: 'Jahr {n}', age: '{n} Jahre' },
  fr: { left: 'restants ce mois-ci', over: 'de trop ce mois-ci', cover: 'Couvrir {a} avec Voyages', covered: 'Couvert. Même total, budget respecté.', overBy: '{c} dépasse de {a}.', added: '{n}, {a} dans {c}.', start: 'Touchez un achat pour commencer.', none: 'Il ne reste rien dans Voyages pour couvrir.', of: '{a} sur {b}', ym: '{y} ans {m} mois', y: '{y} ans', m: '{m} mois', agreed: 'Comme prévu', extra: 'Avec le supplément', year: 'Année {n}', age: '{n} ans' }
})[lang] || null;
const L = T || {};
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const loc = { en: 'en-US', es: 'es-US', de: 'de-DE', fr: 'fr-FR' }[lang] || 'en-US';
const cur = d => new Intl.NumberFormat(loc, { style: 'currency', currency: lang === 'de' || lang === 'fr' ? 'EUR' : 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: d, maximumFractionDigits: d });
const c2 = cur(2), c0 = cur(0), pct = new Intl.NumberFormat(loc, { style: 'percent' });
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();

/* tabs */
const tabs = $$('[role=tab]');
const show = (i, focus) => {
  tabs.forEach((t, k) => {
    t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = k !== i;
  });
  if (focus) tabs[i].focus();
  if (i === 1) loan(); if (i === 2) retire();
};
tabs.forEach((t, i) => {
  t.onclick = () => show(i);
  t.onkeydown = e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true); }
  };
});

/* 1. spend */
const start = () => ({ g: [412, 600], d: [268, 300], t: [143, 250], v: [120, 400] });
let cats = start(), shown = null, raf = 0;
const names = {}; $$('.ty-cat').forEach(r => { names[r.dataset.c] = r.querySelector('b').textContent; });
const sum = i => Object.values(cats).reduce((a, c) => a + c[i], 0);
const leftEl = $('.ty-left'), leftL = $('.ty-left-l'), arc = $('.ty-arc'), say = $('.ty-say'), cov = $('.ty-cover');
const LEN = 2 * Math.PI * 88;
arc.style.strokeDasharray = LEN;
const tick = to => {
  cancelAnimationFrame(raf);
  const from = shown ?? to, t0 = performance.now();
  const paint = v => { leftEl.textContent = c2.format(Math.abs(v)); shown = v; };
  if (calm || from === to) return paint(to);
  const f = now => { const p = Math.max(0, Math.min(1, (now - t0) / 500)); paint(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) raf = requestAnimationFrame(f); else paint(to); };
  raf = requestAnimationFrame(f);
};
const cents = n => Math.round(n * 100) / 100;
const overs = () => Object.keys(cats).filter(k => k !== 'v' && cats[k][0] - cats[k][1] > 0.004);
const spend = msg => {
  const left = cents(sum(1) - sum(0));
  tick(left);
  leftL.textContent = left < 0 ? L.over : L.left;
  arc.style.strokeDashoffset = LEN * (1 - Math.max(0, left) / sum(1));
  $$('.ty-cat').forEach(r => {
    const [s, b] = cats[r.dataset.c];
    r.classList.toggle('over', s - b > 0.004);
    r.querySelector('i i').style.width = Math.min(100, s / b * 100) + '%';
    r.querySelector('span').textContent = fill(L.of, { a: c2.format(s), b: c2.format(b) });
  });
  const o = overs()[0];
  cov.hidden = true;
  if (o) {
    const by = cents(cats[o][0] - cats[o][1]);
    const room = cents(cats.v[1] - cats.v[0]);
    say.textContent = fill(L.overBy, { c: names[o], a: c2.format(by) }) + (room < by ? ' ' + L.none : '');
    if (room >= by) { cov.hidden = false; cov.textContent = fill(L.cover, { a: c2.format(by) }); cov.dataset.c = o; }
  } else say.textContent = msg || L.start;
};
$$('.ty-buy').forEach(b => {
  b.onclick = () => {
    const amt = +b.dataset.a, c = b.dataset.c;
    const land = () => {
      cats[c][0] = cents(cats[c][0] + amt);
      spend(fill(L.added, { n: b.querySelector('b').textContent, a: c2.format(amt), c: names[c] }));
    };
    if (calm || !b.animate) return land();
    const st = $('.ty-spend'), S = st.getBoundingClientRect(), A = b.querySelector('svg').getBoundingClientRect(), R = $('.ty-ring').getBoundingClientRect();
    const dot = document.createElement('i'); dot.className = 'ty-fly'; dot.setAttribute('aria-hidden', 'true');
    dot.style.left = A.left - S.left + A.width / 2 - 13 + 'px'; dot.style.top = A.top - S.top + A.height / 2 - 13 + 'px';
    st.append(dot);
    const dx = R.left + R.width / 2 - A.left - A.width / 2, dy = R.top + R.height / 2 - A.top - A.height / 2;
    dot.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 50}px) scale(1.15)`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.4,0,.3,1)' });
    setTimeout(() => { dot.remove(); land(); }, 430);
  };
});
cov.onclick = () => {
  const c = cov.dataset.c, by = cents(cats[c][0] - cats[c][1]);
  cats[c][1] = cents(cats[c][1] + by); cats.v[1] = cents(cats.v[1] - by);
  spend(L.covered);
};
$('.ty-reset').onclick = () => { cats = start(); spend(); };

/* charts */
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };

/* 2. loan: $320,000, 6.5%, 30 years */
const P = 320000, R = 0.065 / 12, N = 360, PAY = P * R / (1 - (1 + R) ** -N);
const run = extra => {
  let b = P, i = 0, n = 0; const pts = [P];
  while (b > 0.005 && n < N) { const it = b * R; i += it; b = Math.max(0, b + it - PAY - extra); n++; if (n % 6 === 0 || b === 0) pts.push([n, b]); }
  pts[0] = [0, P]; return { n, i, pts };
};
const base = run(0), ex = $('#ty-extra'), lsvg = $('.ty-loan-c');
const loan = () => {
  const e = +ex.value, r = run(e), d = N - r.n, y = Math.floor(d / 12), m = d % 12;
  $('#ty-extra-o').textContent = c0.format(e);
  ex.setAttribute('aria-valuetext', c0.format(e));
  $('.ty-soon').textContent = !d ? '0' : fill(y && m ? L.ym : y ? L.y : L.m, { y, m });
  $('.ty-int').textContent = c0.format(Math.max(0, base.i - r.i));
  const W = lsvg.clientWidth, H = lsvg.clientHeight; if (!W) return;
  const X = n => 6 + n / N * (W - 12), Y = b => 14 + (1 - b / P) * (H - 44);
  const line = p => p.map(([n, b], k) => (k ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(b).toFixed(1)).join('');
  lsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  lsvg.replaceChildren(
    el('path', { d: line(base.pts) + `L${X(0)} ${Y(0)}Z`, class: 'a0' }),
    el('path', { d: line(r.pts) + `L${X(0)} ${Y(0)}Z`, class: 'a1' }),
    el('path', { d: line(base.pts), class: 'l0' }), el('path', { d: line(r.pts), class: 'l1' }),
    el('line', { x1: 6, x2: W - 6, y1: Y(0), y2: Y(0), class: 'ax' }),
    ...[0, 10, 20, 30].map(q => el('text', { x: X(q * 12), y: H - 8, 'text-anchor': q === 0 ? 'start' : q === 30 ? 'end' : 'middle', class: 'tx' }, fill(L.year, { n: q }))),
    el('text', { x: X(222), y: Y(base.pts[37][1]) - 12, class: 'tx t0' }, L.agreed),
    ...(d ? [el('text', { x: X(0) + 14, y: Y(0) - 18, class: 'tx t1' }, L.extra), el('circle', { cx: X(r.n), cy: Y(0), r: 6, class: 'dot' })] : [])
  );
};
ex.oninput = loan;

/* 3. retire: 500 futures, the same random draws each time so the sliders compare like with like */
const A0 = 40, A1 = 92, F = 500, YRS = A1 - A0;
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed + 1) / 4294967298; };
const draws = Array.from({ length: F }, () => Array.from({ length: YRS }, () => 0.05 + 0.15 * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd())));
const ra = $('#ty-age'), sp = $('#ty-spend'), cv = $('.ty-fan');
const retire = () => {
  const age = +ra.value, s = +sp.value * 12;
  $('#ty-age-o').textContent = age; $('#ty-spend-o').textContent = c0.format(+sp.value);
  sp.setAttribute('aria-valuetext', c0.format(+sp.value));
  let ok = 0;
  const paths = draws.map(d => {
    let b = 180000; const p = [b];
    for (let y = 0; y < YRS; y++) { b = b <= 0 ? 0 : Math.max(0, (A0 + y < age ? b + 18000 : b - s) * Math.max(0.35, 1 + d[y])); p.push(b); }
    const good = b > 0; ok += good; return { p, good };
  });
  $('.ty-odds').textContent = pct.format(ok / F);
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!W) return;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const top = 3500000, X = y => 4 + y / YRS * (W - 8), Y = b => H - 30 - Math.min(1.06, b / top) * (H - 44);
  const good = css('--ty-good'), bad = css('--ty-bad'), mute = css('--mute') || '#788994';
  g.lineWidth = 1;
  for (const want of [true, false]) {
    g.strokeStyle = want ? good : bad; g.globalAlpha = want ? .11 : .24;
    paths.forEach(q => { if (q.good !== want) return; g.beginPath(); q.p.forEach((b, y) => y ? g.lineTo(X(y), Y(b)) : g.moveTo(X(y), Y(b))); g.stroke(); });
  }
  g.globalAlpha = 1; g.strokeStyle = mute; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(age - A0), 8); g.lineTo(X(age - A0), Y(0)); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.moveTo(4, Y(0)); g.lineTo(W - 4, Y(0)); g.stroke();
  g.fillStyle = mute; g.font = '600 13px ' + getComputedStyle(root).fontFamily;
  [[0, 'left', A0], [age - A0, 'center', age], [YRS, 'right', A1]].forEach(([y, al, n]) => { g.textAlign = al; g.fillText(fill(L.age, { n }), X(y), H - 10); });
  cv.setAttribute('aria-label', cv.dataset.l.replace('{p}', pct.format(ok / F)));
};
ra.oninput = sp.oninput = retire;

spend(); loan(); retire();
if (+root.dataset.start) show(+root.dataset.start);
const again = new ResizeObserver(() => { loan(); retire(); });
again.observe($('.ty-stage'));
new MutationObserver(retire).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
}
}
