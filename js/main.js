(function () {
  'use strict';

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    nav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Sticky header shadow on scroll
  var header = document.getElementById('site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Active nav link highlighting
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  // Call-to-book modal: shows once per browser session, a few seconds in
  var modal = document.getElementById('call-modal');
  var modalClose = document.getElementById('call-modal-close');
  if (modal) {
    var MODAL_KEY = 's102-call-modal';
    var closeModal = function () {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    };
    var openModal = function () {
      // If storage is unavailable we can't limit it to once, so never show
      try {
        if (sessionStorage.getItem(MODAL_KEY)) return;
        sessionStorage.setItem(MODAL_KEY, '1');
      } catch (err) {
        return;
      }
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    };
    setTimeout(openModal, 4000);

    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('show')) closeModal();
    });
  }

  // Phone-call tracking: booking is by phone only, so tel: clicks are the
  // key conversion. Fire-and-forget; never blocks the call itself.
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (!link || typeof gtag !== 'function') return;
    var where = 'page';
    var section;
    if (link.closest('#call-modal')) where = 'call_modal';
    else if (link.classList.contains('mobile-call-fab')) where = 'mobile_fab';
    else if (link.closest('.site-header')) where = 'header';
    else if (link.closest('footer')) where = 'footer';
    else if ((section = link.closest('section[id]'))) where = section.id;
    try {
      gtag('event', 'phone_call_click', { link_location: where, page_path: location.pathname });
    } catch (err) { /* never block the call */ }
  });

  // Reveal-on-scroll animation
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in-view'); });
    }
  }
})();
