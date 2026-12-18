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
  var cards = Array.prototype.slice.call(document.querySelectorAll('.grid > .card'));
  var countEl = document.querySelector('.chips-count');
  if (chips && cards.length) {
    var buttons = Array.prototype.slice.call(chips.querySelectorAll('.chip'));
    var apply = function (kind) {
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
  var lead = document.getElementById('lead');
  if (lead) {
    lead.addEventListener('submit', function (event) {
      var nameEl = document.getElementById('lead-name');
      var phoneEl = document.getElementById('lead-phone');
      var wantEl = lead.querySelector('input[name="want"]:checked');
      var name = (nameEl && nameEl.value || '').trim();
      var phone = (phoneEl && phoneEl.value || '').replace(/[^0-9+]/g, '');
      var want = wantEl ? wantEl.value : '';
      if (name.length < 2 || phone.replace(/\D/g, '').length < 10) { return; }
      event.preventDefault();
      var text = 'السلام عليكم Ehab Taha،\n'
        + 'أنا ' + name + '.\n'
        + 'مهتم بـ: ' + want + '.\n'
        + 'رقمي: ' + phone + '\n'
        + '(من موقع CAPITAL)';
      window.open('https://wa.me/201092875781?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---- per-unit link ---- */
  var copyUnit = function (btn) {
    var id = btn.getAttribute('data-copy');
    if (!id) { return; }
    var url = window.location.origin + window.location.pathname + '#' + id;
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
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})});
}
