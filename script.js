/* droderiquesit.github.io — renders the resume sections from profile.json.
   Plain browser JavaScript, no dependencies. Every string from JSON or from
   Medium goes through text nodes, never innerHTML, so a bad field cannot
   inject markup. Every network call has a timeout and a visible fallback. */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, attrs = {}, children = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v);
    }
    for (const c of [].concat(children)) if (c) n.append(c);
    return n;
  };
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const list = (v) => (Array.isArray(v) ? v : []);
  const isHttp = (u) => /^https?:\/\//i.test(u) || /^mailto:/i.test(u);

  // ---- footer year, reveal on scroll, loop animation ----
  const y = $('#y'); if (y) y.textContent = String(new Date().getFullYear());

  const observeReveals = () => {
    const nodes = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { nodes.forEach((n) => n.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    nodes.forEach((n) => io.observe(n));
  };
  observeReveals();

  const loop = $('.loop');
  if (loop && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io2.disconnect();
      Array.from(loop.children).forEach((s, i) => setTimeout(() => s.classList.add('on'), 250 * i));
    }, { threshold: 0.4 });
    io2.observe(loop);
  }

  // ---- fetch with timeout ----
  const fetchJson = async (url, ms) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal, cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  };

  // ---- renderers ----
  function renderHero(p) {
    const eyebrow = $('[data-bind="eyebrow"]');
    const parts = [str(p.location), str(p.headline)].filter(Boolean);
    if (eyebrow && parts.length) eyebrow.textContent = parts.join(' · ');
  }

  function renderExperience(p) {
    const root = $('[data-render="experience"]'); if (!root) return;
    const jobs = list(p.experience).filter((j) => str(j.company) || str(j.title));
    if (!jobs.length) { $('#experience').hidden = true; return; }
    jobs.forEach((j) => {
      const dates = [str(j.start), str(j.end)].filter(Boolean).join(' – ');
      const meta = [dates, str(j.location)].filter(Boolean).join(' · ');
      root.append(el('article', { class: 'job' }, [
        el('h3', { text: str(j.title) || str(j.company) }),
        str(j.title) && str(j.company) ? el('p', { class: 'org', text: j.company }) : null,
        meta ? el('p', { class: 'meta', text: meta }) : null,
        list(j.bullets).length ? el('ul', {}, list(j.bullets).map((b) => el('li', { text: str(b) }))) : null,
      ]));
    });
  }

  function renderRows(selector, title, rows) {
    const root = $(selector); if (!root) return;
    if (!rows.length) { root.remove(); return; }
    root.append(el('h3', { text: title }));
    rows.forEach(([main, sub, right]) => root.append(el('div', { class: 'row' }, [
      el('span', {}, [document.createTextNode(main), sub ? el('small', { text: sub }) : null]),
      right ? el('span', { text: right }) : null,
    ])));
  }

  function renderSide(p) {
    renderRows('[data-render="education"]', 'Education',
      list(p.education).filter((e) => str(e.school)).map((e) => [
        e.school, [str(e.degree), str(e.field)].filter(Boolean).join(', '), str(e.year)]));
    renderRows('[data-render="certifications"]', 'Certifications',
      list(p.certifications).filter((c) => str(c.name)).map((c) => [c.name, str(c.issuer), str(c.year)]));
    const sk = $('[data-render="skills"]'); if (!sk) return;
    const groups = list(p.skills).filter((g) => list(g.items).length);
    if (!groups.length) { sk.remove(); return; }
    sk.append(el('h3', { text: 'Skills' }));
    groups.forEach((g) => sk.append(el('div', { class: 'skillgroup' }, [
      str(g.group) ? el('strong', { text: g.group }) : null,
      el('ul', { class: 'tags' }, list(g.items).map((i) => el('li', { text: str(i) }))),
    ])));
  }

  function renderActions(p) {
    const root = $('[data-render="actions"]'); if (!root) return;
    const links = p.links || {};
    const items = list(p.actions).map((a) => {
      const href = str(a.href) || (a.requires ? str(links[a.requires]) : '');
      return { label: str(a.label), href, primary: !!a.primary };
    }).filter((a) => a.label && a.href && isHttp(a.href));
    if (!items.length) return;                   // keep the static fallback buttons
    root.replaceChildren(...items.map((a) => el('a', {
      class: 'btn ' + (a.primary ? 'primary' : 'ghost'), href: a.href,
      target: a.href.startsWith('mailto:') ? null : '_blank', rel: 'me noopener',
    }, [a.label])));
  }

  // ---- Medium slider ----
  async function renderArticles(p) {
    const section = $('#writing'); const root = $('[data-render="articles"]'); const status = $('[data-render="articles-status"]');
    if (!section || !root) return;
    const handle = str(p.articles && p.articles.mediumHandle).replace(/^@/, '');
    const fallback = list(p.articles && p.articles.fallback);
    if (!handle && !fallback.length) return;      // section stays hidden
    section.hidden = false;
    const medium = str(p.links && p.links.medium) || (handle ? 'https://medium.com/@' + handle : '');
    const lede = $('[data-bind="writingLede"]');
    if (lede && medium) lede.replaceChildren('Latest articles on ', el('a', { class: 'link', href: medium, target: '_blank', rel: 'me noopener', text: 'Medium' }), '.');

    let items = fallback;
    if (handle) {
      try {
        const feed = 'https://medium.com/feed/@' + handle;
        // Medium sends no CORS headers, so the feed is read through rss2json's public endpoint.
        const data = await fetchJson('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed), 7000);
        if (data && data.status === 'ok' && list(data.items).length) {
          items = data.items.map((i) => ({
            title: str(i.title), url: str(i.link), date: str(i.pubDate).slice(0, 10),
            image: str(i.thumbnail) || (str(i.description).match(/<img[^>]+src="([^"]+)"/) || [])[1] || '',
            summary: str(i.description).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220),
          }));
        }
      } catch (e) {
        if (status) status.textContent = 'Live feed unavailable right now; showing the saved list.';
      }
    }
    items = items.filter((a) => str(a.title) && isHttp(str(a.url)));
    if (!items.length) {
      if (status) status.replaceChildren('No articles loaded yet. ', medium ? el('a', { class: 'link', href: medium, target: '_blank', rel: 'noopener', text: 'Open the Medium profile →' }) : '');
      return;
    }
    root.replaceChildren(...items.map((a) => el('a', { href: a.url, target: '_blank', rel: 'noopener' }, [
      isHttp(str(a.image)) ? el('img', { src: a.image, alt: '', loading: 'lazy' }) : el('div', { class: 'thumb-fallback' }),
      el('div', { class: 'body' }, [
        el('h3', { text: a.title }),
        str(a.summary) ? el('p', { text: a.summary }) : null,
        str(a.date) ? el('time', { datetime: a.date, text: a.date }) : null,
      ]),
    ])));
    const step = () => root.firstElementChild ? root.firstElementChild.getBoundingClientRect().width + 19 : 300;
    $$('.slide-btn').forEach((b) => b.addEventListener('click', () => root.scrollBy({ left: step() * Number(b.dataset.slide), behavior: 'smooth' })));
    observeReveals();
  }

  // ---- analytics: GoatCounter, loaded only when a site code is configured ----
  function loadAnalytics(p) {
    const code = str(p.analytics && p.analytics.goatcounter).replace(/[^a-z0-9-]/gi, '');
    if (!code || location.hostname === 'localhost' || location.protocol === 'file:') return;
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
    document.head.append(s);
  }

  // ---- boot ----
  fetchJson('profile.json', 6000).then((p) => {
    renderHero(p); renderExperience(p); renderSide(p); renderActions(p); loadAnalytics(p);
    observeReveals();
    return renderArticles(p);
  }).catch((e) => {
    const exp = $('[data-render="experience"]');
    if (exp) exp.replaceChildren(el('p', { class: 'muted', text: 'Could not load profile.json (' + e.message + '). The rest of the page is unaffected.' }));
    observeReveals();
  });
})();
