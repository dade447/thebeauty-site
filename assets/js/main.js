/* ==========================================================================
   THE BEAUTY MIDRAND — ATELIER INTERACTIVE ENGINE
   Hours · Visit Builder · Shade Studio · Searchable Menu · Concierge · GSAP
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
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h && m) return h + ' hr ' + m + ' min';
    if (h) return h + ' hr';
    return m + ' min';
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  /* Year */
  var yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ========================================================================
     1. LIVE OPENING HOURS (SAST — Africa/Johannesburg)
     ======================================================================== */
  var HOURS = { 0: null, 1: [8, 17], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 15] };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function getNowSAST() {
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Johannesburg',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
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
      var remaining = h[1] * 60 - now.m;
      if (remaining <= 45) {
        cls = 'is-soon';
        shortText = 'Closing ' + hh(h[1]);
        longText = 'Closing soon at ' + hh(h[1]) + ' today';
      } else {
        cls = 'is-open';
        shortText = 'Open till ' + hh(h[1]);
        longText = 'Open now until ' + hh(h[1]) + ' today';
      }
    } else if (h && now.m < h[0] * 60) {
      shortText = 'Opens ' + hh(h[0]);
      longText = 'Closed now · Opens today at ' + hh(h[0]);
    } else {
      for (var i = 1; i <= 7; i++) {
        var nextDay = (now.d + i) % 7;
        if (HOURS[nextDay]) {
          var whenShort = i === 1 ? 'tomorrow' : DAYS[nextDay].slice(0, 3);
          var whenLong = i === 1 ? 'tomorrow' : DAYS[nextDay];
          shortText = 'Opens ' + whenShort + ' ' + hh(HOURS[nextDay][0]);
          longText = 'Closed now · Opens ' + whenLong + ' at ' + hh(HOURS[nextDay][0]);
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
     2. VISIT BUILDER STATE (Shared Across Rituals, Menu, Atelier & Concierge)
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
    if (idx === -1) {
      state.selectedIds.push(id);
    } else if (!forceAdd) {
      state.selectedIds.splice(idx, 1);
    }
    syncVisitUI();
  }

  function addMultipleTreatments(ids) {
    ids.forEach(function (id) {
      if (C.byId[id] && state.selectedIds.indexOf(id) === -1) {
        state.selectedIds.push(id);
      }
    });
    syncVisitUI();
  }

  function syncVisitUI() {
    var count = state.selectedIds.length;
    var totalPrice = 0;
    var totalMinutes = 0;
    var hasFrom = false;

    state.selectedIds.forEach(function (id) {
      var t = C.byId[id];
      if (!t) return;
      totalPrice += t.price;
      totalMinutes += t.minutes;
      if (t.from) hasFrom = true;
    });

    var priceStr = (hasFrom ? 'from ' : '') + formatRand(totalPrice);
    var timeStr = formatMinutes(totalMinutes);

    // Update all + Add / Added buttons across the page
    $$('[data-add-id]').forEach(function (btn) {
      var added = isSelected(btn.getAttribute('data-add-id'));
      btn.classList.toggle('is-added', added);
      btn.setAttribute('aria-pressed', added ? 'true' : 'false');
      btn.textContent = added ? '✓ Added' : '+ Add';
    });

    // Header pill
    var navTrayBtn = $('#nav-tray-btn');
    var navTrayCount = $('#nav-tray-count');
    if (navTrayBtn && navTrayCount) {
      navTrayBtn.hidden = count === 0;
      navTrayCount.textContent = String(count);
    }

    // Floating Visit Bar
    var bar = $('#visit-bar');
    var barTitle = $('#visit-bar-title');
    var barMeta = $('#visit-bar-meta');
    if (bar && barTitle && barMeta) {
      bar.classList.toggle('is-visible', count > 0);
      barTitle.textContent = 'Your Visit · ' + count + (count === 1 ? ' treatment' : ' treatments');
      barMeta.textContent = timeStr + ' · ' + priceStr;
    }

    // Drawer contents
    var listEl = $('#drawer-list');
    var totalTimeEl = $('#drawer-total-time');
    var totalPriceEl = $('#drawer-total-price');
    var waLink = $('#drawer-wa-link');
    var shadeWrap = $('#drawer-shade-wrap');

    if (shadeWrap) {
      if (state.savedShade) {
        shadeWrap.hidden = false;
        shadeWrap.innerHTML =
          '<div class="drawer-shade-note">' +
            '<span class="drawer-shade-dot" style="background:' + escapeHtml(state.savedShade.hex) + '"></span>' +
            '<span>Saved Shade Studio look: <strong>' + escapeHtml(state.savedShade.name) + '</strong> (' +
              escapeHtml(state.savedShade.shape) + ', ' + escapeHtml(state.savedShade.finish) + ')</span>' +
          '</div>';
      } else {
        shadeWrap.hidden = true;
        shadeWrap.innerHTML = '';
      }
    }

    if (listEl) {
      if (count === 0) {
        listEl.innerHTML = '<p style="color:var(--text-dark-muted);padding:24px 0">No treatments selected yet. Tap <strong>+ Add</strong> on any treatment in the menu to build your visit.</p>';
      } else {
        listEl.innerHTML = state.selectedIds.map(function (id) {
          var t = C.byId[id];
          return (
            '<div class="drawer-item">' +
              '<div>' +
                '<p class="drawer-item__name">' + escapeHtml(t.name) + '</p>' +
                '<p class="drawer-item__sub tabular">' + escapeHtml(t.duration) + ' · ' + escapeHtml(t.group) + '</p>' +
              '</div>' +
              '<div class="drawer-item__right">' +
                '<span class="drawer-item__price tabular">' + (t.from ? '<small style="font-size:11px;font-family:var(--f-sans);color:var(--text-dark-muted)">from </small>' : '') + formatRand(t.price) + '</span>' +
                '<button type="button" class="drawer-item__remove" data-remove-id="' + escapeHtml(t.id) + '" aria-label="Remove ' + escapeHtml(t.name) + '">&times;</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (totalTimeEl) totalTimeEl.textContent = 'Approx. ' + timeStr;
    if (totalPriceEl) totalPriceEl.textContent = priceStr;

    if (waLink) {
      var lines = ['Hi The Beauty, I\'d love to book the following visit:'];
      state.selectedIds.forEach(function (id) {
        var t = C.byId[id];
        if (t) lines.push('• ' + t.name + ' (' + t.duration + ', ' + (t.from ? 'from ' : '') + formatRand(t.price) + ')');
      });
      if (state.savedShade) {
        lines.push('Gel colour preference: ' + state.savedShade.name + ' (' + state.savedShade.shape + ', ' + state.savedShade.finish + ')');
      }
      lines.push('Estimated total: ' + priceStr + ' · ' + timeStr);
      waLink.href = 'https://wa.me/' + C.WHATSAPP_NUM + '?text=' + encodeURIComponent(lines.join('\n'));
    }
  }

  /* ========================================================================
     3. RENDER RITUAL HIGHLIGHTS
     ======================================================================== */
  $$('[data-ritual-highlights]').forEach(function (ul) {
    var key = ul.getAttribute('data-ritual-highlights');
    var ids = C.ritualHighlights[key] || [];
    ul.innerHTML = ids.map(function (id) {
      var t = C.byId[id];
      if (!t) return '';
      return (
        '<li class="ritual-row">' +
          '<span class="ritual-row__name">' + escapeHtml(t.name) + '</span>' +
          '<span class="ritual-row__time tabular">' + escapeHtml(t.duration) + '</span>' +
          '<span class="ritual-row__price tabular">' + (t.from ? '<small>from</small>' : '') + formatRand(t.price) + '</span>' +
          '<button type="button" class="add-pill" data-add-id="' + escapeHtml(t.id) + '" aria-pressed="false">+ Add</button>' +
        '</li>'
      );
    }).join('');
  });

  /* ========================================================================
     4. INTERACTIVE GEL SHADE & FINISH ATELIER
     ======================================================================== */
  var atelierState = {
    shade: C.shades[0],
    finish: 'gloss',
    shape: 'almond'
  };

  var SHAPE_PATHS = {
    almond: 'M30 0 C48 14 60 44 60 76 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V76 C0 44 12 14 30 0 Z',
    square: 'M8 6 H52 A8 8 0 0 1 60 14 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V14 A8 8 0 0 1 8 6 Z',
    coffin: 'M14 4 H46 L60 66 V116 A12 12 0 0 1 48 128 H12 A12 12 0 0 1 0 116 V66 L14 4 Z'
  };
  var FINISH_LABELS = { gloss: 'High-Gloss', matte: 'Velvet Matte', chrome: 'Pearl Chrome' };
  var SHAPE_LABELS = { almond: 'Almond', square: 'Square', coffin: 'Coffin' };

  var shadeGrid = $('#shade-grid');
  var swatchSvg = $('#swatch-svg');
  var stageEl = $('#atelier-stage');

  function renderShadeAtelier() {
    if (!swatchSvg) return;
    var s = atelierState.shade;
    $('#grad-stop-0').setAttribute('stop-color', s.lo);
    $('#grad-stop-1').setAttribute('stop-color', s.hi);
    $('#grad-stop-2').setAttribute('stop-color', s.hex);

    swatchSvg.classList.toggle('is-french', !!s.french);
    swatchSvg.classList.remove('finish-gloss', 'finish-matte', 'finish-chrome');
    swatchSvg.classList.add('finish-' + atelierState.finish);

    var pathD = SHAPE_PATHS[atelierState.shape];
    $$('.nail-tip-body', swatchSvg).forEach(function (p) { p.setAttribute('d', pathD); });
    var clipPath = $('#nail-clip-path');
    if (clipPath) clipPath.setAttribute('d', pathD);

    var stageShadeLabel = $('#stage-shade-label');
    var stageSpecLabel = $('#stage-spec-label');
    var selectedNote = $('#selected-shade-note');
    if (stageShadeLabel) stageShadeLabel.textContent = s.name;
    if (stageSpecLabel) stageSpecLabel.textContent = SHAPE_LABELS[atelierState.shape] + ' · ' + FINISH_LABELS[atelierState.finish];
    if (selectedNote) selectedNote.textContent = s.note;

    var rec = C.byId[s.recId] || C.byId['hands-gel'];
    var recTitle = $('#atelier-rec-title');
    var recMeta = $('#atelier-rec-meta');
    if (rec && recTitle && recMeta) {
      recTitle.textContent = rec.name + ' · ' + s.name;
      recMeta.textContent = rec.duration + ' · ' + (rec.from ? 'from ' : '') + formatRand(rec.price) + ' · Shade saved to your visit';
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
      var id = btn.getAttribute('data-shade-id');
      var found = C.shades.filter(function (x) { return x.id === id; })[0];
      if (!found) return;
      atelierState.shade = found;
      $$('.shade-btn', shadeGrid).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      renderShadeAtelier();
    });
  }

  var finishControl = $('#finish-control');
  if (finishControl) {
    finishControl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-finish]');
      if (!btn) return;
      atelierState.finish = btn.getAttribute('data-finish');
      $$('button', finishControl).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      renderShadeAtelier();
    });
  }

  var shapeControl = $('#shape-control');
  if (shapeControl) {
    shapeControl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-shape]');
      if (!btn) return;
      atelierState.shape = btn.getAttribute('data-shape');
      $$('button', shapeControl).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      renderShadeAtelier();
    });
  }

  // Real-time interactive specular reflection following cursor across nail tips
  if (stageEl && swatchSvg && !reduce) {
    var glossRects = $$('.nail-tip-gloss', swatchSvg);
    var atelierRing = $('#atelier-ring');
    stageEl.addEventListener('pointermove', function (e) {
      var r = stageEl.getBoundingClientRect();
      var nx = (e.clientX - r.left) / Math.max(r.width, 1); // 0..1
      var ny = (e.clientY - r.top) / Math.max(r.height, 1);
      var gx = 4 + nx * 38;
      glossRects.forEach(function (rect) { rect.setAttribute('x', gx.toFixed(1)); });
      if (atelierRing) atelierRing.style.transform = 'rotate(' + ((nx - 0.5) * 28 + (ny - 0.5) * 14).toFixed(1) + 'deg)';
    });
  }

  var atelierAddBtn = $('#atelier-add-btn');
  if (atelierAddBtn) {
    atelierAddBtn.addEventListener('click', function () {
      var s = atelierState.shade;
      state.savedShade = {
        name: s.name,
        hex: s.hex,
        shape: SHAPE_LABELS[atelierState.shape],
        finish: FINISH_LABELS[atelierState.finish]
      };
      toggleTreatment(s.recId || 'hands-gel', true);
      var span = $('span', atelierAddBtn);
      if (span) {
        span.textContent = '✓ Saved to Your Visit';
        setTimeout(function () { span.textContent = 'Add Set to My Visit'; }, 1800);
      }
    });
  }
  renderShadeAtelier();

  /* ========================================================================
     5. FULL TREATMENT MENU (Category Tabs + Instant Search)
     ======================================================================== */
  var menuTabsEl = $('#menu-tabs');
  var menuLedgerEl = $('#menu-ledger');
  var searchInput = $('#menu-search-input');
  var searchClear = $('#menu-search-clear');
  var resultCountEl = $('#menu-result-count');

  function countForCat(catId) {
    if (catId === 'all') return C.treatments.length;
    return C.treatments.filter(function (t) { return t.cat === catId; }).length;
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
      if (!tab) return;
      selectMenuCategory(tab.getAttribute('data-cat'));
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
      var matchCat = state.activeCat === 'all' || t.cat === state.activeCat;
      if (!matchCat) return false;
      if (!q) return true;
      return (t.name + ' ' + t.group + ' ' + t.duration + ' ' + (t.variants || '') + ' r' + t.price).toLowerCase().indexOf(q) !== -1;
    });

    if (resultCountEl) {
      resultCountEl.textContent = filtered.length === C.treatments.length
        ? 'Showing all ' + filtered.length + ' treatments'
        : 'Showing ' + filtered.length + (filtered.length === 1 ? ' treatment' : ' treatments');
    }

    if (filtered.length === 0) {
      menuLedgerEl.innerHTML =
        '<div class="menu-empty">' +
          '<p>No treatments match “' + escapeHtml(state.searchQuery) + '”.</p>' +
          '<button type="button" class="btn btn--ink btn--sm" id="reset-menu-filter">Show all treatments</button>' +
        '</div>';
      var resetBtn = $('#reset-menu-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.searchQuery = '';
          if (searchInput) searchInput.value = '';
          if (searchClear) searchClear.hidden = true;
          selectMenuCategory('all');
        });
      }
      return;
    }

    // Group treatments preserving catalog order
    var groups = [];
    var groupMap = {};
    filtered.forEach(function (t) {
      if (!groupMap[t.group]) {
        groupMap[t.group] = { title: t.group, items: [] };
        groups.push(groupMap[t.group]);
      }
      groupMap[t.group].items.push(t);
    });

    menuLedgerEl.innerHTML = groups.map(function (g) {
      var rows = g.items.map(function (t) {
        var added = isSelected(t.id);
        var varHtml = t.variants ? '<span style="display:block;font-size:12px;color:var(--text-dark-muted);margin-top:3px" class="tabular">' + escapeHtml(t.variants) + '</span>' : '';
        return (
          '<li class="menu-item">' +
            '<div class="menu-item__info">' +
              '<span class="menu-item__name">' + escapeHtml(t.name) + '</span>' +
              varHtml +
              '<span class="menu-item__meta tabular">' +
                '<span>' + escapeHtml(t.duration) + '</span>' +
                '<span>·</span>' +
                '<a class="menu-item__book" href="' + C.FRESHA_URL + '" target="_blank" rel="noopener">Book ↗</a>' +
              '</span>' +
            '</div>' +
            '<span class="menu-item__price tabular">' + (t.from ? '<small>from</small>' : '') + formatRand(t.price) + '</span>' +
            '<button type="button" class="add-pill' + (added ? ' is-added' : '') + '" data-add-id="' + escapeHtml(t.id) + '" aria-pressed="' + (added ? 'true' : 'false') + '">' + (added ? '✓ Added' : '+ Add') + '</button>' +
          '</li>'
        );
      }).join('');

      return (
        '<div class="menu-group">' +
          '<div class="menu-group__head">' +
            '<h3 class="menu-group__title">' + escapeHtml(g.title) + '</h3>' +
            '<span class="menu-group__sub tabular">' + g.items.length + (g.items.length === 1 ? ' ritual' : ' rituals') + '</span>' +
          '</div>' +
          '<ul class="menu-items" role="list">' + rows + '</ul>' +
        '</div>'
      );
    }).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.searchQuery = searchInput.value;
      if (searchClear) searchClear.hidden = !state.searchQuery;
      if (state.searchQuery.trim() && state.activeCat !== 'all') {
        state.activeCat = 'all';
        $$('.menu-tab', menuTabsEl).forEach(function (t) {
          t.setAttribute('aria-selected', t.getAttribute('data-cat') === 'all' ? 'true' : 'false');
        });
      }
      renderMenuLedger();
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

  // Delegated click handler for + Add and Remove buttons everywhere
  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add-id]');
    if (addBtn) {
      toggleTreatment(addBtn.getAttribute('data-add-id'));
      return;
    }
    var remBtn = e.target.closest('[data-remove-id]');
    if (remBtn) {
      toggleTreatment(remBtn.getAttribute('data-remove-id'));
      return;
    }
    var jump = e.target.closest('[data-jump-cat]');
    if (jump) {
      selectMenuCategory(jump.getAttribute('data-jump-cat'));
    }
  });

  /* ========================================================================
     6. VISIT DRAWER & RITUAL CONCIERGE MODALS
     ======================================================================== */
  var drawerBackdrop = $('#visit-drawer-backdrop');
  var conciergeBackdrop = $('#concierge-backdrop');

  function openModal(backdrop) {
    if (!backdrop) return;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(backdrop) {
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  ['#nav-tray-btn', '#open-visit-drawer'].forEach(function (sel) {
    var el = $(sel);
    if (el) el.addEventListener('click', function () { openModal(drawerBackdrop); });
  });
  var closeDrawerBtn = $('#close-visit-drawer');
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', function () { closeModal(drawerBackdrop); });
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', function (e) {
      if (e.target === drawerBackdrop) closeModal(drawerBackdrop);
    });
  }
  var clearVisitBtn = $('#clear-visit-btn');
  if (clearVisitBtn) {
    clearVisitBtn.addEventListener('click', function () {
      state.selectedIds = [];
      state.savedShade = null;
      syncVisitUI();
      closeModal(drawerBackdrop);
    });
  }

  // Concierge modal
  function renderConciergeResult() {
    var resEl = $('#concierge-result');
    if (!resEl) return;
    var key = state.conciergeTime + ':' + state.conciergeFocus;
    var rec = C.conciergeMatrix[key] || C.conciergeMatrix['hour:glow'];
    var items = rec.ids.map(function (id) { return C.byId[id]; }).filter(Boolean);
    var totalPrice = items.reduce(function (s, t) { return s + t.price; }, 0);
    var totalMins = items.reduce(function (s, t) { return s + t.minutes; }, 0);
    var hasFrom = items.some(function (t) { return t.from; });

    resEl.innerHTML =
      '<p class="concierge-result__tag">Recommended Pairing · ' + escapeHtml(formatMinutes(totalMins)) + '</p>' +
      '<h3 class="concierge-result__title">' + escapeHtml(rec.title) + '</h3>' +
      '<p style="color:var(--text-light-muted);font-size:14.5px;margin-top:6px">' + escapeHtml(rec.note) + '</p>' +
      '<ul class="concierge-result__items" role="list">' +
        items.map(function (t) {
          return '<li><span>' + escapeHtml(t.name) + ' <small style="opacity:0.65">(' + escapeHtml(t.duration) + ')</small></span><strong class="tabular">' + (t.from ? 'from ' : '') + formatRand(t.price) + '</strong></li>';
        }).join('') +
      '</ul>' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<span style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:var(--text-light-muted)">Estimated Total</span>' +
        '<strong style="font-family:var(--f-serif);font-size:28px;color:var(--gold-hi)" class="tabular">' + (hasFrom ? 'from ' : '') + formatRand(totalPrice) + '</strong>' +
      '</div>' +
      '<div class="concierge-result__actions">' +
        '<button type="button" class="btn btn--gold btn--sm" id="concierge-add-pairing"><span>Add Pairing to My Visit</span></button>' +
        '<a class="btn btn--ghost btn--sm" href="' + C.FRESHA_URL + '" target="_blank" rel="noopener"><span>Book on Fresha</span></a>' +
      '</div>';

    var addPairBtn = $('#concierge-add-pairing');
    if (addPairBtn) {
      addPairBtn.addEventListener('click', function () {
        addMultipleTreatments(rec.ids);
        closeModal(conciergeBackdrop);
        openModal(drawerBackdrop);
      });
    }
  }

  ['#open-concierge-hero', '#open-concierge-menu', '#open-concierge-foot'].forEach(function (sel) {
    var el = $(sel);
    if (el) el.addEventListener('click', function () { renderConciergeResult(); openModal(conciergeBackdrop); });
  });
  var closeConciergeBtn = $('#close-concierge');
  if (closeConciergeBtn) closeConciergeBtn.addEventListener('click', function () { closeModal(conciergeBackdrop); });
  if (conciergeBackdrop) {
    conciergeBackdrop.addEventListener('click', function (e) {
      if (e.target === conciergeBackdrop) closeModal(conciergeBackdrop);
    });
  }

  var cTime = $('#concierge-time');
  if (cTime) {
    cTime.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-time]');
      if (!opt) return;
      state.conciergeTime = opt.getAttribute('data-time');
      $$('.concierge-opt', cTime).forEach(function (b) { b.setAttribute('aria-pressed', b === opt ? 'true' : 'false'); });
      renderConciergeResult();
    });
  }
  var cFocus = $('#concierge-focus');
  if (cFocus) {
    cFocus.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-focus]');
      if (!opt) return;
      state.conciergeFocus = opt.getAttribute('data-focus');
      $$('.concierge-opt', cFocus).forEach(function (b) { b.setAttribute('aria-pressed', b === opt ? 'true' : 'false'); });
      renderConciergeResult();
    });
  }

  /* ========================================================================
     7. REVIEWS RAIL (Filterable + Draggable + Keyboard + Progress)
     ======================================================================== */
  var rail = $('#review-rail');
  var railFill = $('#rail-progress-fill');
  var railPrev = $('#rail-prev');
  var railNext = $('#rail-next');
  var reviewFilters = $('#review-filters');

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

    function stepRail(dir) {
      var card = $('.review-card:not([hidden])', rail);
      var delta = (card ? card.offsetWidth + 20 : 340) * dir;
      rail.scrollBy({ left: delta, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (railPrev) railPrev.addEventListener('click', function () { stepRail(-1); });
    if (railNext) railNext.addEventListener('click', function () { stepRail(1); });
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepRail(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepRail(-1); }
    });

    if (finePointer) {
      var down = false, startX = 0, startLeft = 0;
      rail.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true; startX = e.clientX; startLeft = rail.scrollLeft;
        rail.classList.add('is-dragging');
      });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        rail.scrollLeft = startLeft - (e.clientX - startX);
      });
      window.addEventListener('pointerup', function () {
        if (!down) return;
        down = false; rail.classList.remove('is-dragging');
      });
    }
  }

  if (reviewFilters && rail) {
    reviewFilters.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      $$('.filter-pill', reviewFilters).forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      $$('.review-card', rail).forEach(function (card) {
        var who = card.getAttribute('data-therapist');
        card.hidden = f !== 'all' && who !== f;
      });
      rail.scrollTo({ left: 0, behavior: 'auto' });
      updateRail();
    });
  }

  /* ========================================================================
     8. MOBILE OCCASION PICKER & COPY ADDRESS MICRO-INTERACTION
     ======================================================================== */
  var occasionPicker = $('#occasion-picker');
  var mobileWaBtn = $('#mobile-wa-btn');
  if (occasionPicker && mobileWaBtn) {
    occasionPicker.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-occasion]');
      if (!chip) return;
      $$('.occasion-chip', occasionPicker).forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      var occ = chip.getAttribute('data-occasion');
      var msg = 'Hi The Beauty, I\'d like to enquire about a mobile visit for ' + occ + '.';
      mobileWaBtn.href = 'https://wa.me/' + C.WHATSAPP_NUM + '?text=' + encodeURIComponent(msg);
    });
  }

  var copyBtn = $('#copy-addr-btn');
  var copyText = $('#copy-addr-text');
  if (copyBtn && copyText) {
    copyBtn.addEventListener('click', function () {
      var addr = '230 Pretorius Street, Vorna Valley, Midrand, 1686';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).catch(function () {});
      }
      copyText.textContent = 'Copied to clipboard ✓';
      setTimeout(function () { copyText.textContent = 'Copy address'; }, 2000);
    });
  }

  /* ========================================================================
     9. HEADER SCROLL, MOBILE DRAWER & KEYBOARD ESC
     ======================================================================== */
  var header = $('#site-header');
  var burger = $('#menu-burger');
  var mobileDrawer = $('#mobile-drawer');
  var progressBar = $('#scroll-progress-bar');
  var floatWa = $('#float-wa');
  var lastScrollY = window.scrollY;

  function setDrawerOpen(open) {
    if (!burger || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && header) header.classList.remove('is-hidden');
  }

  if (burger && mobileDrawer) {
    burger.addEventListener('click', function () {
      setDrawerOpen(mobileDrawer.hidden);
    });
    $$('a', mobileDrawer).forEach(function (a) {
      a.addEventListener('click', function () { setDrawerOpen(false); });
    });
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
      header.classList.toggle('is-scrolled', y > 28);
      var drawerOpen = mobileDrawer && !mobileDrawer.hidden;
      if (!drawerOpen && y > 480 && y > lastScrollY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastScrollY - 4 || y <= 480) {
        header.classList.remove('is-hidden');
      }
    }
    if (floatWa) floatWa.classList.toggle('is-shown', y > window.innerHeight * 0.65);
    lastScrollY = y;
  }, { passive: true });

  /* Active nav highlight via IntersectionObserver */
  var navLinks = $$('.site-nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var secObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var target = $(a.getAttribute('href'));
      if (target) secObserver.observe(target);
    });
  }

  /* ========================================================================
     10. MICRO-INTERACTIONS: RADIAL BUTTON SHEEN, MAGNETIC PULL, CURSOR AURA
     ======================================================================== */
  $$('.btn').forEach(function (b) {
    b.addEventListener('pointerenter', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  if (finePointer && !reduce) {
    var aura = $('#cursor-aura');
    var auraLabel = $('#cursor-label');
    if (aura && auraLabel) {
      root.classList.add('has-cursor');
      var cx = -100, cy = -100, tx = -100, ty = -100;
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        aura.classList.add('is-active');
        tx = e.clientX; ty = e.clientY;
        var hit = e.target && e.target.closest ? e.target.closest('[data-cursor], a, button') : null;
        var label = hit ? hit.getAttribute('data-cursor') : null;
        aura.classList.toggle('is-label', !!label);
        aura.classList.toggle('is-link', !!hit && !label);
        aura.classList.toggle('is-hidden', !!(e.target && e.target.closest && e.target.closest('.map-frame')));
        if (label) auraLabel.textContent = label;
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', function () { aura.classList.add('is-hidden'); });
      document.documentElement.addEventListener('pointerenter', function () { aura.classList.remove('is-hidden'); });

      (function tickCursor() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        aura.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
        requestAnimationFrame(tickCursor);
      })();
    }

    // Magnetic button pull
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) * 0.18;
        var dy = (e.clientY - r.top - r.height / 2) * 0.24;
        el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = '';
      });
    });
  }

  // Interactive champagne light across footer wordmark
  var footer = $('#site-footer');
  var wordmark = $('#footer-wordmark');
  if (footer && wordmark && finePointer && !reduce) {
    footer.addEventListener('pointermove', function (e) {
      var r = wordmark.getBoundingClientRect();
      var lx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 100;
      var ly = ((e.clientY - r.top) / Math.max(r.height, 1)) * 100;
      wordmark.style.setProperty('--lx', lx.toFixed(1) + '%');
      wordmark.style.setProperty('--ly', ly.toFixed(1) + '%');
    }, { passive: true });
  }

  /* ========================================================================
     11. PRELOADER, BULLETPROOF SCROLL REVEALS & GSAP CHOREOGRAPHY
     ======================================================================== */
  var preloader = $('#preloader');
  function dismissPreloader() {
    if (preloader && !preloader.classList.contains('is-done')) {
      preloader.classList.add('is-done');
      setTimeout(function () { if (preloader) preloader.style.display = 'none'; }, 700);
    }
  }

  function setupScrollReveals() {
    var reveals = $$('[data-reveal]');
    if (!reveals.length || reduce) return;

    function revealEl(el) {
      el.classList.remove('is-pending');
      el.classList.add('is-revealed');
    }

    function sweepVisible() {
      var cutoff = window.innerHeight * 1.04;
      reveals.forEach(function (el) {
        if (el.classList.contains('is-revealed')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= cutoff) revealEl(el);
      });
    }

    // Mark only below-the-fold elements pending
    var initialCutoff = window.innerHeight * 0.96;
    reveals.forEach(function (el) {
      if (el.getBoundingClientRect().top > initialCutoff) {
        el.classList.add('is-pending');
      } else {
        el.classList.add('is-revealed');
      }
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealEl(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '60px 0px -24px 0px', threshold: 0.01 });
      reveals.forEach(function (el) {
        if (el.classList.contains('is-pending')) io.observe(el);
      });
    }

    window.addEventListener('scroll', sweepVisible, { passive: true });
    window.addEventListener('resize', sweepVisible, { passive: true });
    sweepVisible();
  }

  function setupReviewCounter() {
    var counter = $('#review-counter');
    if (!counter || reduce) return;
    var target = parseInt(counter.getAttribute('data-target'), 10) || 725;
    var started = false;
    function run() {
      if (started) return;
      started = true;
      var G = window.gsap;
      if (G) {
        var obj = { val: 0 };
        G.to(obj, {
          val: target, duration: 1.6, ease: 'power2.out',
          onUpdate: function () { counter.textContent = String(Math.round(obj.val)); }
        });
      } else {
        counter.textContent = String(target);
      }
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { run(); io.disconnect(); }
      }, { threshold: 0.1 });
      io.observe(counter);
    } else {
      run();
    }
  }

  var motionStarted = false;
  function initMotion() {
    if (motionStarted) return;
    motionStarted = true;
    dismissPreloader();
    setupScrollReveals();
    setupReviewCounter();

    var G = window.gsap;
    if (!G || reduce) return;
    if (window.ScrollTrigger) G.registerPlugin(window.ScrollTrigger);

    // Hero entrance choreography
    G.from('[data-hero-reveal]', {
      y: 26, opacity: 0, duration: 0.95, ease: 'power3.out', stagger: 0.08, delay: 0.06, clearProps: 'opacity,transform'
    });
    G.from('[data-hero-visual]', {
      y: 30, opacity: 0, scale: 0.97, duration: 1.1, ease: 'power3.out', delay: 0.12, clearProps: 'opacity,transform'
    });

    if (!window.ScrollTrigger) return;

    // Subtle parallax on ritual editorial photography
    $$('[data-parallax-img] img').forEach(function (img) {
      G.fromTo(img, { yPercent: -4 }, {
        yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    var mobileBg = $('[data-parallax-bg]');
    if (mobileBg) {
      G.fromTo(mobileBg, { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: '.mobile-banner', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  }

  syncVisitUI();
  if (document.readyState === 'complete') {
    setTimeout(initMotion, 180);
  } else {
    window.addEventListener('load', function () { setTimeout(initMotion, 180); });
    setTimeout(initMotion, 1200);
  }
})();
