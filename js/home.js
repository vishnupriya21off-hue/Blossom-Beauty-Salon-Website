/* ==========================================================================
   Blossom Beauty Salon — Interactive Sections JS
   Hero Slideshow, Sticky Walkthrough, Pricing Tabs, Products Rail, Marquee Gallery
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Hero Crossfade Slideshow ---------- */
  function initHeroSlideshow() {
    var slides = document.querySelectorAll('.hero-slide');
    if (slides.length < 2 || prefersReduced) return;

    var idx = 0;
    window.setInterval(function () {
      slides[idx].classList.remove('is-on');
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add('is-on');
    }, 6200);
  }

  /* ---------- 2. Sticky Scroll Walkthrough (3 Chapters) ---------- */
  function initWalkthrough() {
    var sec = document.getElementById('about-walkthrough');
    if (!sec || prefersReduced) return;

    var layers = sec.querySelectorAll('.wt-layer');
    var caps = sec.querySelectorAll('.wt-cap');
    var dots = sec.querySelectorAll('.wt-step-dot');
    var flash = sec.querySelector('.wt-flash');
    var hint = sec.querySelector('.wt-hint');
    var count = layers.length;
    if (!count) return;

    var ticking = false;

    function update() {
      ticking = false;
      var rect = sec.getBoundingClientRect();
      var totalScrollable = sec.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      var progress = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      var exact = progress * (count - 1);
      var activeIdx = Math.round(exact);

      // Compute subtle warm flash near transition midpoints (0.5 and 1.5)
      var distMid = Math.min(Math.abs(exact - 0.5), Math.abs(exact - 1.5));
      if (flash) {
        var flashOpacity = distMid < 0.14 ? (1 - distMid / 0.14) * 0.35 : 0;
        flash.style.opacity = flashOpacity.toFixed(3);
      }

      layers.forEach(function (layer, i) {
        var opacity = Math.max(0, 1 - Math.abs(exact - i) * 1.45);
        layer.style.opacity = opacity.toFixed(3);
        var inner = layer.querySelector('.wt-media');
        if (inner) {
          var scale = 1 + Math.abs(exact - i) * 0.05;
          inner.style.transform = 'scale(' + scale.toFixed(4) + ')';
        }
      });

      caps.forEach(function (cap, i) {
        var opacity = Math.max(0, 1 - Math.abs(exact - i) * 1.85);
        cap.style.opacity = opacity.toFixed(3);
        var ty = (exact - i) * -18;
        cap.style.transform = 'translateY(' + ty.toFixed(1) + 'px)';
      });

      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === activeIdx);
      });

      if (hint) {
        hint.style.opacity = progress > 0.85 ? '0' : '1';
      }
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- 3. Pricing Category Tabs (ARIA Keyboard + Click) ---------- */
  function initPricingTabs() {
    var tablist = document.querySelector('.pricing-tabs[role="tablist"]');
    if (!tablist) return;

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) {
      return document.getElementById(t.getAttribute('aria-controls'));
    });

    function activateTab(idx, focusIt) {
      tabs.forEach(function (tab, i) {
        var selected = i === idx;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        if (panels[i]) {
          panels[i].hidden = !selected;
        }
      });
      if (focusIt) tabs[idx].focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        activateTab(i, false);
      });

      tab.addEventListener('keydown', function (e) {
        var next = i;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;

        e.preventDefault();
        activateTab(next, true);
      });
    });
  }

  /* ---------- 4. Products Used Rail, Filter & Progress Bar ---------- */
  function initProductsRail() {
    var rail = document.getElementById('products-rail');
    var filterBar = document.getElementById('product-filters');
    var countEl = document.getElementById('products-count');
    var totalEl = document.getElementById('products-total');
    var barEl = document.getElementById('products-bar');
    var prevBtn = document.getElementById('products-prev');
    var nextBtn = document.getElementById('products-next');

    // Filter chips work both on home rail and on dedicated products grid
    var grid = document.getElementById('products-grid');
    if (filterBar) {
      var chips = filterBar.querySelectorAll('.filter-chip');
      var container = rail || grid;
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var cat = chip.getAttribute('data-filter');
          chips.forEach(function (c) {
            c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
          });

          if (container) {
            var cards = container.querySelectorAll('[data-category]');
            var visibleCount = 0;
            cards.forEach(function (card) {
              var match = cat === 'all' || card.getAttribute('data-category') === cat;
              card.hidden = !match;
              if (match) visibleCount++;
            });
            if (rail) {
              rail.scrollTo({ left: 0, behavior: 'smooth' });
              updateProgress(visibleCount);
            }
          }
        });
      });
    }

    if (!rail) return;

    function getVisibleCards() {
      return Array.prototype.slice.call(rail.children).filter(function (c) {
        return !c.hidden;
      });
    }

    function updateProgress(forcedTotal) {
      var cards = getVisibleCards();
      var total = typeof forcedTotal === 'number' ? forcedTotal : cards.length;
      if (totalEl) totalEl.textContent = ' / ' + (total < 10 ? '0' + total : total);

      var maxScroll = rail.scrollWidth - rail.clientWidth;
      var ratio = maxScroll > 2 ? rail.scrollLeft / maxScroll : 0;
      var currentIdx = Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));

      if (countEl) countEl.textContent = currentIdx < 10 ? '0' + currentIdx : String(currentIdx);
      if (barEl) {
        var fill = total > 0 ? Math.max(1 / total, ratio * (1 - 1 / total) + 1 / total) : 1;
        barEl.style.setProperty('--p', fill.toFixed(3));
      }
      if (prevBtn) prevBtn.disabled = rail.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = rail.scrollLeft >= maxScroll - 4;
    }

    rail.addEventListener('scroll', function () {
      updateProgress();
    }, { passive: true });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        rail.scrollBy({ left: -Math.max(280, rail.clientWidth * 0.72), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        rail.scrollBy({ left: Math.max(280, rail.clientWidth * 0.72), behavior: 'smooth' });
      });
    }

    window.addEventListener('resize', function () {
      updateProgress();
    });

    updateProgress();
  }

  /* ---------- 5. Dual-Row Continuous Marquee Gallery ---------- */
  function initMarqueeGallery() {
    var rows = document.querySelectorAll('.marquee-row');
    var pauseBtn = document.getElementById('gallery-pause');
    if (!rows.length) return;

    var isPaused = prefersReduced;
    var rowStates = [];

    rows.forEach(function (row, idx) {
      var track = row.querySelector('.marquee-track');
      if (!track) return;

      // Clone initial tiles once so seamless wrapping works at all widths
      var originalChildren = Array.prototype.slice.call(track.children);
      originalChildren.forEach(function (child) {
        var clone = child.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });

      var state = {
        row: row,
        track: track,
        speed: idx % 2 === 0 ? -0.45 : 0.42,
        x: idx % 2 === 0 ? 0 : -400,
        dragging: false,
        startX: 0,
        dragMoved: false
      };

      row.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        state.dragging = true;
        state.dragMoved = false;
        state.startX = e.clientX;
        row.classList.add('is-grabbing');
      });

      window.addEventListener('pointermove', function (e) {
        if (!state.dragging) return;
        var dx = e.clientX - state.startX;
        if (Math.abs(dx) > 4) state.dragMoved = true;
        state.startX = e.clientX;
        state.x += dx;
      });

      window.addEventListener('pointerup', function () {
        if (!state.dragging) return;
        state.dragging = false;
        row.classList.remove('is-grabbing');
      });

      // Prevent opening lightbox when user just dragged the marquee
      row.addEventListener(
        'click',
        function (e) {
          if (state.dragMoved) {
            e.preventDefault();
            e.stopPropagation();
            state.dragMoved = false;
          }
        },
        true
      );

      rowStates.push(state);
    });

    if (pauseBtn) {
      if (isPaused) {
        pauseBtn.setAttribute('aria-pressed', 'true');
        pauseBtn.textContent = 'Resume Gallery';
      }
      pauseBtn.addEventListener('click', function () {
        isPaused = !isPaused;
        pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
        pauseBtn.textContent = isPaused ? 'Resume Gallery' : 'Pause Motion';
      });
    }

    function tick() {
      rowStates.forEach(function (s) {
        var halfWidth = s.track.scrollWidth / 2;
        if (halfWidth <= 0) return;

        if (!isPaused && !s.dragging && !s.row.matches(':hover')) {
          s.x += s.speed;
        }

        if (s.x <= -halfWidth) s.x += halfWidth;
        if (s.x > 0) s.x -= halfWidth;

        s.track.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px, 0, 0)';
      });
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ---------- 6. Gallery Grid Page Filter (if present) ---------- */
  function initGalleryGridFilter() {
    var filterBar = document.getElementById('gallery-filters');
    var grid = document.getElementById('gallery-grid');
    if (!filterBar || !grid) return;

    var chips = filterBar.querySelectorAll('.filter-chip');
    var cards = grid.querySelectorAll('[data-category]');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-filter');
        chips.forEach(function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        cards.forEach(function (card) {
          var match = cat === 'all' || card.getAttribute('data-category') === cat;
          card.hidden = !match;
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeroSlideshow();
    initWalkthrough();
    initPricingTabs();
    initProductsRail();
    initMarqueeGallery();
    initGalleryGridFilter();
  });
})();
