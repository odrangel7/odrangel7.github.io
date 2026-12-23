/* SpectraMinds site script. Text comes from window.SM_I18N, set inline on each page. */
(function () {
  var SM = window.SM_I18N;
  if (!SM) return;

  /* ---- Mass-spectrum figure --------------------------------------------- */
  // Theoretical exact masses. nC drives the size of the M+1 isotope peak.
  var SPEC = [
    { mz: 104.1070, rel: 0.30, nC: 5 },   // choline
    { mz: 132.1019, rel: 0.52, nC: 6 },   // leucine / isoleucine
    { mz: 184.0733, rel: 0.44, nC: 5 },   // phosphocholine fragment
    { mz: 205.0972, rel: 0.38, nC: 11 },  // tryptophan
    { mz: 496.3398, rel: 0.78, nC: 24 },  // LPC 16:0
    { mz: 760.5851, rel: 0.95, nC: 42 }   // PC 34:1
  ];
  var X0 = 90, X1 = 800, L = 30, W = 940, BASE = 262, H = 210;
  function xs(mz) { return L + (mz - X0) / (X1 - X0) * W; }
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

  var svg = document.getElementById('spectrum');
  if (svg) {
    var defs = el('defs', {});
    var lg = el('linearGradient', { id: 'smg', x1: 0, y1: 0, x2: 0, y2: 1 });
    lg.appendChild(el('stop', { offset: '0', 'stop-color': '#30B196' }));
    lg.appendChild(el('stop', { offset: '1', 'stop-color': '#009ADD' }));
    defs.appendChild(lg); svg.appendChild(defs);
    svg.appendChild(el('line', { 'class': 'axis', x1: L - 10, x2: L + W + 10, y1: BASE, y2: BASE }));
    for (var t = 100; t <= 700; t += 100) {
      var g = el('g', { 'class': 'tick' });
      g.appendChild(el('line', { 'class': 'axis', x1: xs(t), x2: xs(t), y1: BASE, y2: BASE + 6 }));
      var tx = el('text', { x: xs(t), y: BASE + 22, 'text-anchor': 'middle' });
      tx.textContent = t;
      g.appendChild(tx);
      svg.appendChild(g);
    }
    var mzt = el('text', { x: xs(800), y: BASE + 22, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.6)', 'font-family': 'Figtree, system-ui, sans-serif', 'font-size': 12 });
    mzt.textContent = 'm/z';
    svg.appendChild(mzt);

    // Simulated background peaks (seeded, so the figure is the same on every visit).
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var all = [], i;
    for (i = 0; i < 64; i++) {
      var mz = 95 + rnd() * 700, near = false;
      SPEC.forEach(function (s) { if (Math.abs(s.mz - mz) < 6) near = true; });
      if (!near) all.push({ mz: mz, rel: 0.05 + Math.pow(rnd(), 2.2) * 0.3, cls: 'pk' });
    }
    SPEC.forEach(function (s, k) {
      all.push({ mz: s.mz, rel: s.rel, cls: 'pk named', idx: k });
      all.push({ mz: s.mz + 1.00335, rel: Math.min(0.5, s.rel * s.nC * 0.0108), cls: 'pk iso' });
    });
    all.sort(function (a, b) { return a.mz - b.mz; });

    var peakEls = [];
    all.forEach(function (p, n) {
      var h = p.rel * H, w = p.idx !== undefined ? 3 : 2;
      var r = el('rect', { 'class': p.cls, x: xs(p.mz) - w / 2, y: BASE - h, width: w, height: h, rx: 1 });
      r.style.setProperty('--i', n);
      svg.appendChild(r);
      if (p.idx !== undefined) {
        peakEls[p.idx] = r;
        var hit = el('rect', { 'class': 'hit', x: xs(p.mz) - 9, y: BASE - h - 24, width: 18, height: h + 24 });
        hit.addEventListener('click', function () { pick(p.idx); });
        hit.addEventListener('pointerenter', function () { pick(p.idx); });
        svg.appendChild(hit);
        var lb = el('text', { 'class': 'lbl', x: xs(p.mz), y: BASE - h - 8 });
        lb.textContent = p.mz.toFixed(2);
        svg.appendChild(lb);
        r._lbl = lb;
      }
    });

    var chips = document.getElementById('chips'), chipEls = [];
    SM.spectrum.forEach(function (s, k) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = s.short;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { pick(k); });
      li.appendChild(b); chips.appendChild(li); chipEls.push(b);
    });
    var rn = document.getElementById('r-name'), rm = document.getElementById('r-meta'), rt = document.getElementById('r-text');
    function pick(k) {
      var s = SM.spectrum[k];
      rn.textContent = s.name; rm.textContent = s.meta; rt.textContent = s.text;
      chipEls.forEach(function (c, j) { c.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      peakEls.forEach(function (p, j) { p.classList.toggle('on', j === k); p._lbl.classList.toggle('on', j === k); });
    }
    pick(4);
  }

  /* ---- Mobile menu ------------------------------------------------------ */
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', o);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---- Contact form: opens the visitor's email app ---------------------- */
  var MAIL = 'info@spectraminds.io', st = document.getElementById('status');
  var copyBtn = document.getElementById('copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(MAIL).then(
          function () { st.textContent = SM.form.copied; },
          function () { st.textContent = SM.form.copyFail; }
        );
      } catch (e) { st.textContent = SM.form.copyFail; }
    });
  }
  var form = document.getElementById('cform');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, n = f.name.value.trim(), m = f.email.value.trim(), msg = f.msg.value.trim();
      if (!n || !m || !msg) { st.textContent = SM.form.fill; return; }
      var body = SM.form.lName + ': ' + n + '\n' + SM.form.lEmail + ': ' + m + '\n' +
        SM.form.lOrg + ': ' + f.org.value.trim() + '\n' + SM.form.lStage + ': ' + f.stage.value + '\n\n' + msg;
      var url = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(SM.form.subject.replace('{n}', n)) +
        '&body=' + encodeURIComponent(body);
      st.textContent = SM.form.opening;
      window.location.href = url;
    });
  }
})();
