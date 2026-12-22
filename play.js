/* Six small live demos: fin, receipt, subs, goal, worth, devices. Sample data; nothing is saved or sent.
   Put <section class="pl" data-play="fin"><div class="pl-l"><h2>…</h2><p>…</p></div></section> on a page. */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const m = (n, d = 0) => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const roll = (el, to, d = 0) => {
  const a = el._v ?? to, t0 = performance.now(); cancelAnimationFrame(el._r);
  const put = v => { el._v = v; el.textContent = m(v, d); };
  if (calm || a === to) return put(to);
  const f = t => { const p = Math.min(1, Math.max(0, (t - t0) / 500)); put(a + (to - a) * (1 - (1 - p) ** 3)); if (p < 1) el._r = requestAnimationFrame(f); else put(to); };
  el._r = requestAnimationFrame(f);
};
const fill = i => i.style.setProperty('--f', (i.value - i.min) / (i.max - i.min) * 100 + '%');
const chips = (list, on) => `<div class="pl-row">${list.map((t, i) => `<button type="button" class="pl-c" data-i="${i}"${on ? ` aria-pressed="${on(i)}"` : ''}>${t}</button>`).join('')}</div>`;
/* on a phone the result sits below the buttons: bring it into view after a tap */
const peek = r => { const b = r.getBoundingClientRect(); if (innerWidth <= 760 && b.bottom > innerHeight - 90) scrollBy({ top: Math.min(b.bottom - innerHeight + 100, b.top - 70), behavior: calm ? 'auto' : 'smooth' }); };
let uid = 0;

