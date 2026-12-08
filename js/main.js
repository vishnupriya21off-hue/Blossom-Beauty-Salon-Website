/* ==========================================================================
   Blossom Beauty Salon — Core Vanilla JS
   Intro Curtain, Sticky Header, Mobile Drawer, IST Hours, FAQ, Booking & Lightbox
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Intro Curtain ---------- */
  function initIntroCurtain() {
    var curtain = document.getElementById('intro-curtain');
    if (!curtain) return;

    var alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem('blossom_intro_seen') === '1';
    } catch (e) {
      alreadyPlayed = false;
    }

    if (prefersReduced || alreadyPlayed) {
      curtain.classList.add('is-done');
      document.documentElement.classList.remove('intro-play');
      return;
    }

    document.documentElement.classList.add('intro-play');

    function openCurtain() {
      if (curtain.classList.contains('is-open')) return;
      curtain.classList.add('is-open');
      document.documentElement.classList.remove('intro-play');
      try {
        sessionStorage.setItem('blossom_intro_seen', '1');
      } catch (e) {}
      window.setTimeout(function () {
        curtain.classList.add('is-done');
      }, 1300);
    }

    curtain.addEventListener('click', openCurtain);
    window.setTimeout(openCurtain, 550);
  }

  /* ---------- 2. Sticky Header Scroll State ---------- */
  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
      if (window.scrollY > 24) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ---------- 3. Mobile Drawer Navigation ---------- */
  function initMobileDrawer() {
    var drawer = document.getElementById('mobile-drawer');
    var openers = document.querySelectorAll('[data-drawer-open]');
    var closers = document.querySelectorAll('[data-drawer-close]');
    if (!drawer || !openers.length) return;

    var lastFocused = null;

    function openDrawer() {
      lastFocused = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(function () {
        drawer.classList.add('is-open');
      });
      document.body.style.overflow = 'hidden';
      openers.forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'true');
      });
      var closeBtn = drawer.querySelector('[data-drawer-close]');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
      openers.forEach(function (btn) {
        btn.setAttribute('aria-expanded', 'false');
      });
      window.setTimeout(function () {
        drawer.hidden = true;
        if (lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus();
        }
      }, 260);
    }

    openers.forEach(function (btn) {
      btn.addEventListener('click', openDrawer);
    });

    closers.forEach(function (btn) {
      btn.addEventListener('click', closeDrawer);
    });

    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) closeDrawer();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer();
      }
    });
  }

  /* ---------- 4. Live IST Salon Hours Status ---------- */
  function initSalonStatus() {
    var badges = document.querySelectorAll('[data-salon-status]');
    if (!badges.length) return;

    try {
      var now = new Date();
      var formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      });
      var parts = formatter.formatToParts(now);
      var map = {};
      parts.forEach(function (p) {
        map[p.type] = p.value;
      });
      var day = map.weekday;
      var hour = parseInt(map.hour, 10);
      var minute = parseInt(map.minute, 10);
      var mins = hour * 60 + minute;

      var isSunday = day === 'Sun';
      var isOpen = !isSunday && mins >= 600 && mins < 1110; // 10:00 AM to 6:30 PM IST

      badges.forEach(function (el) {
        if (isOpen) {
          el.setAttribute('data-state', 'open');
          el.textContent = 'Open Now · 10:00 AM – 6:30 PM';
        } else if (isSunday) {
          el.setAttribute('data-state', 'appt');
          el.textContent = 'Sunday · Bridal & Special Appointments Only';
        } else {
          el.setAttribute('data-state', 'closed');
          el.textContent = 'Mon–Sat · 10:00 AM – 6:30 PM';
        }
      });
    } catch (e) {
      // Fallback already present in HTML text
    }
  }

  /* ---------- 5. FAQ Accordion ---------- */
  function initFaqAccordion() {
    var items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    items.forEach(function (item) {
      var btn = item.querySelector('.faq-q');
      if (!btn) return;

      btn.addEventListener('click', function () {
        var isOpen = item.getAttribute('data-open') === 'true';
        items.forEach(function (other) {
          other.setAttribute('data-open', 'false');
          var otherBtn = other.querySelector('.faq-q');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.setAttribute('data-open', 'true');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ---------- 6. WhatsApp Booking Modal & Inline Contact Form ---------- */
  function buildWhatsAppUrl(data) {
    var lines = [
      'Hello Blossom Beauty Salon,',
      'I would like to request an appointment.',
      '',
      'Name: ' + (data.name || ''),
      'Phone: ' + (data.phone || ''),
      'Service: ' + (data.service || 'General Beauty Service'),
      'Visit Type: ' + (data.locationType || 'Salon Visit (Poovanthuruthu)')
    ];
    if (data.date) lines.push('Preferred Date: ' + data.date);
    if (data.time) lines.push('Preferred Time: ' + data.time);
    if (data.notes) lines.push('Notes: ' + data.notes);
    return 'https://wa.me/919495684418?text=' + encodeURIComponent(lines.join('\n'));
  }

  function initBookingModal() {
    var modal = document.getElementById('booking-modal');
    var openers = document.querySelectorAll('[data-open-booking]');
    if (!modal) return;

    var form = modal.querySelector('#modal-booking-form');
    var serviceSelect = modal.querySelector('#modal-service');
    var statusBox = modal.querySelector('#modal-booking-status');
    var closers = modal.querySelectorAll('[data-close-modal]');
    var lastFocused = null;

    function openModal(presetService) {
      lastFocused = document.activeElement;
      if (presetService && serviceSelect) {
        for (var i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].value === presetService || serviceSelect.options[i].text === presetService) {
            serviceSelect.selectedIndex = i;
            break;
          }
        }
      }
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.innerHTML = '';
      }
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      var firstInput = modal.querySelector('input, select');
      if (firstInput) firstInput.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    openers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = btn.getAttribute('data-service') || '';
        openModal(preset);
      });
    });

    closers.forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {
          name: (form.querySelector('#modal-name').value || '').trim(),
          phone: (form.querySelector('#modal-phone').value || '').trim(),
          service: form.querySelector('#modal-service').value,
          locationType: form.querySelector('#modal-visit-type').value,
          date: form.querySelector('#modal-date').value,
          time: form.querySelector('#modal-time').value,
          notes: (form.querySelector('#modal-notes').value || '').trim()
        };

        if (!data.name || !data.phone) {
          if (statusBox) {
            statusBox.hidden = false;
            statusBox.textContent = 'Please enter your name and phone number before continuing.';
          }
          return;
        }

        var url = buildWhatsAppUrl(data);
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.innerHTML =
            'Your appointment request is ready. <a href="' +
            url +
            '" target="_blank" rel="noopener noreferrer" class="form-status-link">Open WhatsApp (+91 9495684418)</a> to send your booking details.';
        }
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // Inline Contact Page Form (if present)
    var pageForm = document.getElementById('contact-booking-form');
    if (pageForm) {
      pageForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var status = document.getElementById('contact-form-status');
        var data = {
          name: (pageForm.querySelector('#contact-name').value || '').trim(),
          phone: (pageForm.querySelector('#contact-phone').value || '').trim(),
          service: pageForm.querySelector('#contact-service').value,
          locationType: pageForm.querySelector('#contact-visit-type').value,
          date: pageForm.querySelector('#contact-date').value,
          time: pageForm.querySelector('#contact-time').value,
          notes: (pageForm.querySelector('#contact-notes').value || '').trim()
        };

        if (!data.name || !data.phone) {
          if (status) {
            status.hidden = false;
            status.textContent = 'Please enter your name and phone number to prepare your WhatsApp message.';
          }
          return;
        }

        var url = buildWhatsAppUrl(data);
        if (status) {
          status.hidden = false;
          status.innerHTML =
            'Booking details prepared for WhatsApp. <a href="' +
            url +
            '" target="_blank" rel="noopener noreferrer" class="form-status-link">Tap here if WhatsApp did not open automatically</a>.';
        }
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }

  /* ---------- 7. Full-Screen Photo Lightbox Viewer ---------- */
  function initPhotoViewer() {
    var viewer = document.getElementById('photo-viewer');
    if (!viewer) return;

    var imgEl = viewer.querySelector('#viewer-img');
    var countEl = viewer.querySelector('#viewer-count');
    var catEl = viewer.querySelector('#viewer-cat');
    var capEl = viewer.querySelector('#viewer-caption');
    var thumbsEl = viewer.querySelector('#viewer-thumbs');
    var prevBtn = viewer.querySelector('#viewer-prev');
    var nextBtn = viewer.querySelector('#viewer-next');
    var closeBtn = viewer.querySelector('#viewer-close');
    var bookingBtn = viewer.querySelector('.viewer-bottom [data-open-booking]');
    var bookingBtn = viewer.querySelector('.viewer-bottom [data-open-booking]');

    var items = [];
    var currentIndex = 0;
    var lastFocus = null;

    function renderSlide(idx) {
      if (!items.length) return;
      currentIndex = (idx + items.length) % items.length;
      var item = items[currentIndex];
      imgEl.src = item.src;
      imgEl.alt = item.caption;
      catEl.textContent = item.category;
      capEl.textContent = item.caption;
      var num = currentIndex + 1 < 10 ? '0' + (currentIndex + 1) : String(currentIndex + 1);
      var tot = items.length < 10 ? '0' + items.length : String(items.length);
      countEl.textContent = num + ' / ' + tot;

      var thumbButtons = thumbsEl.querySelectorAll('.viewer-thumb');
      thumbButtons.forEach(function (tb, i) {
        tb.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
        if (i === currentIndex) {
          tb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    }

    function openViewer(groupName, startSrc) {
    if (bookingBtn) bookingBtn.textContent = groupName === 'products' ? 'Book Treatment' : 'Book Similar Look'; 
    if (bookingBtn) bookingBtn.textContent = groupName === 'products' ? 'Book Treatment' : 'Book Similar Look';
      var nodes = document.querySelectorAll('[data-lightbox-group="' + groupName + '"]');
      var seen = {};
      items = [];
      nodes.forEach(function (node) {
        if (node.hidden) return;
        var src = node.getAttribute('data-src');
        if (!src || seen[src]) return;
        seen[src] = true;
        items.push({
          src: src,
          caption: node.getAttribute('data-caption') || '',
          category: node.getAttribute('data-category') || 'Blossom Beauty Salon'
        });
      });

      if (!items.length) return;

      var startIdx = 0;
      for (var i = 0; i < items.length; i++) {
        if (items[i].src === startSrc) {
          startIdx = i;
          break;
        }
      }

      thumbsEl.innerHTML = '';
      items.forEach(function (it, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'viewer-thumb';
        btn.setAttribute('aria-label', 'View ' + it.caption);
        btn.innerHTML = '<img src="' + it.src + '" alt="" loading="lazy">';
        btn.addEventListener('click', function () {
          renderSlide(i);
        });
        thumbsEl.appendChild(btn);
      });

      lastFocus = document.activeElement;
      viewer.hidden = false;
      document.body.style.overflow = 'hidden';
      renderSlide(startIdx);
      if (closeBtn) closeBtn.focus();
    }

    function closeViewer() {
      viewer.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lightbox-group]');
      if (!trigger) return;
      openViewer(trigger.getAttribute('data-lightbox-group'), trigger.getAttribute('data-src'));
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { renderSlide(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderSlide(currentIndex + 1); });
    if (closeBtn) closeBtn.addEventListener('click', closeViewer);

    viewer.addEventListener('click', function (e) {
      if (e.target === viewer || e.target.classList.contains('viewer-stage')) {
        closeViewer();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (viewer.hidden) return;
      if (e.key === 'Escape') closeViewer();
      if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initIntroCurtain();
    initHeaderScroll();
    initMobileDrawer();
    initSalonStatus();
    initFaqAccordion();
    initBookingModal();
    initPhotoViewer();
  });
})();
