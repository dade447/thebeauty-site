/* ==========================================================================
   THE BEAUTY MIDRAND — MONOCHROME GALLERY INTERACTIVE ENGINE
   Hours · Ritual Stage Accordion · Colour Bar · Menu · Visit Builder · GSAP
   ========================================================================== */
(function () {
  'use strict';

  var C = window.BeautyCatalog;
  if (!C) return;

  var root = document.documentElement;
  var reduce = root.classList.contains('rm');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(s, ctx) { return (ctx || document).querySelector(s); }
  function $$(s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); }
  function formatRand(n) { return 'R' + Number(n).toLocaleString('en-ZA'); }
  function formatMinutes(mins) {
    if (!mins) return '0 min';
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h && m) return h + ' hr ' + m + ' min';
    return h ? h + ' hr' : m + ' min';
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  var yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ========================================================================
     1. LIVE SAST OPENING HOURS
     ======================================================================== */
  var HOURS = { 0: null, 1: [8, 17], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 15] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function getNowSAST() {
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Johannesburg', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      return {
        d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday),
        m: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10)
      };
    } catch (e) {
      var now = new Date();
      var jhb = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 7200000);
      return { d: jhb.getDay(), m: jhb.getHours() * 60 + jhb.getMinutes() };
    }
  }

  function updateSalonStatus() {
    var now = getNowSAST();
    if (now.d < 0) return;
    var h = HOURS[now.d];
    var cls = '', shortText = '', longText = '';

    if (h && now.m >= h[0] * 60 && now.m < h[1] * 60) {
      var left = h[1] * 60 - now.m;
      if (left <= 45) { cls = 'is-soon'; shortText = 'Closing ' + hh(h[1]); longText = 'Closing soon at ' + hh(h[1]) + ' today'; }
      else { cls = 'is-open'; shortText = 'Open till ' + hh(h[1]); longText = 'Open now until ' + hh(h[1]) + ' today'; }
    } else if (h && now.m < h[0] * 60) {
      shortText = 'Opens ' + hh(h[0]); longText = 'Closed now · Opens today at ' + hh(h[0]);
    } else {
      for (var i = 1; i <= 7; i++) {
        var nd = (now.d + i) % 7;
        if (HOURS[nd]) {
          shortText = 'Opens ' + (i === 1 ? 'tomorrow' : DAYS[nd].slice(0, 3)) + ' ' + hh(HOURS[nd][0]);
          longText = 'Closed now · Opens ' + (i === 1 ? 'tomorrow' : DAYS[nd]) + ' at ' + hh(HOURS[nd][0]);
          break;
        }
      }
    }

    $$('[data-status]').forEach(function (el) {
      el.classList.remove('is-open', 'is-soon');
      if (cls) el.classList.add(cls);
      var txt = $('.live-status__text', el);
      if (txt) txt.textContent = el.getAttribute('data-status') === 'short' ? shortText : longText;
    });
    $$('.hours-table tr').forEach(function (tr) {
      tr.classList.toggle('is-today', parseInt(tr.getAttribute('data-day'), 10) === now.d);
    });
  }
  updateSalonStatus();
  setInterval(updateSalonStatus, 60000);

  /* ========================================================================
     2. INTERACTIVE RITUAL GALLERY ACCORDION + STICKY B&W STAGE
     ======================================================================== */
  var STAGE_META = {
    face: { title: '01 · Face & Skin', sub: 'Facials · Peels · Brows' },
    body: { title: '02 · Body & Waxing', sub: 'Face · Intimate · Legs & Arms' },
    nails: { title: '03 · Hands & Feet', sub: 'Gel · Overlays · Pedi Peels' }
  };

  var accordion = $('#ritual-accordion');
  if (accordion) {
    function activateRitual(key) {
      $$('.ritual-item', accordion).forEach(function (item) {
        var isTarget = item.getAttribute('data-ritual-panel') === key;
        item.classList.toggle('is-open', isTarget);
        var btn = $('.ritual-item__trigger', item);
        if (btn) btn.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
      });
      $$('[data-stage-img]').forEach(function (img) {
        img.classList.toggle('is-active', img.getAttribute('data-stage-img') === key);
      });
      var meta = STAGE_META[key];
      if (meta) {
        var dEl = $('#stage-discipline'), sEl = $('#stage-sub');
        if (dEl) dEl.textContent = meta.title;
        if (sEl) sEl.textContent = meta.sub;
      }
    }

    accordion.addEventListener('click', function (e) {
      var trig = e.target.closest('[data-ritual-toggle]');
      if (!trig) return;
      activateRitual(trig.getAttribute('data-ritual-toggle'));
    });
  }

  /* ========================================================================
     3. VISIT BUILDER STATE
     ======================================================================== */
  var state = {
    selectedIds: [],
    savedShade: null,
    activeCat: 'all',
    searchQuery: '',
    conciergeTime: 'short',
    conciergeFocus: 'glow'
  };

  function isSelected(id) { return state.selectedIds.indexOf(id) !== -1; }

  function toggleTreatment(id, forceAdd) {
    if (!C.byId[id]) return;
    var idx = state.selectedIds.indexOf(id);
    if (idx === -1) state.selectedIds.push(id);
    else if (!forceAdd) state.selectedIds.splice(idx, 1);
    syncVisitUI();
  }

  function addMultipleTreatments(ids) {
    ids.forEach(function (id) {
      if (C.byId[id] && state.selectedIds.indexOf(id) === -1) state.selectedIds.push(id);
    });
    syncVisitUI();
  }

  function syncVisitUI() {
    var count = state.selectedIds.length;
    var totalPrice = 0, totalMinutes = 0, hasFrom = false;
    state.selectedIds.forEach(function (id) {
      var t = C.byId[id];
      if (!t) return;
      totalPrice += t.price;
      totalMinutes += t.minutes;
      if (t.from) hasFrom = true;
    });

    var priceStr = (hasFrom ? 'from ' : '') + formatRand(totalPrice);
    var timeStr = formatMinutes(totalMinutes);

    $$('[data-add-id]').forEach(function (btn) {
      var added = isSelected(btn.getAttribute('data-add-id'));
      btn.classList.toggle('is-added', added);
      btn.setAttribute('aria-pressed', added ? 'true' : 'false');
      btn.textContent = added ? '✓ Added' : '+ Add';
    });

    var navTrayBtn = $('#nav-tray-btn'), navTrayCount = $('#nav-tray-count');
    if (navTrayBtn && navTrayCount) {
      navTrayBtn.hidden = count === 0;
      navTrayCount.textContent = String(count);
    }

    var bar = $('#visit-bar'), barTitle = $('#visit-bar-title'), barMeta = $('#visit-bar-meta');
    if (bar && barTitle && barMeta) {
      bar.classList.toggle('is-visible', count > 0);
      barTitle.textContent = 'Your Visit · ' + count + (count === 1 ? ' treatment' : ' treatments');
      barMeta.textContent = timeStr + ' · ' + priceStr;
    }

    var shadeWrap = $('#drawer-shade-wrap');
    if (shadeWrap) {
      if (state.savedShade) {
        shadeWrap.hidden = false;
        shadeWrap.innerHTML =
          '<div class="drawer-shade-note">' +
            '<span class="drawer-shade-dot" style="background:' + escapeHtml(state.savedShade.hex) + '"></span>' +
            '<span>Colour Bar look: <strong>' + escapeHtml(state.savedShade.name) + '</strong> (' +
              escapeHtml(state.savedShade.shape) + ', ' + escapeHtml(state.savedShade.finish) + ')</span>' +
          '</div>';
      } else {
        shadeWrap.hidden = true;
        shadeWrap.innerHTML = '';
      }
    }

    var listEl = $('#drawer-list');
    if (listEl) {
      if (count === 0) {
        listEl.innerHTML = '<p style="color:var(--slate);padding:20px 0">No treatments selected yet. Tap <strong>+ Add</strong> on any service to compose your visit.</p>';
      } else {
        listEl.innerHTML = state.selectedIds.map(function (id) {
          var t = C.byId[id];
          return (
            '<div class="drawer-item">' +
              '<div><p class="drawer-item__name">' + escapeHtml(t.name) + '</p>' +
              '<p class="drawer-item__sub tabular">' + escapeHtml(t.duration) + ' · ' + escapeHtml(t.group) + '</p></div>' +
              '<div class="drawer-item__right">' +
                '<span class="drawer-item__price tabular">' + (t.from ? '<small style="font-size:11px;font-family:var(--f-sans);color:var(--slate)">from </small>' : '') + formatRand(t.price) + '</span>' +
                '<button type="button" class="drawer-item__remove" data-remove-id="' + escapeHtml(t.id) + '" aria-label="Remove ' + escapeHtml(t.name) + '">&times;</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    var totalTimeEl = $('#drawer-total-time'), totalPriceEl = $('#drawer-total-price'), waLink = $('#drawer-wa-link');
    if (totalTimeEl) totalTimeEl.textContent = 'Approx. ' + timeStr;
    if (totalPriceEl) totalPriceEl.textContent = priceStr;
    if (waLink) {
      var lines = ['Hi The Beauty, I\'d love to book the following visit:'];
      state.selectedIds.forEach(function (id) {
        var t = C.byId[id];
        if (t) lines.push('• ' + t.name + ' (' + t.duration + ', ' + (t.from ? 'from ' : '') + formatRand(t.price) + ')');
      });
      if (state.savedShade) {
        lines.push('Colour Bar preference: ' + state.savedShade.name + ' (' + state.savedShade.shape + ', ' + state.savedShade.finish + ')');
      }
      lines.push('Estimated total: ' + priceStr + ' · ' + timeStr);
      waLink.href = 'https://wa.me/' + C.WHATSAPP_NUM + '?text=' + encodeURIComponent(lines.join('\n'));
    }
  }

  /* Render Ritual Highlights */
  $$('[data-ritual-highlights]').forEach(function (ul) {
    var ids = C.ritualHighlights[ul.getAttribute('data-ritual-highlights')] || [];
    ul.innerHTML = ids.map(function (id) {
      var t = C.byId[id];
      if (!t) return '';
      return (
        '<li class="ritual-row">' +
          '<span class="ritual-row__name">' + escapeHtml(t.name) + '</span>' +
          '<span class="ritual-row__time tabular">' + escapeHtml(t.duration) + '</span>' +
          '<span class="ritual-row__price tabular">' + (t.from ? '<small>from</small>' : '') + formatRand(t.price) + '</span>' +
          '<button type="button" class="add-btn" data-add-id="' + escapeHtml(t.id) + '" aria-pressed="false">+ Add</button>' +
        '</li>'
      );
    }).join('');
  });

  /* ========================================================================
     4. THE COLOUR BAR (VIVID NAIL SHADES IN MONOCHROME)
     ======================================================================== */
  var cbState = { shade: C.shades[0], finish: 'gloss', shape: 'almond' };
  var SHAPE_PATHS = {
    almond: 'M30 0 C48 14 60 44 60 76 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V76 C0 44 12 14 30 0 Z',
    square: 'M8 6 H52 A8 8 0 0 1 60 14 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V14 A8 8 0 0 1 8 6 Z',
    coffin: 'M14 4 H46 L60 66 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V66 L14 4 Z'
  };
  var FINISH_LABELS = { gloss: 'High-Gloss', matte: 'Velvet Matte', chrome: 'Pearl Chrome' };
  var SHAPE_LABELS = { almond: 'Almond', square: 'Square', coffin: 'Coffin' };

  var cbSvg = $('#cb-svg'), shadeGrid = $('#shade-grid'), colourStage = $('#colour-stage');

  function renderColourBar() {
    if (!cbSvg) return;
    var s = cbState.shade;
    $('#cb-stop-0').setAttribute('stop-color', s.lo);
    $('#cb-stop-1').setAttribute('stop-color', s.hi);
    $('#cb-stop-2').setAttribute('stop-color', s.hex);
    cbSvg.classList.toggle('is-french', !!s.french);
    cbSvg.classList.remove('finish-gloss', 'finish-matte', 'finish-chrome');
    cbSvg.classList.add('finish-' + cbState.finish);

    var d = SHAPE_PATHS[cbState.shape];
    $$('.nail-tip-body', cbSvg).forEach(function (p) { p.setAttribute('d', d); });
    var clip = $('#cb-clip-path');
    if (clip) clip.setAttribute('d', d);

    $('#cb-shade-name').textContent = s.name;
    $('#cb-spec').textContent = SHAPE_LABELS[cbState.shape] + ' · ' + FINISH_LABELS[cbState.finish];
    $('#cb-shade-note').textContent = s.note;

    var rec = C.byId[s.recId] || C.byId['hands-gel'];
    if (rec) {
      $('#cb-rec-title').textContent = rec.name + ' · ' + s.name;
      $('#cb-rec-meta').textContent = rec.duration + ' · ' + (rec.from ? 'from ' : '') + formatRand(rec.price) + ' · Saved to your visit note';
    }
  }

  if (shadeGrid) {
    shadeGrid.innerHTML = C.shades.map(function (s, i) {
      return (
        '<button type="button" class="shade-btn" data-shade-id="' + escapeHtml(s.id) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
          '<span class="shade-btn__dot' + (s.french ? ' shade-btn__dot--french' : '') + '" style="--swatch:' + escapeHtml(s.hex) + '"></span>' +
          '<span class="shade-btn__name">' + escapeHtml(s.name) + '</span>' +
        '</button>'
      );
    }).join('');

    shadeGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-shade-id]');
      if (!btn) return;
      var found = C.shades.filter(function (x) { return x.id === btn.getAttribute('data-shade-id'); })[0];
      if (!found) return;
      cbState.shade = found;
      $$('.shade-btn', shadeGrid).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      renderColourBar();
    });
  }

  var finCtrl = $('#finish-control');
  if (finCtrl) {
    finCtrl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-finish]');
      if (!b) return;
      cbState.finish = b.getAttribute('data-finish');
      $$('button', finCtrl).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderColourBar();
    });
  }
  var shpCtrl = $('#shape-control');
  if (shpCtrl) {
    shpCtrl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-shape]');
      if (!b) return;
      cbState.shape = b.getAttribute('data-shape');
      $$('button', shpCtrl).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderColourBar();
    });
  }

  if (colourStage && cbSvg && !reduce) {
    var glossRects = $$('.nail-tip-gloss', cbSvg);
    var cbRing = $('#cb-ring');
    colourStage.addEventListener('pointermove', function (e) {
      var r = colourStage.getBoundingClientRect();
      var nx = (e.clientX - r.left) / Math.max(r.width, 1);
      var ny = (e.clientY - r.top) / Math.max(r.height, 1);
      glossRects.forEach(function (rect) { rect.setAttribute('x', (4 + nx * 38).toFixed(1)); });
      if (cbRing) cbRing.style.transform = 'rotate(' + ((nx - 0.5) * 28 + (ny - 0.5) * 14).toFixed(1) + 'deg)';
    });
  }

  var cbAddBtn = $('#cb-add-btn');
  if (cbAddBtn) {
    cbAddBtn.addEventListener('click', function () {
      var s = cbState.shade;
      state.savedShade = {
        name: s.name, hex: s.hex,
        shape: SHAPE_LABELS[cbState.shape], finish: FINISH_LABELS[cbState.finish]
      };
      toggleTreatment(s.recId || 'hands-gel', true);
      var sp = $('span', cbAddBtn);
      if (sp) {
        sp.textContent = '✓ Saved to Your Visit';
        setTimeout(function () { sp.textContent = 'Add Set to My Visit'; }, 1800);
      }
    });
  }
  renderColourBar();

  /* ========================================================================
     5. SEARCHABLE 56-TREATMENT LEDGER
     ======================================================================== */
  var menuTabsEl = $('#menu-tabs'), menuLedgerEl = $('#menu-ledger');
  var searchInput = $('#menu-search-input'), searchClear = $('#menu-search-clear'), resultCountEl = $('#menu-result-count');

  function countForCat(catId) {
    return catId === 'all' ? C.treatments.length : C.treatments.filter(function (t) { return t.cat === catId; }).length;
  }

  if (menuTabsEl) {
    menuTabsEl.innerHTML = C.categories.map(function (cat) {
      return (
        '<button type="button" class="menu-tab" role="tab" id="tab-' + cat.id + '" data-cat="' + cat.id + '" aria-selected="' + (cat.id === state.activeCat ? 'true' : 'false') + '">' +
          escapeHtml(cat.label) + '<span class="menu-tab__count tabular">' + countForCat(cat.id) + '</span>' +
        '</button>'
      );
    }).join('');

    menuTabsEl.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-cat]');
      if (tab) selectMenuCategory(tab.getAttribute('data-cat'));
    });
  }

  function selectMenuCategory(catId) {
    state.activeCat = catId;
    $$('.menu-tab', menuTabsEl).forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-cat') === catId ? 'true' : 'false');
    });
    renderMenuLedger();
  }

  function renderMenuLedger() {
    if (!menuLedgerEl) return;
    var q = state.searchQuery.trim().toLowerCase();
    var filtered = C.treatments.filter(function (t) {
      if (state.activeCat !== 'all' && t.cat !== state.activeCat) return false;
      if (!q) return true;
      return (t.name + ' ' + t.group + ' ' + t.duration + ' ' + (t.variants || '') + ' r' + t.price).toLowerCase().indexOf(q) !== -1;
    });

    if (resultCountEl) {
      resultCountEl.textContent = filtered.length === C.treatments.length
        ? 'Showing all ' + filtered.length + ' treatments'
        : 'Showing ' + filtered.length + (filtered.length === 1 ? ' treatment' : ' treatments');
    }

    if (!filtered.length) {
      menuLedgerEl.innerHTML =
        '<div class="menu-empty"><p>No treatments match “' + escapeHtml(state.searchQuery) + '”.</p>' +
        '<button type="button" class="btn btn--black btn--sm" id="reset-menu-filter">Show all treatments</button></div>';
      var reset = $('#reset-menu-filter');
      if (reset) {
        reset.addEventListener('click', function () {
          state.searchQuery = '';
          if (searchInput) searchInput.value = '';
          if (searchClear) searchClear.hidden = true;
          selectMenuCategory('all');
        });
      }
      return;
    }

    var groups = [], map = {};
    filtered.forEach(function (t) {
      if (!map[t.group]) { map[t.group] = { title: t.group, items: [] }; groups.push(map[t.group]); }
      map[t.group].items.push(t);
    });

    menuLedgerEl.innerHTML = groups.map(function (g) {
      var rows = g.items.map(function (t) {
        var added = isSelected(t.id);
        var varHtml = t.variants ? '<span style="display:block;font-size:12px;color:var(--slate);margin-top:3px" class="tabular">' + escapeHtml(t.variants) + '</span>' : '';
        return (
          '<li class="menu-item">' +
            '<div><span class="menu-item__name">' + escapeHtml(t.name) + '</span>' +
            varHtml +
            '<span class="menu-item__meta tabular"><span>' + escapeHtml(t.duration) + '</span><span>·</span>' +
            '<a class="menu-item__book" href="' + C.FRESHA_URL + '" target="_blank" rel="noopener">Book ↗</a></span></div>' +
            '<span class="menu-item__price tabular">' + (t.from ? '<small>from</small>' : '') + formatRand(t.price) + '</span>' +
            '<button type="button" class="add-btn' + (added ? ' is-added' : '') + '" data-add-id="' + escapeHtml(t.id) + '" aria-pressed="' + (added ? 'true' : 'false') + '">' + (added ? '✓ Added' : '+ Add') + '</button>' +
          '</li>'
        );
      }).join('');

      return (
        '<div class="menu-group">' +
          '<div class="menu-group__head"><h3 class="menu-group__title">' + escapeHtml(g.title) + '</h3>' +
          '<span class="menu-group__count tabular">' + g.items.length + (g.items.length === 1 ? ' service' : ' services') + '</span></div>' +
          '<ul class="menu-items" role="list">' + rows + '</ul>' +
        '</div>'
      );
    }).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.searchQuery = searchInput.value;
      if (searchClear) searchClear.hidden = !state.searchQuery;
      if (state.searchQuery.trim() && state.activeCat !== 'all') selectMenuCategory('all');
      else renderMenuLedger();
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', function () {
      state.searchQuery = '';
      if (searchInput) { searchInput.value = ''; searchInput.focus(); }
      searchClear.hidden = true;
      renderMenuLedger();
    });
  }
  renderMenuLedger();

  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add-id]');
    if (addBtn) { toggleTreatment(addBtn.getAttribute('data-add-id')); return; }
    var remBtn = e.target.closest('[data-remove-id]');
    if (remBtn) { toggleTreatment(remBtn.getAttribute('data-remove-id')); return; }
    var jump = e.target.closest('[data-jump-cat]');
    if (jump) selectMenuCategory(jump.getAttribute('data-jump-cat'));
  });

  /* ========================================================================
     6. DRAWER & CONCIERGE MODALS
     ======================================================================== */
  var drawerBackdrop = $('#visit-drawer-backdrop'), conciergeBackdrop = $('#concierge-backdrop');
  function openModal(b) { if (!b) return; b.classList.add('is-open'); b.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
  function closeModal(b) { if (!b) return; b.classList.remove('is-open'); b.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }

  ['#nav-tray-btn', '#open-visit-drawer'].forEach(function (sel) {
    var el = $(sel); if (el) el.addEventListener('click', function () { openModal(drawerBackdrop); });
  });
  var closeDrawer = $('#close-visit-drawer');
  if (closeDrawer) closeDrawer.addEventListener('click', function () { closeModal(drawerBackdrop); });
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', function (e) { if (e.target === drawerBackdrop) closeModal(drawerBackdrop); });
  var clearBtn = $('#clear-visit-btn');
  if (clearBtn) clearBtn.addEventListener('click', function () { state.selectedIds = []; state.savedShade = null; syncVisitUI(); closeModal(drawerBackdrop); });

  function renderConciergeResult() {
    var el = $('#concierge-result'); if (!el) return;
    var rec = C.conciergeMatrix[state.conciergeTime + ':' + state.conciergeFocus] || C.conciergeMatrix['hour:glow'];
    var items = rec.ids.map(function (id) { return C.byId[id]; }).filter(Boolean);
    var totalPrice = items.reduce(function (s, t) { return s + t.price; }, 0);
    var totalMins = items.reduce(function (s, t) { return s + t.minutes; }, 0);
    var hasFrom = items.some(function (t) { return t.from; });

    el.innerHTML =
      '<p class="concierge-result__tag">Recommended Pairing · ' + escapeHtml(formatMinutes(totalMins)) + '</p>' +
      '<h3 class="concierge-result__title">' + escapeHtml(rec.title) + '</h3>' +
      '<p style="color:var(--ash);font-size:14.5px;margin-top:6px">' + escapeHtml(rec.note) + '</p>' +
      '<ul class="concierge-result__items" role="list">' +
        items.map(function (t) {
          return '<li><span>' + escapeHtml(t.name) + ' <small style="opacity:0.65">(' + escapeHtml(t.duration) + ')</small></span><strong class="tabular">' + (t.from ? 'from ' : '') + formatRand(t.price) + '</strong></li>';
        }).join('') +
      '</ul>' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<span style="font-size:11.5px;letter-spacing:0.16em;text-transform:uppercase;color:var(--ash)">Estimated Total</span>' +
        '<strong style="font-family:var(--f-serif);font-size:28px" class="tabular">' + (hasFrom ? 'from ' : '') + formatRand(totalPrice) + '</strong>' +
      '</div>' +
      '<div class="concierge-result__actions">' +
        '<button type="button" class="btn btn--white btn--sm" id="concierge-add-pairing"><span>Add Pairing to My Visit</span></button>' +
        '<a class="btn btn--outline-light btn--sm" href="' + C.FRESHA_URL + '" target="_blank" rel="noopener"><span>Book on Fresha</span></a>' +
      '</div>';

    var addPair = $('#concierge-add-pairing');
    if (addPair) addPair.addEventListener('click', function () { addMultipleTreatments(rec.ids); closeModal(conciergeBackdrop); openModal(drawerBackdrop); });
  }

  ['#open-concierge-hero', '#open-concierge-menu', '#open-concierge-foot'].forEach(function (sel) {
    var el = $(sel); if (el) el.addEventListener('click', function () { renderConciergeResult(); openModal(conciergeBackdrop); });
  });
  var closeConc = $('#close-concierge');
  if (closeConc) closeConc.addEventListener('click', function () { closeModal(conciergeBackdrop); });
  if (conciergeBackdrop) conciergeBackdrop.addEventListener('click', function (e) { if (e.target === conciergeBackdrop) closeModal(conciergeBackdrop); });

  var cTime = $('#concierge-time'), cFocus = $('#concierge-focus');
  if (cTime) cTime.addEventListener('click', function (e) {
    var o = e.target.closest('[data-time]'); if (!o) return;
    state.conciergeTime = o.getAttribute('data-time');
    $$('.concierge-opt', cTime).forEach(function (x) { x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); });
    renderConciergeResult();
  });
  if (cFocus) cFocus.addEventListener('click', function (e) {
    var o = e.target.closest('[data-focus]'); if (!o) return;
    state.conciergeFocus = o.getAttribute('data-focus');
    $$('.concierge-opt', cFocus).forEach(function (x) { x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); });
    renderConciergeResult();
  });

  /* ========================================================================
     7. REVIEWS RAIL, MOBILE OCCASION & COPY ADDRESS
     ======================================================================== */
  var rail = $('#review-rail'), railFill = $('#rail-progress-fill');
  var railPrev = $('#rail-prev'), railNext = $('#rail-next'), reviewFilters = $('#review-filters');

  function updateRail() {
    if (!rail) return;
    var max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    var p = max ? rail.scrollLeft / max : 1;
    if (railFill) railFill.style.transform = 'scaleX(' + (0.14 + 0.86 * p).toFixed(4) + ')';
    if (railPrev) railPrev.disabled = rail.scrollLeft < 4;
    if (railNext) railNext.disabled = rail.scrollLeft > max - 4;
  }

  if (rail) {
    rail.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail, { passive: true });
    updateRail();
    var stepRail = function (dir) {
      var card = $('.review-card:not([hidden])', rail);
      rail.scrollBy({ left: (card ? card.offsetWidth + 20 : 340) * dir, behavior: reduce ? 'auto' : 'smooth' });
    };
    if (railPrev) railPrev.addEventListener('click', function () { stepRail(-1); });
    if (railNext) railNext.addEventListener('click', function () { stepRail(1); });
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepRail(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepRail(-1); }
    });
    if (finePointer) {
      var down = false, sx = 0, sl = 0;
      rail.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('is-dragging');
      });
      window.addEventListener('pointermove', function (e) { if (down) rail.scrollLeft = sl - (e.clientX - sx); });
      window.addEventListener('pointerup', function () { if (down) { down = false; rail.classList.remove('is-dragging'); } });
    }
  }

  if (reviewFilters && rail) {
    reviewFilters.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]'); if (!btn) return;
      var f = btn.getAttribute('data-filter');
      $$('.filter-pill', reviewFilters).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      $$('.review-card', rail).forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-therapist') !== f; });
      rail.scrollTo({ left: 0, behavior: 'auto' });
      updateRail();
    });
  }

  var occPicker = $('#occasion-picker'), mobWa = $('#mobile-wa-btn');
  if (occPicker && mobWa) {
    occPicker.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-occasion]'); if (!chip) return;
      $$('.occasion-chip', occPicker).forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      mobWa.href = 'https://wa.me/' + C.WHATSAPP_NUM + '?text=' + encodeURIComponent('Hi The Beauty, I\'d like to enquire about a mobile visit for ' + chip.getAttribute('data-occasion') + '.');
    });
  }

  var copyBtn = $('#copy-addr-btn'), copyTxt = $('#copy-addr-text');
  if (copyBtn && copyTxt) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('230 Pretorius Street, Vorna Valley, Midrand, 1686').catch(function () {});
      }
      copyTxt.textContent = 'Copied to clipboard ✓';
      setTimeout(function () { copyTxt.textContent = 'Copy address'; }, 2000);
    });
  }

  /* ========================================================================
     8. HEADER SCROLL, MOBILE DRAWER, CURSOR & BULLETPROOF REVEALS
     ======================================================================== */
  var header = $('#site-header'), burger = $('#menu-burger'), mobileDrawer = $('#mobile-drawer');
  var progressBar = $('#scroll-progress-bar'), floatWa = $('#float-wa'), lastY = window.scrollY;

  function setDrawerOpen(open) {
    if (!burger || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && header) header.classList.remove('is-hidden');
  }
  if (burger && mobileDrawer) {
    burger.addEventListener('click', function () { setDrawerOpen(mobileDrawer.hidden); });
    $$('a', mobileDrawer).forEach(function (a) { a.addEventListener('click', function () { setDrawerOpen(false); }); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (mobileDrawer && !mobileDrawer.hidden) setDrawerOpen(false);
      if (drawerBackdrop && drawerBackdrop.classList.contains('is-open')) closeModal(drawerBackdrop);
      if (conciergeBackdrop && conciergeBackdrop.classList.contains('is-open')) closeModal(conciergeBackdrop);
    }
  });

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.transform = 'scaleX(' + Math.min(1, y / maxScroll).toFixed(4) + ')';
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      var open = mobileDrawer && !mobileDrawer.hidden;
      if (!open && y > 480 && y > lastY + 6) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 480) header.classList.remove('is-hidden');
    }
    if (floatWa) floatWa.classList.toggle('is-shown', y > window.innerHeight * 0.65);
    lastY = y;
  }, { passive: true });

  var navLinks = $$('.site-nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var secIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    navLinks.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) secIo.observe(t); });
  }

  $$('.btn').forEach(function (b) {
    b.addEventListener('pointerenter', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  if (finePointer && !reduce) {
    var cur = $('#cursor-ink'), curText = $('#cursor-text');
    if (cur && curText) {
      root.classList.add('has-cursor');
      var cx = -100, cy = -100, tx = -100, ty = -100;
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        cur.classList.add('is-active');
        tx = e.clientX; ty = e.clientY;
        var hit = e.target && e.target.closest ? e.target.closest('[data-cursor], a, button') : null;
        var label = hit ? hit.getAttribute('data-cursor') : null;
        cur.classList.toggle('is-label', !!label);
        cur.classList.toggle('is-link', !!hit && !label);
        cur.classList.toggle('is-hidden', !!(e.target && e.target.closest && e.target.closest('.map-frame')));
        if (label) curText.textContent = label;
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', function () { cur.classList.add('is-hidden'); });
      document.documentElement.addEventListener('pointerenter', function () { cur.classList.remove('is-hidden'); });
      (function tick() {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
        requestAnimationFrame(tick);
      })();
    }

    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  var footer = $('#site-footer'), wordmark = $('#footer-wordmark');
  if (footer && wordmark && finePointer && !reduce) {
    footer.addEventListener('pointermove', function (e) {
      var r = wordmark.getBoundingClientRect();
      wordmark.style.setProperty('--lx', (((e.clientX - r.left) / Math.max(r.width, 1)) * 100).toFixed(1) + '%');
      wordmark.style.setProperty('--ly', (((e.clientY - r.top) / Math.max(r.height, 1)) * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  var preloader = $('#preloader');
  function dismissPreloader() {
    if (preloader && !preloader.classList.contains('is-done')) {
      preloader.classList.add('is-done');
      setTimeout(function () { if (preloader) preloader.style.display = 'none'; }, 650);
    }
  }

  function setupReveals() {
    var els = $$('[data-reveal]');
    if (!els.length || reduce) return;
    function show(el) { el.classList.remove('is-pending'); el.classList.add('is-revealed'); }
    function sweep() {
      var cutoff = window.innerHeight * 1.04;
      els.forEach(function (el) { if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top <= cutoff) show(el); });
    }
    var initCut = window.innerHeight * 0.96;
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top > initCut) el.classList.add('is-pending');
      else el.classList.add('is-revealed');
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '60px 0px -24px 0px', threshold: 0.01 });
      els.forEach(function (el) { if (el.classList.contains('is-pending')) io.observe(el); });
    }
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('resize', sweep, { passive: true });
    sweep();
  }

  function setupCounter() {
    var counter = $('#review-counter');
    if (!counter || reduce) return;
    var target = parseInt(counter.getAttribute('data-target'), 10) || 725, ran = false;
    function run() {
      if (ran) return; ran = true;
      var G = window.gsap;
      if (G) {
        var o = { v: 0 };
        G.to(o, { v: target, duration: 1.5, ease: 'power2.out', onUpdate: function () { counter.textContent = String(Math.round(o.v)); } });
      } else counter.textContent = String(target);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.1 });
      io.observe(counter);
    } else run();
  }

  var started = false;
  function initMotion() {
    if (started) return;
    started = true;
    dismissPreloader();
    setupReveals();
    setupCounter();
    var G = window.gsap;
    if (!G || reduce) return;
    G.from('[data-hero-reveal]', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.05, clearProps: 'opacity,transform' });
    G.from('[data-hero-visual]', { y: 28, opacity: 0, scale: 0.97, duration: 1.05, ease: 'power3.out', delay: 0.12, clearProps: 'opacity,transform' });
  }

  syncVisitUI();
  if (document.readyState === 'complete') setTimeout(initMotion, 160);
  else { window.addEventListener('load', function () { setTimeout(initMotion, 160); }); setTimeout(initMotion, 1100); }
})();
