/* ZippyWidgets shared game shell.
 * Tracks daily progress for every game in one namespaced key, powers the
 * How to play / Stats dialogs, the "new puzzle in" countdown, and the
 * "play next" suggestions shown after a game ends.
 */
(function () {
  'use strict';
  var KEY = 'zw_games_v1';
  var GAMES = [
    { slug: 'wordle', name: 'Letterlock', icon: '🔡', time: '3 min' },
    { slug: 'word-scramble', name: 'Word Scramble', icon: '🔤', time: '2 min' },
    { slug: 'emoji-geography', name: 'Emoji Geography', icon: '🌍', time: '3 min' },
    { slug: 'emoji-memory', name: 'Emoji Memory', icon: '🃏', time: '2 min' },
    { slug: 'sudoku', name: 'Daily Sudoku', icon: '🔢', time: '10 min' },
    { slug: 'aetherforge', name: 'AetherForge', icon: '⚗️', time: '10 min' },
    { slug: 'rock-paper-scissors', name: 'Rock Paper Scissors', icon: '✊', time: '1 min' },
    { slug: 'emoji-court', name: 'Emoji Court', icon: '⚖️', time: '2 min' },
    { slug: 'higher-or-lower-africa', name: 'Higher or Lower: Africa', icon: '🌍', time: '2 min' },
    { slug: 'excuse-duel', name: 'Excuse Duel', icon: '🙊', time: '2 min' },
    { slug: 'guess-the-price-kwacha', name: 'Guess the Price: Kwacha', icon: '💰', time: '3 min' },
    { slug: 'one-word-story', name: 'One Word Story', icon: '📜', time: '5 min' }
  ];

  function today(offsetDays) {
    var d = new Date(Date.now() + (offsetDays || 0) * 86400000);
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '{}');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
  }
  function save(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} }
  function rec(all, slug) {
    var r = all[slug];
    if (!r || typeof r !== 'object') r = all[slug] = {};
    r.played = +r.played || 0; r.wins = +r.wins || 0;
    r.streak = +r.streak || 0; r.best = +r.best || 0;
    return r;
  }

  /** 'done' | 'started' | 'new' for today's daily. */
  function status(slug) {
    var r = load()[slug];
    if (!r) return 'new';
    if (r.doneDate === today()) return 'done';
    if (r.startDate === today()) return 'started';
    return 'new';
  }

  function start(slug) {
    var all = load(), r = rec(all, slug);
    if (r.doneDate !== today()) { r.startDate = today(); save(all); }
  }

  /** Record today's result once. Later calls on the same day only refresh the summary. */
  function complete(slug, info) {
    info = info || {};
    var all = load(), r = rec(all, slug), t = today();
    if (r.doneDate !== t) {
      r.played += 1;
      if (info.won) r.wins += 1;
      r.streak = r.doneDate === today(-1) ? r.streak + 1 : 1;
      if (r.streak > r.best) r.best = r.streak;
      r.doneDate = t;
      r.won = !!info.won;
    }
    if (info.summary) r.summary = String(info.summary).slice(0, 80);
    save(all);
    renderStats();
    renderSide();
    return r;
  }

  function stats(slug) {
    var r = rec(load(), slug);
    // A streak only counts if it reaches today or yesterday.
    if (r.doneDate !== today() && r.doneDate !== today(-1)) r.streak = 0;
    return r;
  }

  function msToMidnight() {
    var n = new Date();
    return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n.getTime();
  }
  function fmt(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
  }
  var tickTimer = null;
  function tick() {
    var text = fmt(msToMidnight());
    var els = document.querySelectorAll('[data-zw-countdown]');
    for (var i = 0; i < els.length; i++) els[i].textContent = text;
    if (!els.length && tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  function currentSlug() {
    var bar = document.querySelector('.zw-bar');
    return bar ? bar.getAttribute('data-game') : '';
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /** Two games not finished today, other than this one. Unplayed first. */
  function suggestions(slug, n) {
    var list = GAMES.filter(function (g) { return g.slug !== slug; });
    list.sort(function (a, b) {
      var rank = { 'new': 0, 'started': 1, 'done': 2 };
      return rank[status(a.slug)] - rank[status(b.slug)];
    });
    return list.slice(0, n || 2);
  }

  function nextBlock(slug, opts) {
    opts = opts || {};
    var wrap = el('div', 'zw-after');
    if (opts.countdown !== false && document.querySelector('.zw-bar[data-daily="1"]')) {
      var cd = el('p', 'zw-after-countdown');
      cd.appendChild(document.createTextNode('Next daily puzzle in '));
      var b = el('b'); b.setAttribute('data-zw-countdown', ''); b.textContent = fmt(msToMidnight());
      cd.appendChild(b);
      wrap.appendChild(cd);
    }
    var s = stats(slug);
    if (s.streak > 0) wrap.appendChild(el('p', 'zw-after-streak', '🔥 ' + s.streak + '-day streak. Come back tomorrow to keep it going.'));
    var label = el('p', 'zw-after-label', 'Play next');
    wrap.appendChild(label);
    var row = el('div', 'zw-next-row');
    suggestions(slug, 2).forEach(function (g) {
      var a = el('a', 'zw-next-card');
      a.href = '/game/' + g.slug + '/';
      a.appendChild(el('span', 'zw-next-icon', g.icon));
      var t = el('span', 'zw-next-text');
      t.appendChild(el('b', null, g.name));
      var st = status(g.slug);
      t.appendChild(el('small', null, st === 'done' ? 'Done today ✓' : st === 'started' ? 'In progress' : '~' + g.time));
      a.appendChild(t);
      row.appendChild(a);
    });
    wrap.appendChild(row);
    return wrap;
  }

  /** Append (or refresh) the after-game block inside a result panel. */
  function decorate(container, slug) {
    if (!container) return;
    slug = slug || currentSlug();
    var old = container.querySelector(':scope > .zw-after');
    if (old) old.remove();
    container.appendChild(nextBlock(slug));
    tick();
    if (!tickTimer) tickTimer = setInterval(tick, 1000);
  }

  function renderStats() {
    var box = document.querySelector('[data-zw-stats]');
    if (!box) return;
    var slug = currentSlug(), s = stats(slug);
    var items = [
      [s.played, 'Played'],
      [s.played ? Math.round((s.wins / s.played) * 100) + '%' : '—', 'Win rate'],
      [s.streak, 'Day streak'],
      [s.best, 'Best streak']
    ];
    box.textContent = '';
    items.forEach(function (it) {
      var c = el('div', 'zw-stat');
      c.appendChild(el('b', null, String(it[0])));
      c.appendChild(el('span', null, it[1]));
      box.appendChild(c);
    });
    var slot = document.querySelector('[data-zw-next-slot]');
    if (slot) { slot.textContent = ''; slot.appendChild(nextBlock(slug, { countdown: false })); }
  }

  function renderSide() {
    var box = document.querySelector('[data-zw-side-stats]');
    if (!box) return;
    var slug = currentSlug(), s = stats(slug);
    box.textContent = '';
    [[s.played, 'Played'], [s.streak + (s.streak ? '🔥' : ''), 'Streak'], [s.played ? Math.round(s.wins / s.played * 100) + '%' : '—', 'Won']].forEach(function (it) {
      var c = el('div'); c.appendChild(el('b', null, String(it[0]))); c.appendChild(el('span', null, it[1])); box.appendChild(c);
    });
    var nx = document.querySelector('[data-zw-side-next]');
    if (nx) { nx.textContent = ''; var blk = nextBlock(slug, { countdown: false }); var row = blk.querySelector('.zw-next-row'); if (row) nx.appendChild(row); }
  }
  function syncSound() {
    var muted = false; try { muted = localStorage.getItem('zw_mute') === '1'; } catch (e) {}
    document.querySelectorAll('[data-zw-sound]').forEach(function (b) { b.innerHTML = icon(muted ? 'volume-x' : 'volume-2', 'zw-i-solo'); b.setAttribute('aria-pressed', muted ? 'true' : 'false'); });
  }
  function open(which) {
    var d = document.getElementById('zw-' + which);
    if (!d) return;
    if (which === 'stats') renderStats();
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
  }

  function closeSiteMenus() {
    document.querySelectorAll('.nav-dropdown.open').forEach(function (d) { d.classList.remove('open'); });
    var links = document.getElementById('navLinks'), tog = document.getElementById('navToggle');
    if (links && links.classList.contains('open')) { links.classList.remove('open'); if (tog) { tog.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); } }
  }
  function init() {
    watchIcons();
    var slug = currentSlug();
    // Escape, or a tap on the game, closes any open site menu.
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSiteMenus(); });
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest && !e.target.closest('nav, .navbar, header, #navLinks, #navToggle')) closeSiteMenus();
    }, true);
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-zw-open]');
      if (t) { open(t.getAttribute('data-zw-open')); return; }
      // Click on the dialog backdrop closes it.
      if (e.target.classList && e.target.classList.contains('zw-dialog') && e.target.open) e.target.close();
    });
    document.addEventListener('click', function (e) {
      var sb = e.target.closest && e.target.closest('[data-zw-sound]');
      if (!sb) return;
      if (typeof window.toggleMute === 'function') window.toggleMute();
      else { try { localStorage.setItem('zw_mute', localStorage.getItem('zw_mute') === '1' ? '0' : '1'); } catch (x) {} }
      syncSound();
    });
    syncSound();
    renderSide();
    if (document.querySelector('[data-zw-countdown]')) { tick(); tickTimer = setInterval(tick, 1000); }
    if (!slug) return;
    // First visit: show the rules once.
    var seenKey = 'zw_help_seen_' + slug;
    try {
      if (!localStorage.getItem(seenKey) && !load()[slug]) {
        localStorage.setItem(seenKey, '1');
        setTimeout(function () { open('help'); }, 350);
      } else if (!localStorage.getItem(seenKey)) {
        localStorage.setItem(seenKey, '1');
      }
    } catch (e) {}
  }



  /* ── Icons: Lucide (https://lucide.dev, ISC licence), inlined so the site stays static ── */
  var ICONS = {"arrow-left": "<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>", "arrow-right": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>", "volume-2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>", "volume-x": "<path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\"/><path d=\"m16.5 14.5 5-5\"/><path d=\"m16.5 9.5 5 5\"/>", "circle-help": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>", "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>", "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>", "share-2": "<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>", "dices": "<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>", "delete": "<path d=\"M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z\"/><path d=\"m12 9 6 6\"/><path d=\"m18 9-6 6\"/>", "shuffle": "<path d=\"m18 14 4 4-4 4\"/><path d=\"m18 2 4 4-4 4\"/><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\"/><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>", "clipboard-copy": "<path d=\"m15 11-3 3 3 3\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v4\"/><path d=\"M20 14h-8\"/><path d=\"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/><rect x=\"8\" y=\"2\" width=\"8\" height=\"4\" rx=\"1\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "undo-2": "<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11\"/>", "link": "<path d=\"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13\"/><path d=\"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11\"/><path d=\"m9 15 6-6\"/>", "house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "swords": "<path d=\"m13 19 6-6\"/><path d=\"M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5\"/><path d=\"m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586\"/><path d=\"m16 16 4 4\"/><path d=\"m19 21 2-2\"/><path d=\"m5 14 4 4\"/><path d=\"m5 21-2-2\"/><path d=\"M7.5 16.5 4 20\"/>", "book-open": "<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>", "zap": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>", "calendar": "<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/>", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>", "timer": "<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>", "image": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>", "download": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>", "message-circle": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/>", "camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>", "flame": "<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>", "trophy": "<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>", "party-popper": "<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\"/><path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\"/><path d=\"M15 2h.01\"/><path d=\"M21 16h.01\"/><path d=\"M22 11.764a3 3 0 0 0-4.246.247\"/><path d=\"M22 7h.01\"/><path d=\"M3.828 15.828 8.13 20.13\"/><path d=\"m5.46 11.462 7.001 7\"/><path d=\"M6 3h.01\"/><path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\"/>", "smile": "<path d=\"M15 10V9\"/><path d=\"M16.472 15a6 6 0 0 1-8.943 0\"/><path d=\"M9 10V9\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>", "brain": "<path d=\"M12 18V5\"/><path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\"/><path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\"/><path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\"/><path d=\"M18 18a4 4 0 0 0 2-7.465\"/><path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\"/><path d=\"M6 18a4 4 0 0 1-2-7.465\"/><path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\"/>", "corner-down-left": "<path d=\"M20 4v7a4 4 0 0 1-4 4H4\"/><path d=\"m9 10-5 5 5 5\"/>", "eraser": "<path d=\"M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21\"/><path d=\"m5.082 11.09 8.828 8.828\"/>", "log-out": "<path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>", "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>", "gamepad-2": "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>", "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>", "notebook-pen": "<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>", "search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>"};
  function icon(name, cls) {
    var body = ICONS[name];
    if (!body) return '';
    return '<svg class="zw-i' + (cls ? ' ' + cls : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
  // Emoji used as control icons (buttons, links) become Lucide icons, including text that
  // game scripts set later. Emoji that are game content (cards, flags, picks) are left alone.
  var EMOJI_ICON = {
    '💡': 'lightbulb', '📤': 'share-2', '🎲': 'dices', '📊': 'chart-column', '✕': 'x', '⌫': 'delete',
    '🔀': 'shuffle', '🔄': 'rotate-ccw', '📋': 'clipboard-copy', '✅': 'circle-check', '↩': 'undo-2', '🔗': 'link',
    '🏠': 'house', '⚔️': 'swords', '⚔': 'swords', '📖': 'book-open', '⚡': 'zap', '📅': 'calendar', '▶': 'play',
    '⏱': 'timer', '🖼️': 'image', '🖼': 'image', '⬇️': 'download', '⬇': 'download', '💬': 'message-circle',
    '📸': 'camera', '🔊': 'volume-2', '🔇': 'volume-x', '😌': 'smile', '🧠': 'brain', '←': 'arrow-left',
    '→': 'arrow-right', '✓': 'check', '🎉': 'party-popper', '🏆': 'trophy', '📝': 'notebook-pen', '🌐': 'globe', '🔥': 'flame'
  };
  var EMOJI_KEYS = Object.keys(EMOJI_ICON).sort(function (a, b) { return b.length - a.length; })
    .map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  var RE_LEAD = new RegExp('^(\\s*)(' + EMOJI_KEYS.join('|') + ')\uFE0F?\\s*');
  var RE_TAIL = new RegExp('\\s*(' + EMOJI_KEYS.join('|') + ')\uFE0F?(\\s*)$');
  var CONTROL = 'button, a, [role="button"], .zw-btn, .mode-label, .sd-mode-label, .sd-stat, .daily-badge, .zw-after-streak, .streak-ribbon';
  var CONTENT = '.pick-btn, .card-grid, .options-grid, .hand-cards, .board-slots, .boss-card, .placed-card, .zw-step-icon, .pg-choice, .ec-emoji, .keyboard .kb-key:not([data-key="⌫"]):not([data-key="ENTER"]), .zw-next-ico, .gh-icon, .zw-share-img, svg';
  function svgNode(name, side) {
    var t = document.createElement('template'); t.innerHTML = icon(name, side); return t.content.firstChild;
  }
  function iconizeEl(c) {
    if (!c || c.nodeType !== 1 || c.closest(CONTENT) || c.hasAttribute('data-no-icon')) return;
    var texts = [], w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) texts.push(w.currentNode);
    texts.forEach(function (n) {
      if (!n.parentNode || (n.parentElement && n.parentElement.closest(CONTENT))) return;
      var v = n.nodeValue, m = v.match(RE_LEAD);
      if (m) {
        var rest = v.slice(m[0].length);
        n.parentNode.insertBefore(svgNode(EMOJI_ICON[m[2]] || EMOJI_ICON[m[2] + '\uFE0F'], 'zw-i-l'), n);
        n.nodeValue = rest; v = rest;
      }
      var t = v.match(RE_TAIL);
      if (t && v.slice(0, t.index).trim()) {
        n.nodeValue = v.slice(0, t.index);
        n.parentNode.insertBefore(svgNode(EMOJI_ICON[t[1]], 'zw-i-r'), n.nextSibling);
      }
    });
    if (!c.textContent.trim()) c.querySelectorAll('.zw-i-l').forEach(function (i) { i.classList.replace('zw-i-l', 'zw-i-solo'); });
  }
  function iconize(root) {
    root = root || document.body;
    if (root.nodeType === 3) root = root.parentElement;
    if (!root || root.nodeType !== 1) return;
    var c = root.closest(CONTROL);
    if (c) return iconizeEl(c);
    root.querySelectorAll(CONTROL).forEach(iconizeEl);
  }
  function watchIcons() {
    iconize(document.body);
    var pending = [], queued = false;
    new MutationObserver(function (list) {
      list.forEach(function (m) { pending.push(m.target); m.addedNodes.forEach(function (n) { pending.push(n); }); });
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; var p = pending; pending = []; p.forEach(iconize); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ── Picture share card ─────────────────────────────────────────────
   * ZW.share({ slug, title, headline, sub, grid, text, emoji })
   *   grid: array of rows; each row a string of g / y / x / . (green, yellow, grey, empty)
   *         or an array of emoji strings drawn as text.
   *   text: the plain spoiler-free text (copied, and sent with the image).
   */
  var COLORS = { g: '#16a34a', y: '#ca8a04', x: '#475569', r: '#dc2626', b: '#2563eb', '.': 'rgba(255,255,255,.12)' };
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawCard(o) {
    var W = 1080, H = 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1e1b4b'); g.addColorStop(.55, '#312e81'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft glow
    var rg = ctx.createRadialGradient(W * .8, H * .1, 10, W * .8, H * .1, 600);
    rg.addColorStop(0, 'rgba(56,189,248,.35)'); rg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var font = '"Bricolage Grotesque", Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
    var emojiFont = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var game = GAMES.filter(function (x) { return x.slug === o.slug; })[0] || { icon: '🎮', name: o.title };
    ctx.font = '120px ' + emojiFont; ctx.fillText(o.emoji || game.icon, W / 2, 210);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '700 40px ' + font;
    ctx.fillText((o.title || game.name).toUpperCase(), W / 2, 300);
    ctx.fillStyle = '#fff'; ctx.font = '800 92px ' + font;
    ctx.fillText(o.headline || '', W / 2, 410, W - 120);
    if (o.sub) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '500 40px ' + font; ctx.fillText(o.sub, W / 2, 475, W - 120); }
    // grid
    var rows = (o.grid || []).slice(0, 9), top = 540, bottom = 1130;
    if (rows.length) {
      var cols = Math.max.apply(null, rows.map(function (r) { return (typeof r === 'string' ? r.length : r.length); }));
      var gap = 16, size = Math.min(110, (W - 200 - gap * (cols - 1)) / cols, (bottom - top - gap * (rows.length - 1)) / rows.length);
      var gw = cols * size + (cols - 1) * gap, gh = rows.length * size + (rows.length - 1) * gap;
      var x0 = (W - gw) / 2, y0 = top + (bottom - top - gh) / 2;
      rows.forEach(function (row, ri) {
        var cells = typeof row === 'string' ? row.split('') : row;
        var rx = x0 + (cols - cells.length) * (size + gap) / 2;
        cells.forEach(function (cell, ci) {
          var x = rx + ci * (size + gap), y = y0 + ri * (size + gap);
          if (COLORS[cell]) { ctx.fillStyle = COLORS[cell]; roundRect(ctx, x, y, size, size, size * .18); ctx.fill(); }
          else { ctx.font = Math.floor(size * .8) + 'px ' + emojiFont; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(cell, x + size / 2, y + size / 2 + 4); ctx.textBaseline = 'alphabetic'; }
        });
      });
    }
    // footer
    ctx.fillStyle = 'rgba(255,255,255,.12)'; roundRect(ctx, 90, 1180, W - 180, 110, 55); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 40px ' + font;
    ctx.fillText('Can you beat me? zippywidgets.online', W / 2, 1250, W - 220);
    return c;
  }
  function shareDialog() {
    var d = document.getElementById('zw-share');
    if (d) return d;
    d = document.createElement('dialog'); d.id = 'zw-share'; d.className = 'zw-dialog zw-share-dialog';
    d.setAttribute('aria-labelledby', 'zw-share-title');
    d.innerHTML = '<form method="dialog" class="zw-dialog-close-form"><button class="zw-dialog-x" aria-label="Close">✕</button></form>' +
      '<h2 id="zw-share-title">Share with friends</h2><img class="zw-share-img" alt="Your result card" />' +
      '<div class="zw-share-actions"><button type="button" class="zw-btn zw-btn-primary" data-act="native">📤 Share picture</button>' +
      '<button type="button" class="zw-btn zw-btn-soft" data-act="copyimg">🖼️ Copy picture</button>' +
      '<button type="button" class="zw-btn zw-btn-soft" data-act="download">⬇️ Save picture</button>' +
      '<button type="button" class="zw-btn zw-btn-soft" data-act="copy">📋 Copy text</button>' +
      '<a class="zw-btn zw-btn-soft" data-act="whatsapp" target="_blank" rel="noopener">💬 WhatsApp</a>' +
      '<a class="zw-btn zw-btn-soft" data-act="x" target="_blank" rel="noopener">𝕏 Post</a></div>' +
      '<p class="zw-share-msg" role="status" aria-live="polite"></p>';
    document.body.appendChild(d);
    return d;
  }
  // Emoji-free version of a share text. Some WhatsApp apps turn every emoji in a
  // wa.me link into "?" boxes, so links get plain text and the picture carries the grid.
  function plainText(t) {
    var strip = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
    return t.split('\n').map(function (l) { return l.replace(strip, '').replace(/\s{2,}/g, ' ').trim(); })
      .filter(function (l, i, a) { return l || (i > 0 && a[i - 1]); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function share(o) {
    o = o || {};
    var slug = o.slug || currentSlug();
    o.slug = slug;
    var url = 'https://zippywidgets.online/game/' + slug + '/';
    var text = (o.text || o.headline || '').trim();
    if (text.indexOf('zippywidgets.online') === -1) text += '\n' + url;
    // Always end with a full, clickable link.
    text = text.replace(/(^|\s)zippywidgets\.online\/game\//g, '$1https://zippywidgets.online/game/');
    var plain = plainText(text);
    if (plain.indexOf('Can you beat me?') === -1) plain = plain.replace(url, 'Can you beat me? ' + url);
    var canvas = drawCard(o);
    var d = shareDialog(), img = d.querySelector('.zw-share-img'), msg = d.querySelector('.zw-share-msg');
    msg.textContent = '';
    img.src = canvas.toDataURL('image/png');
    var fileName = 'zippywidgets-' + slug + '-' + today() + '.png';
    var blobP = new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
    var file = null, canFiles = false;
    blobP.then(function (blob) {
      if (!blob || typeof File !== 'function') return;
      file = new File([blob], fileName, { type: 'image/png' });
      try { canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canFiles = false; }
      layout();
    });
    var canClipImg = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
    var nativeBtn = d.querySelector('[data-act="native"]'), copyImgBtn = d.querySelector('[data-act="copyimg"]');
    var dlBtn = d.querySelector('[data-act="download"]'), wa = d.querySelector('[data-act="whatsapp"]');
    function layout() {
      // Phones: share the picture through the share sheet (WhatsApp, Instagram, ...).
      // Desktop: copy the picture to paste into WhatsApp Web, or save it.
      nativeBtn.hidden = !canFiles && !navigator.share;
      nativeBtn.textContent = canFiles ? '📤 Share picture' : '📤 Share';
      copyImgBtn.hidden = canFiles || !canClipImg;
      nativeBtn.classList.toggle('zw-btn-primary', !nativeBtn.hidden);
      nativeBtn.classList.toggle('zw-btn-soft', nativeBtn.hidden);
      copyImgBtn.classList.toggle('zw-btn-primary', nativeBtn.hidden && !copyImgBtn.hidden);
      copyImgBtn.classList.toggle('zw-btn-soft', !(nativeBtn.hidden && !copyImgBtn.hidden));
    }
    layout();
    function nativeShare() {
      return blobP.then(function () {
        var data = canFiles ? { files: [file], text: plain } : { title: 'ZippyWidgets', text: plain, url: url };
        if (!canFiles) data.text = plain.replace(url, '').trim();
        return navigator.share(data);
      }).then(function () { msg.textContent = ''; }, function (e) {
        if (e && e.name === 'AbortError') return;
        msg.textContent = 'Sharing was blocked here. Save or copy the picture instead.';
      });
    }
    nativeBtn.onclick = nativeShare;
    copyImgBtn.onclick = function () {
      blobP.then(function (blob) {
        return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      }).then(function () {
        msg.textContent = 'Picture copied. Paste it into WhatsApp Web or any chat.';
      }, function () { dlBtn.onclick(); });
    };
    dlBtn.onclick = function () {
      var a = document.createElement('a'); a.href = img.src; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
      msg.textContent = 'Picture saved. Attach it in WhatsApp or any app.';
    };
    d.querySelector('[data-act="copy"]').onclick = function () {
      var done = function () { msg.textContent = 'Copied. Paste it in any chat.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy your result:', text); });
      else window.prompt('Copy your result:', text);
    };
    // WhatsApp: on phones send the picture through the share sheet; elsewhere open
    // WhatsApp with an emoji-free message so nothing arrives broken.
    wa.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(plain);
    wa.onclick = function (e) { if (canFiles) { e.preventDefault(); nativeShare(); } };
    d.querySelector('[data-act="x"]').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text);
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }

  window.ZW = {
    games: GAMES, today: today, status: status, stats: stats,
    start: start, complete: complete, share: share, icon: icon, iconize: iconize, drawCard: drawCard, decorate: decorate, open: open, countdown: fmt, msToMidnight: msToMidnight
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