const D = {
  fin(l, r) {
    const Q = ['Can I afford $200 shoes?', 'Where does my pay go?', 'What if I save $100 more?', 'What can I spend this weekend?'];
    const own = document.getElementById('yn-pay');
    l.insertAdjacentHTML('beforeend', chips(Q) + `<p class="pl-fine">A scripted demo ${own ? 'using the numbers you set above' : 'on sample numbers'}. In the app, Fin answers from your own records, on your device.</p>`);
    r.innerHTML = '<div class="pl-chat" role="log" aria-label="Chat with Fin"><p class="pl-b a">Hi, I’m Fin. Tap a question.</p></div>';
    const chat = r.firstChild, v = (id, d) => own ? +document.getElementById(id).value : d;
    let run = 0;
    const answer = i => {
      const pay = v('yn-pay', 4800), bills = v('yn-bills', 2550), save = v('yn-save', 450), left = pay - bills - save, day = Math.floor(left / 30);
      if (i === 1) return `Of ${m(pay)} a month:<span class="pl-mini">` + [['Bills', bills, '#6A9DEB'], ['Savings', save, '#EDB23F'], [left < 0 ? 'Short' : 'Yours', Math.abs(left), left < 0 ? '#D9402F' : '#17B98C']].map(([n, a, c]) => `<span><span>${n}</span><span>${m(a)}</span></span><i style="--w:${Math.min(100, a / Math.max(pay, 1) * 100)}%;--c:${c}"></i>`).join('') + '</span>';
      if (left < 0) return `Right now you’re ${m(-left)} short each month, so I’d look at your bills first.`;
      if (i === 0) return left >= 200 ? `Yes. You have ${m(left)} for the month after bills and savings. The shoes leave ${m(left - 200)}, about ${m(Math.floor((left - 200) / 30))} a day.` : `Not this month. You have ${m(left)} after bills and savings.`;
      if (i === 2) return left >= 100 ? `Your day goes from ${m(day)} to ${m(Math.floor((left - 100) / 30))}. In a year you’d have $1,200 more put away.` : `That would put you over. You have ${m(left)} left after bills and savings.`;
      return `About ${m(day * 2)} for the two days, and you’d still be on track.`;
    };
    const ask = async b => {
      const me = ++run;
      chat.querySelector('.wait')?.remove();
      while (chat.children.length > 2) chat.firstChild.remove();
      const q = document.createElement('p'); q.className = 'pl-b q'; q.textContent = b.textContent;
      const a = document.createElement('div'); a.className = 'pl-b a wait'; a.innerHTML = '<span class="pl-dots" aria-label="Fin is typing"><i></i><i></i><i></i></span>';
      chat.append(q); await wait(300); if (me !== run) return; chat.append(a); await wait(850); if (me !== run) return; a.classList.remove('wait'); a.innerHTML = answer(+b.dataset.i);
    };
    l.onclick = e => { const b = e.target.closest('.pl-c'); if (b) { ask(b); peek(r); } };
    r._seen = () => { if (chat.children.length === 1) ask(l.querySelector('.pl-c')); };
  },
  receipt(l, r) {
    const now = new Date(), date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const R = [['Groceries', 'Corner Market', [['Milk', 3.89], ['Eggs', 4.49], ['Apples', 5.2], ['Chicken', 11.75]]], ['Coffee', 'Blue Door Coffee', [['Latte', 5.25], ['Muffin', 3.75]]], ['Hardware', 'Main St Hardware', [['Paint', 32.99], ['Brush', 8.49], ['Tape', 6.25]]]];
    l.insertAdjacentHTML('beforeend', chips(R.map(x => x[0]), i => i === 0) + '<p style="margin-top:16px"><button type="button" class="pl-go">Scan it</button></p><p class="pl-fine">Made-up stores. In the app the receipt is read on your device, and you check it before saving.</p>');
    let k = 0, run = 0;
    const draw = () => {
      const [, s, it] = R[k], tot = it.reduce((a, x) => a + x[1], 0); run++;
      r.innerHTML = `<div class="pl-rc"><div class="pl-paper" aria-hidden="true"><b>${s}</b><em>${date}</em>${it.map(([n, p]) => `<span><span>${n}</span><span>${p.toFixed(2)}</span></span>`).join('')}<em style="margin-top:8px;font-weight:700">TOTAL ${m(tot, 2)}</em></div><div>${[['Store', s], ['Date', date], ['Total', m(tot, 2)]].map(([n, v]) => `<div class="pl-f"><span>${n}</span><b data-v="${v}"></b></div>`).join('')}</div></div><p class="pl-ok" role="status"></p>`;
    };
    const scan = async () => {
      draw(); const me = run; r.classList.remove('scan'); void r.offsetWidth; r.classList.add('scan');
      const f = r.querySelectorAll('.pl-f b'), hit = [r.querySelector('.pl-paper b'), ...r.querySelectorAll('.pl-paper em')];
      for (let i = 0; i < 3; i++) { await wait(i ? 420 : 520); if (me !== run) return; hit[i].classList.add('hit'); f[i].textContent = f[i].dataset.v; f[i].className = 'in'; }
      await wait(350); if (me === run) r.querySelector('.pl-ok').textContent = 'Filled in. Pick a category and save.';
    };
    l.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i) { k = +b.dataset.i; l.querySelectorAll('.pl-c').forEach((c, i) => c.setAttribute('aria-pressed', i === k)); }
      scan(); peek(r);
    };
    draw(); r._seen = scan;
  },
  subs(l, r) {
    const S = [['Video streaming', 16], ['Music', 11], ['Cloud storage', 3], ['Gym', 40], ['News', 10], ['Games', 15], ['Meal kit', 60], ['Software', 20]], on = new Set([0, 1, 3]), off = new Set();
    l.insertAdjacentHTML('beforeend', chips(S.map(([n, p]) => `${n} ${m(p)}`), i => on.has(i)) + '<p class="pl-fine">Typical monthly amounts, not any company’s price. In the app you’d use your own.</p>');
    r.innerHTML = '<p class="pl-lab">Subscriptions</p><b class="pl-n"></b><p class="pl-t"></p><div class="pl-list"></div>';
    const n = r.querySelector('.pl-n'), t = r.querySelector('.pl-t'), q = r.querySelector('.pl-list');
    const draw = () => {
      let y = 0, z = 0; on.forEach(i => off.has(i) ? z += S[i][1] * 12 : y += S[i][1] * 12);
      roll(n, y);
      t.textContent = !on.size ? 'Tap the ones you pay for.' : z ? `a year. Dropping ${off.size === 1 ? 'that one' : 'those'} gives you back ${m(z)}.` : `a year, or ${m(y / 12)} every month. Tap one below to drop it.`;
      q.innerHTML = [...on].sort((a, b) => S[b][1] - S[a][1]).slice(0, 5).map(i => `<button type="button" data-d="${i}" aria-pressed="${off.has(i)}"><span>${S[i][0]}</span><span>${off.has(i) ? 'Keep it' : m(S[i][1] * 12) + ' a year'}</span></button>`).join('');
    };
    l.onclick = e => { const b = e.target.closest('.pl-c'); if (!b) return; const i = +b.dataset.i; off.delete(i); on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); draw(); };
    q.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.d; off.has(i) ? off.delete(i) : off.add(i); draw(); q.querySelector(`[data-d="${i}"]`)?.focus({ preventScroll: true }); };
    draw();
  },
  goal(l, r) {
    const G = [['A trip', 3000], ['Emergency fund', 6000], ['A car', 12000], ['Down payment', 40000]], id = 'pl-g' + ++uid;
    l.insertAdjacentHTML('beforeend', chips(G.map(([n, a]) => `${n} ${m(a)}`), i => i === 0) + `<label for="${id}">Save each month <output for="${id}"></output></label><input type="range" id="${id}" min="50" max="1500" step="25" value="250">`);
    r.innerHTML = '<p class="pl-lab">You’d be there</p><b class="pl-n"></b><p class="pl-t"></p><div class="pl-months" aria-hidden="true"></div>';
    const inp = l.querySelector('input'); let k = 0;
    const draw = () => {
      const a = G[k][1], p = +inp.value, n = Math.ceil(a / p), d = new Date(), bars = Math.min(n, 30);
      d.setDate(1); d.setMonth(d.getMonth() + n); fill(inp);
      l.querySelector('output').textContent = m(p); inp.setAttribute('aria-valuetext', m(p));
      r.querySelector('.pl-n').textContent = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const y = Math.floor(n / 12), mo = n % 12, s = (q, w) => q ? `${q} ${w}${q > 1 ? 's' : ''}` : '';
      r.querySelector('.pl-t').textContent = `${m(a)} in ${[s(y, 'year'), s(mo, 'month')].filter(Boolean).join(' and ')}.`;
      const box = r.querySelector('.pl-months');
      while (box.children.length > bars) box.firstChild.remove(); while (box.children.length < bars) box.prepend(document.createElement('i'));
      [...box.children].forEach((e, i) => e.style.setProperty('--h', Math.max(4, (i + 1) / bars * 100) + '%'));
    };
    inp.oninput = draw;
    l.addEventListener('click', e => { const b = e.target.closest('.pl-c'); if (!b) return; k = +b.dataset.i; l.querySelectorAll('.pl-c').forEach((c, i) => c.setAttribute('aria-pressed', i === k)); draw(); });
    draw();
  },
  worth(l, r) {
    const W = [['Checking', 3200, '#5EDDB4'], ['Savings', 12000, '#17B98C'], ['401(k)', 48000, '#6A9DEB'], ['Stocks', 9500, '#8C7BE8'], ['Home', 340000, '#2FA4C7'], ['Mortgage', -262000, '#E5646C'], ['Car loan', -14500, '#EE9A33'], ['Credit card', -1800, '#D9569A']], on = new Set([0, 1]);
    l.insertAdjacentHTML('beforeend', chips(W.map(([n, a]) => `${n} ${m(a)}`), i => on.has(i)) + '<p class="pl-fine">Sample amounts. You type your own balances in the app, with no bank login.</p>');
    r.innerHTML = '<p class="pl-lab">Net worth</p><b class="pl-n"></b><div class="pl-split">' + ['You own', 'You owe'].map((t, s) => `<div><span><span>${t}</span><span class="pl-a"></span></span><div class="pl-seg">${W.map(([, a, c], i) => (a < 0) === !!s ? `<i data-i="${i}" style="--c:${c};--w:0%"></i>` : '').join('')}</div></div>`).join('') + '</div><p class="pl-t" style="margin-top:16px" role="status"></p>';
    const draw = () => {
      const sum = s => [...on].reduce((a, i) => a + ((W[i][1] < 0) === s ? Math.abs(W[i][1]) : 0), 0), o = sum(false), w = sum(true), top = Math.max(o, w, 1), n = r.querySelector('.pl-n');
      roll(n, o - w); n.classList.toggle('neg', o < w);
      r.querySelectorAll('.pl-a').forEach((e, i) => e.textContent = m(i ? w : o));
      r.querySelectorAll('.pl-seg i').forEach(e => { const i = +e.dataset.i; e.style.setProperty('--w', on.has(i) ? Math.abs(W[i][1]) / top * 97 + '%' : '0%'); });
      r.querySelector('.pl-t').textContent = !on.size ? 'Tap what you own and what you owe.' : o < w ? 'You owe more than you own right now. Seeing it is the first step.' : 'What you own, minus what you owe.';
    };
    l.onclick = e => { const b = e.target.closest('.pl-c'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); draw(); };
    draw();
  },
  devices(l, r) {
    const E = [['Coffee', 4.5], ['Groceries', 62.4], ['Gas', 38], ['Dinner', 58.75]]; let left = 1324, busy = false;
    l.insertAdjacentHTML('beforeend', chips(E.map(([n, a]) => `${n} ${m(a, 2)}`)) + '<p class="pl-fine">Sample data, sped up. Real syncing goes through your own iCloud and can take a little longer.</p>');
    r.innerHTML = '<div class="pl-cloud">Your private iCloud</div><div class="pl-dev">' + [['mac', 'Mac'], ['ph', 'iPhone'], ['wt', 'Watch']].map(([c, n]) => `<figure><div class="pl-s ${c}"><small>Left to spend</small><b></b></div><figcaption>${n}</figcaption></figure>`).join('') + '</div><p class="pl-t" style="margin-top:18px;text-align:center" role="status">Add something on the iPhone.</p>';
    const s = c => r.querySelector('.' + c), set = c => roll(s(c).querySelector('b'), left), flash = e => { e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 700); };
    ['mac', 'ph', 'wt'].forEach(set);
    l.onclick = async e => {
      const b = e.target.closest('.pl-c'); if (!b || busy) return; busy = true; peek(r);
      const [n, a] = E[+b.dataset.i]; if (left - a < 0) left = 1324; left = Math.round((left - a) * 100) / 100;
      const t = r.querySelector('.pl-t'); t.textContent = `${n} added on iPhone.`;
      set('ph'); flash(s('ph')); await wait(650); flash(s('pl-cloud')); await wait(550);
      set('mac'); flash(s('mac')); set('wt'); flash(s('wt')); t.textContent = `${n} added on iPhone. Mac and Watch match.`; busy = false;
    };
  }
};

const seen = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); e.target._seen(); } }), { threshold: .6 }) : null;
document.querySelectorAll('[data-play]').forEach(s => {
  const r = document.createElement('div'); r.className = 'pl-r'; s.append(r);
  D[s.dataset.play](s.querySelector('.pl-l'), r);
  if (r._seen && seen) seen.observe(r);
});
document.querySelectorAll('.pl-hub').forEach(h => {
  const p = [...h.querySelectorAll('[data-play]')], bar = document.createElement('div');
  bar.className = 'pl-tabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Choose a demo');
  bar.innerHTML = p.map((s, i) => { s.id = s.id || 'play-' + s.dataset.play; s.setAttribute('role', 'tabpanel'); s.setAttribute('aria-labelledby', 'plt' + i); return `<button type="button" role="tab" id="plt${i}" aria-controls="${s.id}">${s.dataset.name}</button>`; }).join('');
  const t = [...bar.children], show = (i, f) => { t.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; p[k].hidden = k !== i; }); if (f) t[i].focus(); };
  t.forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + t.length) % t.length, true); } }; });
  p[0].before(bar); show(0);
});
})();
