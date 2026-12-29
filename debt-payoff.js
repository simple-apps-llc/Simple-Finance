/* Debt payoff calculator (debt-payoff-calculator). Everything runs here in the
   browser: nothing typed is saved or sent. Amounts are whole cents.
   Order each month: add interest (rate / 12, rounded to the cent), pay every
   minimum, then put what is left of the monthly total on the first debt in line.
   The monthly total stays the same, so a cleared debt's payment rolls on. */
(function () {
  var CAP = 600; // 50 years
  function interest(b, apr) { return Math.round(b * Math.round(apr * 1000) / 1200000); }

  // debts: [{bal, apr, min}] in cents and percent. order: 'rate' | 'size'
  function plan(debts, extra, order) {
    var b = debts.map(function (d) { return d.bal; }), n = 0, tot = 0, paid = 0;
    var pool = debts.reduce(function (s, d) { return s + d.min; }, extra);
    var line = debts.map(function (_, i) { return i; }).sort(function (x, y) {
      var a = debts[x], c = debts[y];
      return order === 'size' ? a.bal - c.bal || c.apr - a.apr || x - y : c.apr - a.apr || a.bal - c.bal || x - y;
    });
    var left = sum(b), rows = [{ left: left }], done = [];
    while (left > 0 && n < CAP && left < 1e14) {
      n++;
      var int = 0, room = pool;
      debts.forEach(function (d, i) { if (b[i]) { var x = interest(b[i], d.apr); int += x; b[i] += x; } });
      debts.forEach(function (d, i) { var p = Math.min(d.min, b[i]); b[i] -= p; room -= p; });
      line.forEach(function (i) { var p = Math.min(room, b[i]); b[i] -= p; room -= p; });
      line.forEach(function (i) { if (!b[i] && !done.some(function (x) { return x.i === i; })) done.push({ i: i, n: n }); });
      tot += int; paid += pool - room; left = sum(b);
      rows.push({ paid: pool - room, int: int, left: left });
    }
    return { ok: left === 0, n: n, interest: tot, paid: paid, rows: rows, done: done };
  }

  // Only the minimums, each debt on its own, nothing rolled over.
  function minimums(debts) {
    var each = debts.map(function (d) { return plan([d], 0, 'rate'); });
    var n = Math.max.apply(0, each.map(function (e) { return e.n; })), rows = [];
    for (var m = 0; m <= n; m++) rows.push({ left: sum(each.map(function (e) { return e.rows[Math.min(m, e.rows.length - 1)].left; })) });
    return { ok: each.every(function (e) { return e.ok; }), n: n, interest: sum(each.map(function (e) { return e.interest; })), rows: rows };
  }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

  // "$1,234.50", "1 234,5" and "22.9%" all read as numbers. Blank or odd text is null.
  function num(s) {
    s = String(s).replace(/[$€£%\s\u00a0]/g, '');
    if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
    s = s.replace(/,/g, '');
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }

  if (typeof module !== 'undefined') { module.exports = { plan: plan, minimums: minimums, num: num }; return; }

  var root = document.getElementById('dp'); if (!root) return;
  var $ = function (s, r) { return (r || root).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || root).querySelectorAll(s)); };
  var list = $('.dp-list'), tpl = document.getElementById('dp-row'), order = 'rate', last = null, count = 0;
  var usd = function (c) { return '$' + Math.round(c / 100).toLocaleString('en-US'); };
  var usd2 = function (c) { return '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  function when(n, long) { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth() + n, 1); return d.toLocaleDateString('en-US', { month: long ? 'long' : 'short', year: 'numeric' }); }
  function span(n) { var y = Math.floor(n / 12), m = n % 12, a = []; if (y) a.push(y + (y === 1 ? ' year' : ' years')); if (m) a.push(m + (m === 1 ? ' month' : ' months')); return a.join(' ') || 'no time'; }
  function text(s, t) { $(s).textContent = t; }

  function add(v) {
    var f = tpl.content.cloneNode(true), r = f.querySelector('.dp-debt'), k = ++count;
    $$('label', f).forEach(function (l) { var i = l.querySelector('input'); i.id = 'dp-' + i.name + k; });
    if (v) ['name', 'bal', 'apr', 'min'].forEach(function (n, i) { $('[name=' + n + ']', r).value = v[i]; });
    list.appendChild(f); names(); return r;
  }
  function names() {
    var rs = $$('.dp-debt');
    rs.forEach(function (r, i) {
      r.setAttribute('aria-label', 'Debt ' + (i + 1)); $('[name=name]', r).placeholder = 'Debt ' + (i + 1);
      var x = $('.dp-x', r); x.hidden = rs.length < 2; x.setAttribute('aria-label', 'Remove debt ' + (i + 1));
    });
    $('.dp-add').hidden = rs.length > 11;
  }

  function read() {
    var debts = [], ask = [];
    $$('.dp-debt').forEach(function (r, i) {
      var g = function (n) { return $('[name=' + n + ']', r); }, v = {}, miss = [], name = g('name').value.trim() || 'Debt ' + (i + 1);
      ['bal', 'apr', 'min'].forEach(function (n) {
        var t = g(n).value.trim(), x = t ? num(t) : null, bad = !!t && (x === null || x > (n === 'apr' ? 1000 : 1e9));
        g(n).setAttribute('aria-invalid', bad); v[n] = bad ? null : x; if (v[n] === null) miss.push(n);
      });
      if (miss.length === 3 || v.bal === 0) return;
      if (miss.length) { ask.push(name + ' isn’t counted yet. It still needs ' + miss.map(function (m) { return { bal: 'a balance', apr: 'a rate (0 if there’s no interest)', min: 'a minimum payment' }[m]; }).join(' and ') + '.'); return; }
      debts.push({ name: name, bal: Math.round(v.bal * 100), apr: v.apr, min: Math.round(v.min * 100) });
    });
    var et = $('[name=extra]'), e = et.value.trim() ? num(et.value) : 0; et.setAttribute('aria-invalid', e === null);
    if (e === null) ask.push('The extra amount isn’t a number yet, so it isn’t counted.');
    return { debts: debts, extra: Math.round(Math.min(e || 0, 1e9) * 100), ask: ask };
  }

  function draw() {
    var q = read(), d = q.debts, out = $('.dp-out'), empty = $('.dp-empty');
    text('.dp-ask', q.ask.join(' ')); $('.dp-ask').hidden = !q.ask.length;
    if (!d.length) { out.hidden = true; empty.hidden = false; text('.dp-total', ''); text('.dp-empty', 'Fill in one debt and your plan shows up here.'); return; }
    var P = { rate: plan(d, q.extra, 'rate'), size: plan(d, q.extra, 'size') }, p = P[order], m = minimums(d);
    text('.dp-total', usd(sum(d.map(function (x) { return x.bal; }))) + ' owed, ' + usd2(q.extra + sum(d.map(function (x) { return x.min; }))) + ' a month');
    if (!p.ok) {
      out.hidden = true; empty.hidden = false;
      text('.dp-empty', 'At this monthly amount the debt isn’t paid off within 50 years, because the interest takes most or all of it. Try a bigger extra payment.'); return;
    }
    out.hidden = false; empty.hidden = true;
    text('.dp-when', when(p.n, true)); text('.dp-span', span(p.n) + ' from now');
    text('.dp-int', usd(p.interest));
    text('.dp-save', m.ok ? usd(Math.max(0, Math.round(m.interest / 100) - Math.round(p.interest / 100)) * 100) : '');
    text('.dp-save-s', !m.ok ? 'Minimums alone wouldn’t clear this within 50 years' : m.n > p.n ? 'and ' + span(m.n - p.n) + ' sooner' : m.interest > p.interest ? 'in about the same time' : 'add an extra payment to save');
    ['rate', 'size'].forEach(function (k) { text('[data-o=' + k + '] .s', P[k].ok ? usd(P[k].interest) + ' interest, done ' + when(P[k].n) : 'Not within 50 years'); });
    var gap = (Math.round(P.size.interest / 100) - Math.round(P.rate.interest / 100)) * 100, // as shown
       mo = P.size.n - P.rate.n, cmp = '';
    if (d.length < 2) cmp = 'With one debt, the order makes no difference.';
    else if (P.rate.ok && P.size.ok) cmp = Math.abs(gap) < 100 && !mo ? 'Both orders come out about the same here.' :
      (gap >= 0 ? 'Highest rate first' : 'Smallest balance first') + ' costs ' + (Math.abs(gap) < 100 ? 'about the same' : usd(Math.abs(gap)) + ' less') + ((gap >= 0 ? mo : -mo) > 0 ? ' and finishes ' + span(Math.abs(mo)) + ' sooner.' : '.');
    text('.dp-cmp', cmp);
    var ol = $('.dp-order'); ol.textContent = '';
    p.done.forEach(function (x) { var li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = d[x.i].name; s.textContent = 'Paid off ' + when(x.n); li.appendChild(b); li.appendChild(s); ol.appendChild(li); });
    last = p; chart(p, m); if ($('.dp-table').open) table();
  }

  /* Chart: what is left each month, this plan against minimums only. */
  var C = null;
  function chart(p, m) {
    var svg = $('.dp-svg'), W = Math.max(280, Math.round(svg.parentNode.clientWidth)), H = 220, L = 54, R = 10, T = 12, B = 26;
    var N = Math.max(p.n, Math.min(m.n, Math.ceil(p.n * 2.5))), pr = p.rows, mr = m.rows.slice(0, N + 1);
    var top = nice(Math.max.apply(0, pr.concat(mr).map(function (r) { return r.left; })) / 100);
    var X = function (i) { return L + (W - L - R) * i / N; }, Y = function (c) { return T + (H - T - B) * (1 - c / 100 / top); };
    var path = function (a) { return a.map(function (r, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(r.left).toFixed(1); }).join(''); };
    var s = '', k; for (k = 0; k <= 2; k++) { var y = Y(top * 50 * k); s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + short(top * k / 2) + '</text>'; }
    s += '<text x="' + L + '" y="' + (H - 6) + '">Now</text><text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + when(N) + '</text>';
    s += '<path class="a" d="' + path(pr) + 'L' + X(0) + ' ' + Y(0) + 'Z"/><path class="m" d="' + path(mr) + '"/><path class="p" d="' + path(pr) + '"/><circle class="e" cx="' + X(p.n) + '" cy="' + Y(0) + '" r="4.5"/>';
    s += '<g class="h" visibility="hidden"><line class="v" y1="' + T + '" y2="' + (H - B) + '"/><circle class="hp" r="4.5"/><circle class="hm" r="4.5"/></g>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H); svg.innerHTML = s;
    svg.setAttribute('aria-label', 'Total left to pay each month. Your plan reaches zero in ' + when(p.n, true) + (m.ok ? '; minimums only in ' + when(m.n, true) : '; minimums only does not reach zero within 50 years') + '.');
    text('.dp-k-p', 'Your plan, done ' + when(p.n)); text('.dp-k-m', 'Minimums only, ' + (m.ok ? 'done ' + when(m.n) : 'over 50 years'));
    C = { N: N, X: X, Y: Y, W: W, L: L, R: R, p: pr, m: m.rows, ok: m.ok }; tip(null);
  }
  function nice(v) { var e = Math.pow(10, Math.floor(Math.log10(v || 1))), f = v / e; return e * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].filter(function (x) { return x >= f - 1e-9; })[0]; }
  function short(v) { return v >= 1e6 ? '$' + +(v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? '$' + +(v / 1e3).toFixed(1) + 'k' : '$' + Math.round(v); }
  function tip(i) {
    var g = $('.dp-svg .h'), t = $('.dp-tip'); if (!g) return;
    if (i === null || !C) { g.setAttribute('visibility', 'hidden'); t.hidden = true; return; }
    i = Math.max(0, Math.min(C.N, i)); C.i = i;
    var a = i < C.p.length ? C.p[i].left : 0, b = C.m[Math.min(i, C.m.length - 1)].left, x = C.X(i);
    g.setAttribute('visibility', 'visible'); $('.v', g).setAttribute('x1', x); $('.v', g).setAttribute('x2', x);
    [['.hp', a], ['.hm', b]].forEach(function (z) { $(z[0], g).setAttribute('cx', x); $(z[0], g).setAttribute('cy', C.Y(z[1])); });
    t.hidden = false; t.textContent = ''; [['', when(i)], ['p', 'Your plan ' + usd(a)], ['m', 'Minimums ' + usd(b)]].forEach(function (z) { var s = document.createElement('span'); s.className = z[0]; s.textContent = z[1]; t.appendChild(s); });
    var w = t.offsetWidth; t.style.left = Math.max(0, Math.min(C.W - w, x > C.W / 2 ? x - w - 12 : x + 12)) + 'px';
  }
  var svg = $('.dp-svg');
  function at(e) { if (!C) return; var r = svg.getBoundingClientRect(); tip(Math.round(((e.clientX - r.left) * C.W / r.width - C.L) / (C.W - C.L - C.R) * C.N)); }
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  svg.addEventListener('pointerleave', function () { tip(null); }); svg.addEventListener('blur', function () { tip(null); });
  svg.addEventListener('focus', function () { if (svg.matches(':focus-visible')) tip(0); });
  svg.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && C) { e.preventDefault(); tip((C.i || 0) + k); } });

  function table() {
    var b = $('.dp-table tbody'), h = ''; if (!last) return;
    last.rows.forEach(function (r, i) { if (i) h += '<tr><td>' + when(i) + '</td><td>' + usd2(r.paid) + '</td><td>' + usd2(r.int) + '</td><td>' + usd2(r.left) + '</td></tr>'; });
    b.innerHTML = h;
  }
  $('.dp-table').addEventListener('toggle', function () { if (this.open) table(); });

  root.addEventListener('input', draw);
  root.addEventListener('submit', function (e) { e.preventDefault(); });
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.matches('.dp-add')) { $('[name=name]', add()).focus(); draw(); }
    else if (t.matches('.dp-x')) { t.closest('.dp-debt').remove(); names(); draw(); $('.dp-add').focus(); }
    else if (t.matches('.dp-clear')) { list.textContent = ''; $('[name=extra]').value = ''; var r = add(); $('.dp-ex').hidden = true; draw(); $('[name=bal]', r).focus(); }
    else if (t.dataset.o) { order = t.dataset.o; $$('[data-o]').forEach(function (x) { x.setAttribute('aria-pressed', x === t); }); draw(); }
  });
  var wide = 0; addEventListener('resize', function () { if (svg.parentNode.clientWidth !== wide) { wide = svg.parentNode.clientWidth; draw(); } });
  [['Credit card', '6,200', '22.9', '155'], ['Car loan', '9,800', '6.9', '290'], ['Student loan', '4,100', '5.5', '60']].forEach(add);
  $('[name=extra]').value = '200'; root.hidden = false; draw();
})();
