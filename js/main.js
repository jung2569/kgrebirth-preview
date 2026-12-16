/* KG REBIRTH preview — interactions */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;

  /* ---------- mobile menu ---------- */
  var burger = doc.querySelector('.burger');
  var mm = doc.querySelector('.mobile-menu');
  if (burger && mm) {
    burger.addEventListener('click', function () {
      var open = body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mm.querySelectorAll('.mm-group > button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var g = btn.parentNode;
        var on = g.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) {
        body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- header shadow ---------- */
  var hdr = doc.querySelector('.site-header');
  if (hdr) {
    var onScroll = function () {
      if (window.scrollY > 8) hdr.classList.add('is-scrolled');
      else hdr.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- reveal ---------- */
  var rv = [].slice.call(doc.querySelectorAll('.rv'));
  if (rv.length) {
    if (!('IntersectionObserver' in window)) {
      rv.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      rv.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- video: play/pause + lazy ---------- */
  doc.querySelectorAll('[data-video]').forEach(function (wrap) {
    var v = wrap.querySelector('video');
    var btn = wrap.querySelector('.play-pause');
    if (!v) return;
    var setState = function () {
      if (!btn) return;
      btn.setAttribute('aria-label', v.paused ? '재생' : '일시정지');
      btn.innerHTML = v.paused
        ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
    };
    var tryPlay = function () {
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: keep poster */ });
    };
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { tryPlay(); } else if (!v.paused) { v.pause(); }
        });
      }, { threshold: 0.2 });
      vio.observe(v);
    } else { tryPlay(); }
    if (btn) {
      btn.addEventListener('click', function () {
        if (v.paused) tryPlay(); else v.pause();
      });
    }
    v.addEventListener('play', setState);
    v.addEventListener('pause', setState);
    setState();
  });

  /* ---------- product gallery ---------- */
  doc.querySelectorAll('[data-gal]').forEach(function (gal) {
    var main = gal.querySelector('.pd-main img');
    var thumbs = gal.querySelectorAll('.pd-thumbs button');
    if (!main || !thumbs.length) return;
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        var img = t.querySelector('img');
        if (!img) return;
        main.src = img.getAttribute('data-full') || img.src;
        main.alt = img.alt;
        thumbs.forEach(function (x) { x.classList.remove('is-on'); });
        t.classList.add('is-on');
      });
    });
  });

  /* ---------- certification filter ---------- */
  var filterBar = doc.querySelector('[data-filters]');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var key = chip.getAttribute('data-filter');
      filterBar.querySelectorAll('.chip').forEach(function (c) {
        c.classList.toggle('is-on', c === chip);
      });
      doc.querySelectorAll('[data-cert]').forEach(function (el) {
        var g = el.getAttribute('data-cat');
        el.style.display = (key === 'all' || g === key) ? '' : 'none';
      });
      doc.querySelectorAll('[data-cat-block]').forEach(function (blk) {
        var vis = [].slice.call(blk.querySelectorAll('[data-cert]')).some(function (el) {
          return el.style.display !== 'none';
        });
        blk.style.display = vis ? '' : 'none';
      });
    });
  }

  /* ---------- lightbox ---------- */
  var lb = doc.getElementById('lightbox');
  if (lb) {
    var stage = lb.querySelector('.lb-stage img');
    var titleEl = lb.querySelector('.lb-title');
    var countEl = lb.querySelector('.lb-count');
    var items = [];
    var idx = 0;

    var render = function () {
      var it = items[idx];
      if (!it) return;
      stage.src = it.full;
      stage.alt = it.label || '';
      if (titleEl) titleEl.textContent = it.label || '';
      if (countEl) countEl.textContent = (idx + 1) + ' / ' + items.length + (it.title ? ' · ' + it.title : '');
    };
    var open = function (list, i) {
      items = list; idx = i;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      body.style.overflow = 'hidden';
      render();
      lb.querySelector('.lb-close').focus();
    };
    var close = function () {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      body.style.overflow = '';
    };
    var go = function (d) {
      if (!items.length) return;
      idx = (idx + d + items.length) % items.length;
      render();
    };

    doc.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lb-index]');
      if (!trigger) return;
      var group = trigger.getAttribute('data-lb-group') || 'main';
      var list = (window.KG_LB && window.KG_LB[group]) || [];
      if (!list.length) return;
      e.preventDefault();
      lb.classList.toggle('lb--zoom', group === 'detail');
      open(list, parseInt(trigger.getAttribute('data-lb-index'), 10) || 0);
    });

    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.prev').addEventListener('click', function () { go(-1); });
    lb.querySelector('.next').addEventListener('click', function () { go(1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb-stage')) close();
    });
    doc.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    var sx = 0;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 48) go(dx > 0 ? -1 : 1);
    });
  }

  /* ---------- tabs ---------- */
  doc.querySelectorAll('[data-tabs]').forEach(function (root) {
    var btns = root.querySelectorAll('[data-tab-btn]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-tab-btn');
        btns.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
        root.querySelectorAll('[data-tab-panel]').forEach(function (p) {
          p.hidden = p.getAttribute('data-tab-panel') !== k;
        });
      });
    });
  });
})();
