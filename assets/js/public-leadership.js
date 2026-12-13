/* KESEF SERM — Публічне лідерство: page module.
   Progressive enhancement only: all content and data tables are in the HTML;
   this script animates charts, adds tooltips, the interactive presence diagram
   and the request form handler. */
(function () {
  'use strict';

  /* ---- Bars: animate when visible ---- */
  const bars = document.querySelectorAll('.pl-bars');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    bars.forEach((b) => io.observe(b));
  } else {
    bars.forEach((b) => b.classList.add('is-visible'));
  }

  /* ---- Map tooltip ---- */
  const map = document.querySelector('.pl-map');
  if (map) {
    const tip = map.querySelector('.pl-map__tip');
    const levels = { home: 'Власна область · 34%', near: 'Сусідні області · ~12%', far: 'Інші регіони · ~5%' };
    map.querySelectorAll('.ua-map__region').forEach((p) => {
      p.addEventListener('mousemove', (ev) => {
        const r = map.getBoundingClientRect();
        const tier = p.classList.contains('ua-map__region--home') ? 'home' : p.classList.contains('ua-map__region--near') ? 'near' : 'far';
        tip.textContent = p.dataset.region + ' — ' + levels[tier];
        tip.style.left = (ev.clientX - r.left) + 'px';
        tip.style.top = (ev.clientY - r.top) + 'px';
        tip.classList.add('is-on');
      });
      p.addEventListener('mouseleave', () => tip.classList.remove('is-on'));
    });
  }

  /* ---- Line chart (mentions, 6 months) — data read from the HTML table ---- */
  const lineBox = document.querySelector('[data-line-chart]');
  if (lineBox) {
    const rows = [...document.querySelectorAll(lineBox.dataset.lineChart + ' tbody tr')];
    const data = rows.map((tr) => ({ m: tr.cells[0].textContent.trim(), v: +tr.cells[1].textContent.trim() }));
    const W = Math.max(280, Math.round(lineBox.clientWidth || 400)), H = 230, L = 34, R = 14, T = 24, B = 30;
    const max = Math.ceil(Math.max(...data.map((d) => d.v)) / 40) * 40;
    const x = (i) => L + (i * (W - L - R)) / (data.length - 1);
    const y = (v) => T + (1 - v / max) * (H - T - B);
    const ns = 'http://www.w3.org/2000/svg';
    const el = (n, a) => { const e = document.createElementNS(ns, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    const defs = el('defs', {});
    const grad = el('linearGradient', { id: 'plAreaGrad', x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.append(el('stop', { offset: '0%', 'stop-color': '#D4C863', 'stop-opacity': '0.28' }), el('stop', { offset: '100%', 'stop-color': '#D4C863', 'stop-opacity': '0' }));
    defs.append(grad); svg.append(defs);
    for (let g = 0; g <= 4; g++) {
      const v = (max / 4) * g;
      svg.append(el('line', { class: 'grid', x1: L, x2: W - R, y1: y(v), y2: y(v) }));
      const t = el('text', { class: 'axis', x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }); t.textContent = v; svg.append(t);
    }
    data.forEach((d, i) => { const t = el('text', { class: 'axis', x: x(i), y: H - 10, 'text-anchor': 'middle' }); t.textContent = d.m.slice(0, 3); svg.append(t); });
    const pts = data.map((d, i) => `${x(i)},${y(d.v)}`);
    svg.append(el('path', { class: 'area', d: `M${x(0)},${y(0)}L${pts.join('L')}L${x(data.length - 1)},${y(0)}Z` }));
    svg.append(el('path', { class: 'series', d: `M${pts.join('L')}` }));
    const cross = el('line', { class: 'cross', y1: T, y2: H - B });
    svg.append(cross);
    const last = data.length - 1;
    data.forEach((d, i) => svg.append(el('circle', { class: 'pt', cx: x(i), cy: y(d.v), r: 4 })));
    const lbl = el('text', { class: 'lbl', x: x(last) - 8, y: y(data[last].v) - 12, 'text-anchor': 'end' }); lbl.textContent = data[last].v; svg.append(lbl);
    const tip = document.createElement('div'); tip.className = 'pl-tip';
    data.forEach((d, i) => {
      const w = (W - L - R) / (data.length - 1);
      const hit = el('rect', { class: 'hit', x: x(i) - w / 2, y: T, width: w, height: H - T - B });
      hit.addEventListener('mouseenter', () => {
        cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.style.opacity = 1;
        tip.innerHTML = `${d.m}<b>${d.v} згадок</b>`;
        tip.style.left = (x(i) / W) * 100 + '%';
        tip.style.top = (y(d.v) / H) * 100 + '%';
        tip.classList.add('is-on');
      });
      hit.addEventListener('mouseleave', () => { cross.style.opacity = 0; tip.classList.remove('is-on'); });
      svg.append(hit);
    });
    lineBox.append(svg, tip);
  }

  /* ---- Donut tooltip via title is native; nothing else needed ---- */

  /* ---- Presence architecture: interactive nodes ---- */
  const orbit = document.querySelector('.pl-orbit');
  if (orbit) {
    const panel = document.querySelector('.pl-arch__panel');
    const tpl = (id) => document.getElementById(id);
    const lines = orbit.querySelectorAll('.pl-orbit__rings line');
    const nodes = orbit.querySelectorAll('.pl-node');
    const activate = (n, i) => {
      nodes.forEach((o) => { o.classList.remove('is-on'); o.setAttribute('aria-pressed', 'false'); });
      lines.forEach((l) => l.classList.remove('is-on'));
      n.classList.add('is-on'); n.setAttribute('aria-pressed', 'true');
      if (lines[i]) lines[i].classList.add('is-on');
      const t = tpl(n.dataset.panel);
      if (t && panel) panel.innerHTML = t.innerHTML;
    };
    nodes.forEach((n, i) => {
      n.addEventListener('click', () => activate(n, i));
      n.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) activate(n, i); });
    });
  }

  /* ---- Anchor nav: highlight current block ---- */
  const anchors = document.querySelectorAll('.pl-anchors a');
  if (anchors.length && 'IntersectionObserver' in window) {
    const map2 = new Map([...anchors].map((a) => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          anchors.forEach((a) => a.classList.remove('is-active'));
          const a = map2.get(e.target.id);
          if (a) { a.classList.add('is-active'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map2.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---- Request form ----
     The site is static (GitHub Pages) and has no server-side form endpoint.
     The request is therefore delivered through the visitor's own mail client
     straight to the agency inbox: nothing is sent to third-party services. */
  const form = document.querySelector('.pl-form');
  if (form) {
    const status = form.querySelector('.pl-form__status');
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach((f) => {
        const g = f.closest('.form-group');
        const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
        if (g) g.classList.toggle('has-error', bad);
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) {
        status.className = 'pl-form__status is-err';
        status.textContent = 'Будь ласка, заповніть обов’язкові поля та підтвердьте згоду на обробку персональних даних.';
        return;
      }
      const v = (n) => (form.elements[n] ? form.elements[n].value.trim() : '');
      const body = [
        'Запит на конфіденційну консультацію — Публічне лідерство',
        '',
        'Ім’я та прізвище: ' + v('name'),
        'Сфера діяльності: ' + v('field'),
        'Громада або регіон: ' + v('region'),
        'Email або телефон: ' + v('contact'),
        '',
        'Що ви вже зробили?',
        v('done'),
        '',
        'Що ви хочете змінити?',
        v('change'),
        '',
        'Згода на обробку персональних даних: так'
      ].join('\n');
      const to = form.dataset.mailto || 'info@kesefserm.agency';
      const href = 'mailto:' + to + '?subject=' + encodeURIComponent('Публічне лідерство — конфіденційна консультація') + '&body=' + encodeURIComponent(body);
      window.location.href = href;
      status.className = 'pl-form__status is-ok';
      status.innerHTML = 'Ми відкрили ваш поштовий застосунок із підготовленим листом — залишилося натиснути «Надіслати». Якщо лист не відкрився, напишіть нам напряму: <a href="mailto:' + to + '">' + to + '</a>.';
    });
    form.querySelectorAll('[required]').forEach((f) => f.addEventListener('input', () => {
      const g = f.closest('.form-group'); if (g) g.classList.remove('has-error');
    }));
  }
})();
