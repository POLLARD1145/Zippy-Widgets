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
    document.querySelectorAll('[data-zw-sound]').forEach(function (b) { b.textContent = muted ? '🔇' : '🔊'; b.setAttribute('aria-pressed', muted ? 'true' : 'false'); });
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
    start: start, complete: complete, share: share, drawCard: drawCard, decorate: decorate, open: open, countdown: fmt, msToMidnight: msToMidnight
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
