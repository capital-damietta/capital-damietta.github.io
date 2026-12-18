/* CAPITAL — progressive enhancement only.
   Nothing on this page depends on this file: without JS every unit is
   visible, every link works, and no element is hidden. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  /* ---- header state on scroll ---- */
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var onScroll = function () {
      hdr.classList.toggle('is-scrolled', window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- reveal on scroll (CSS only hides when .js-anim is present) ---- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (revealables.length && 'IntersectionObserver' in window) {
    root.classList.add('js-anim');
    var show = function (el) { el.classList.add('in'); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revealables.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { show(el); }
      else { io.observe(el); }
    });
    /* safety net: never leave content invisible */
    window.setTimeout(function () { revealables.forEach(show); }, 4000);
  }

  /* ---- unit filters: everything shows by default ---- */
  var chips = document.querySelector('.chips');
  var currentCards = function () {
    var scope = document.querySelector('.area-panel.is-active') || document;
    return Array.prototype.slice.call(scope.querySelectorAll('.grid > .card'));
  };
  var cards = currentCards();
  var countEl = document.querySelector('.chips-count');
  if (chips && cards.length) {
    var buttons = Array.prototype.slice.call(chips.querySelectorAll('.chip'));
    var apply = function (kind) {
      var cards = currentCards();
      var shown = 0;
      cards.forEach(function (card) {
        var match = kind === 'all' || card.getAttribute('data-kind') === kind;
        card.hidden = !match;
        if (match) { shown++; }
      });
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === kind));
      });
      if (countEl) {
        countEl.textContent = kind === 'all'
          ? 'كل الوحدات (' + shown + ')'
          : 'بيظهر ' + shown + ' من ' + cards.length;
      }
    };
    chips.hidden = false;
    chips.addEventListener('click', function (event) {
      var btn = event.target.closest('.chip');
      if (!btn) { return; }
      apply(btn.getAttribute('data-filter'));
    });
    apply('all');
  }


  /* ---- lead form: compose a WhatsApp message from the fields ---- */
  var LEAD_FORM = document.getElementById('lead');
  var showOffline = function (form) {
    if (!form) { return; }
    var note = form.querySelector('.form-offline');
    if (!note) {
      note = document.createElement('p');
      note.className = 'form-offline';
      note.setAttribute('role', 'status');
      (form.querySelector('.lead-foot') || form).appendChild(note);
    }
    note.textContent = 'إنت مش متصل بالنت دلوقتي، فمش هينفع نفتح واتساب. البيانات اللي كتبتها لسه هنا، جرّب تاني أول ما النت يرجع، أو اتصل على 0109 287 5781.';
  };
  var lead = LEAD_FORM;
  if (lead) {
    lead.addEventListener('submit', function (event) {
      if (!navigator.onLine) { event.preventDefault(); showOffline(lead); return; }
      var nameEl = document.getElementById('lead-name');
      var phoneEl = document.getElementById('lead-phone');
      var wantEl = lead.querySelector('input[name="want"]:checked');
      var name = (nameEl && nameEl.value || '').trim();
      var phone = (phoneEl && phoneEl.value || '').replace(/[^0-9+]/g, '');
      var want = wantEl ? wantEl.value : '';
      if (name.length < 2 || phone.replace(/\D/g, '').length < 10) { return; }
      event.preventDefault();
      var areaEl = document.getElementById('lead-area');
      var budgetEl = document.getElementById('lead-budget');
      var area = areaEl ? areaEl.value : '';
      var budget = budgetEl ? budgetEl.value : '';
      var text = 'السلام عليكم Ehab Taha،\n'
        + 'أنا ' + name + '.\n'
        + 'مهتم بـ: ' + want + '.\n'
        + (area ? 'المنطقة: ' + area + '.\n' : '')
        + (budget ? 'الميزانية: ' + budget + '.\n' : '')
        + 'رقمي: ' + phone + '\n'
        + '(من موقع CAPITAL)';
      window.open('https://wa.me/201092875781?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }


  /* ---- viewing request: compose a WhatsApp message from the fields ---- */
  var viewing = document.getElementById('viewing');
  if (viewing) {
    viewing.addEventListener('submit', function (event) {
      if (!navigator.onLine) { event.preventDefault(); showOffline(viewing); return; }
      var nameEl = document.getElementById('view-name');
      var phoneEl = document.getElementById('view-phone');
      var areaEl = document.getElementById('view-area');
      var dayPick = viewing.querySelector('input[name="day"]:checked');
      var slotEl = document.getElementById('view-slot');
      var name = (nameEl && nameEl.value || '').trim();
      var phone = (phoneEl && phoneEl.value || '').replace(/[^0-9+]/g, '');
      if (name.length < 2 || phone.replace(/\D/g, '').length < 10) { return; }
      var area = areaEl ? areaEl.value : '';
      var slot = slotEl ? slotEl.value : '';
      var day = '';
      if (dayPick) {
        var offset = parseInt(dayPick.value, 10) || 0;
        var when = new Date();
        when.setDate(when.getDate() + offset);
        try {
          day = when.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
        } catch (e) {
          day = when.getDate() + '/' + (when.getMonth() + 1) + '/' + when.getFullYear();
        }
      }
      event.preventDefault();
      var text = 'السلام عليكم Ehab Taha،\n'
        + 'عايز أحجز معاينة.\n'
        + 'أنا ' + name + '.\n'
        + 'رقمي: ' + phone + '\n'
        + (area ? 'المنطقة: ' + area + '.\n' : '')
        + (day ? 'اليوم: ' + day + '.\n' : '')
        + (slot ? 'الفترة: ' + slot + '.\n' : '')
        + '(من موقع CAPITAL)';
      window.open('https://wa.me/201092875781?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---- area switcher ---- */
  var areaTabs = Array.prototype.slice.call(document.querySelectorAll('.area-tab'));
  var areaPanels = Array.prototype.slice.call(document.querySelectorAll('.area-panel'));
  var selectArea = function (name) {
    areaTabs.forEach(function (tab) {
      var on = tab.getAttribute('data-area') === name;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    areaPanels.forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-area') === name);
    });
    var all = document.querySelector('.chips [data-filter="all"]');
    if (all) { all.click(); }
    var panel = document.querySelector('.area-panel.is-active');
    var chipsBar = document.querySelector('.chips');
    if (chipsBar) {
      chipsBar.hidden = !(panel && panel.querySelectorAll('.card').length);
    }
  };
  if (areaTabs.length) {
    areaTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectArea(tab.getAttribute('data-area')); });
      tab.addEventListener('keydown', function (event) {
        var i = areaTabs.indexOf(tab);
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          var next = areaTabs[(i + (event.key === 'ArrowRight' ? 1 : -1) + areaTabs.length) % areaTabs.length];
          next.focus(); selectArea(next.getAttribute('data-area'));
        }
      });
    });
    var startArea = 'damietta';
    var damiettaPanel = document.querySelector('.area-panel[data-area="damietta"]');
    if (damiettaPanel && !damiettaPanel.querySelector('.card')) {
      var firstWithCards = areaPanels.filter(function (p) { return p.querySelector('.card'); })[0];
      if (firstWithCards) { startArea = firstWithCards.getAttribute('data-area'); }
    }
    selectArea(startArea);
    /* a link to a unit in another area opens that area first */
    var revealAreaForHash = function () {
      var id = window.location.hash.slice(1);
      if (!id) { return; }
      var el = document.getElementById(id);
      if (!el) { return; }
      var panel = el.closest ? el.closest('.area-panel') : null;
      if (panel && !panel.classList.contains('is-active')) {
        selectArea(panel.getAttribute('data-area'));
        el.scrollIntoView({ block: 'center' });
      }
    };
    revealAreaForHash();
    window.addEventListener('hashchange', revealAreaForHash);
  }


  /* ---- installment calculator (pure arithmetic, no invented rate) ---- */
  var calcForm = document.getElementById('calc-form');
  if (calcForm) {
    var fmt = function (n) {
      if (!isFinite(n)) { return '—'; }
      return Math.round(n).toLocaleString('en-US');
    };
    var readNum = function (id, fallback) {
      var el = document.getElementById(id);
      var v = el ? parseFloat(el.value) : NaN;
      return isFinite(v) ? v : fallback;
    };
    var recalc = function () {
      var price = Math.max(0, readNum('calc-price', 0));
      var downPct = Math.min(100, Math.max(0, readNum('calc-down', 0)));
      var years = Math.max(1, readNum('calc-years', 1));
      var rate = Math.max(0, readNum('calc-rate', 0));
      var down = price * downPct / 100;
      var financed = price - down;
      var months = Math.round(years * 12);
      var total = financed * (1 + (rate / 100) * years);
      var monthly = months > 0 ? total / months : 0;
      var set = function (id, v) { var el = document.getElementById(id); if (el) { el.textContent = v; } };
      set('calc-monthly', fmt(monthly));
      set('calc-down-amount', fmt(down));
      set('calc-financed', fmt(financed));
      set('calc-total', fmt(total));
      set('calc-count', String(months));
    };
    calcForm.addEventListener('input', recalc);
    calcForm.addEventListener('submit', function (e) { e.preventDefault(); recalc(); });
    recalc();
  }

  /* ---- per-unit link ---- */
  var copyUnit = function (btn) {
    var fixed = btn.getAttribute('data-copy-url');
    if (fixed) {
      var copyFixed = function () { return fixed; };
    }
    var id = btn.getAttribute('data-copy');
    if (!id && !fixed) { return; }
    var url = fixed || (window.location.origin + window.location.pathname.replace(/[^/]*$/, '') + id + '.html');
    var done = function () {
      var label = btn.querySelector('.copy-txt');
      if (!label) { return; }
      var original = label.textContent;
      btn.classList.add('done');
      label.textContent = 'تم النسخ';
      window.setTimeout(function () {
        btn.classList.remove('done');
        label.textContent = original;
      }, 2200);
    };
    var fallback = function () {
      var field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { document.execCommand('copy'); done(); } catch (e) { window.prompt('رابط الوحدة', url); }
      document.body.removeChild(field);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  };
  Array.prototype.forEach.call(document.querySelectorAll('.copy-btn'), function (btn) {
    btn.addEventListener('click', function () { copyUnit(btn); });
  });

  /* ---- highlight the unit a link points at ---- */
  var markTarget = function () {
    var id = window.location.hash.slice(1);
    if (!id) { return; }
    var el = document.getElementById(id);
    if (!el || !el.classList.contains('card')) { return; }
    el.classList.add('is-target');
    window.setTimeout(function () { el.classList.remove('is-target'); }, 4200);
  };
  window.addEventListener('hashchange', markTarget);
  markTarget();
})();

/* installable app */
/* offline: a small strip so nobody wonders why WhatsApp does not open */
(function () {
  var strip = null;
  var build = function () {
    if (strip) { return strip; }
    strip = document.createElement('p');
    strip.className = 'offline-strip';
    strip.setAttribute('role', 'status');
    strip.innerHTML = 'إنت مش متصل بالنت. الصفحة شغالة عادي، لكن الواتساب والإرسال محتاجين نت.';
    document.body.appendChild(strip);
    return strip;
  };
  var sync = function () {
    if (navigator.onLine) { if (strip) { strip.remove(); strip = null; } }
    else { build(); }
  };
  addEventListener('online', sync);
  addEventListener('offline', sync);
  if (document.readyState === 'loading') { addEventListener('DOMContentLoaded', sync); } else { sync(); }
})();

/* installable app + offline shell */
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  addEventListener('load',function(){
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(function(reg){
      reg.update().catch(function(){});
    }).catch(function(){});
  });
}

/* install-app strip */
(function () {
  var bar = document.getElementById('install-bar');
  if (!bar) { return; }
  var text = document.getElementById('install-text');
  var go = document.getElementById('install-go');
  var close = document.getElementById('install-close');
  var KEY = 'capital-install-dismissed';
  try { if (localStorage.getItem(KEY) === '1') { return; } } catch (e) {}
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true;
  if (standalone) { return; }

  var dismissed = false;
  var dismiss = function () {
    dismissed = true;
    bar.hidden = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  };
  close.addEventListener('click', dismiss);
  window.addEventListener('appinstalled', dismiss);

  var deferred = null;
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome/.test(ua);

  var show = function () { if (!dismissed) { bar.hidden = false; } };

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferred = event;
    show();
  });

  if (isIOS) {
    text.textContent = isSafari
      ? 'ثبّت تطبيق CAPITAL: اضغط زر المشاركة فوق، وبعدين «إضافة إلى الشاشة الرئيسية».'
      : 'ثبّت تطبيق CAPITAL: افتح الموقع في سفاري، وبعدين «إضافة إلى الشاشة الرئيسية».';
    go.textContent = 'تمام';
    go.addEventListener('click', dismiss);
    show();
  }

  go.addEventListener('click', function () {
    if (!deferred) { return; }
    var prompt = deferred;
    deferred = null;
    prompt.prompt();
    if (prompt.userChoice && prompt.userChoice.then) {
      prompt.userChoice.then(function () { bar.hidden = true; }, function () {});
    } else {
      bar.hidden = true;
    }
  });
})();
