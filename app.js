(function () {
  'use strict';

  /* mobile nav */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!nav.classList.contains('open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { setMenu(false); }
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) { return; }
      if (!nav.contains(e.target) && !burger.contains(e.target)) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 719 && nav.classList.contains('open')) { setMenu(false); }
    });
  }

  /* reveal on scroll */
  var cards = [].slice.call(document.querySelectorAll('.card'));
  if ('IntersectionObserver' in window && cards.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var i = cards.indexOf(en.target);
        en.target.style.transitionDelay = Math.min((i % 3) * 70, 140) + 'ms';
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.classList.add('in'); });
  }

  /* gallery filters */
  var grid = document.getElementById('grid');
  if (grid) {
    var state = { script: '', cat: '', size: '' };
    var chips = [].slice.call(document.querySelectorAll('.chip[data-f]'));
    var sel = document.getElementById('fsize');
    var count = document.getElementById('fcount');
    var empty = document.getElementById('empty');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (!state.script || card.dataset.script === state.script) &&
                 (!state.cat || card.dataset.cat === state.cat) &&
                 (!state.size || card.dataset.size === state.size);
        card.hidden = !ok;
        if (ok) { shown++; card.style.transitionDelay = '0ms'; card.classList.add('in'); }
      });
      if (count) { count.textContent = shown + ' لوحة'; }
      if (empty) { empty.hidden = shown !== 0; }
      chips.forEach(function (c) {
        if (c.dataset.f === 'reset') { return; }
        c.setAttribute('aria-pressed', state[c.dataset.f] === c.dataset.v ? 'true' : 'false');
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.f;
        if (f === 'reset') { state = { script: '', cat: '', size: '' }; if (sel) { sel.value = ''; } }
        else { state[f] = (state[f] === chip.dataset.v) ? '' : chip.dataset.v; }
        apply();
      });
    });
    if (sel) { sel.addEventListener('change', function () { state.size = sel.value; apply(); }); }
    apply();
  }

  /* thumbnails on product page */
  var main = document.getElementById('pdpImg');
  var thumbs = [].slice.call(document.querySelectorAll('.pdp-thumbs button'));
  thumbs.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!main) { return; }
      main.src = b.dataset.src;
      thumbs.forEach(function (x) { x.setAttribute('aria-current', 'false'); });
      b.setAttribute('aria-current', 'true');
    });
    if (thumbs.length) { thumbs[0].setAttribute('aria-current', 'true'); }
  });

  /* lightbox */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbimg');
  var lbClose = document.getElementById('lbclose');
  var lastFocus = null;

  function openLb(src, alt) {
    if (!lb || !lbImg) { return; }
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = alt || '';
    lb.setAttribute('open', 'open');
    if (lbClose) { lbClose.focus(); }
  }
  function closeLb() {
    if (!lb) { return; }
    lb.removeAttribute('open');
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }
  var pdpMain = document.getElementById('pdpMain');
  if (pdpMain && main) {
    pdpMain.addEventListener('click', function () { openLb(main.src, main.alt); });
  }
  if (pdpMain && main) {
    pdpMain.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(main.src, main.alt); }
    });
  }
  if (lbClose) { lbClose.addEventListener('click', closeLb); }
  if (lb) {
    lb.addEventListener('click', function (e) { if (e.target === lb) { closeLb(); } });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.hasAttribute('open')) { closeLb(); }
    });
  }

  /* copy prepared message */
  var copy = document.querySelector('.copybtn');
  if (copy) {
    copy.addEventListener('click', function () {
      var msg = copy.dataset.msg || '';
      function done(ok) {
        copy.textContent = ok ? 'تم نسخ الرسالة — الصقها في إنستغرام' : 'انسخ الرسالة يدويًا: ' + msg;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = msg; document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        done(ok);
      }
    });
  }

  /* year */
  var yr = document.getElementById('yr');
  if (yr) { yr.textContent = String(new Date().getFullYear()); }
})();
