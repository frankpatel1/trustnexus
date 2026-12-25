/**
 * Synnax AI-Native Motion & Visual Engine
 * Adds top scroll progress, flowing 3D-style gradient hero ribbon,
 * staggered scroll reveals, and cursor-reactive card spotlights across all pages.
 */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Top Scroll Progress Bar
  function initScrollProgress() {
    if (document.querySelector('.sx-scroll-progress')) return;
    var barWrap = document.createElement('div');
    barWrap.className = 'sx-scroll-progress';
    barWrap.setAttribute('aria-hidden', 'true');
    var bar = document.createElement('div');
    bar.className = 'sx-scroll-progress-bar';
    barWrap.appendChild(bar);
    document.body.appendChild(barWrap);

    var ticking = false;
    function updateBar() {
      ticking = false;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = pct.toFixed(2) + '%';
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateBar);
      }
    }, { passive: true });
    updateBar();
  }

  // 2. Synnax Flowing Gradient Ribbon in Hero Sections
  function initHeroRibbon() {
    var hero = document.querySelector(
      '.home-hero, .hero-section, .leader-hero-section, .overview-hero, .legal-hero-section, .contact-hero-section, .solutions-hub-hero, .solution-hero-banner, .page-hero-section'
    );
    if (!hero || hero.querySelector('.sx-ribbon-backdrop')) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'sx-ribbon-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    var gradId = 'sxRibbonGrad-' + Math.floor(Math.random() * 10000);
    var glowId = 'sxRibbonGlow-' + Math.floor(Math.random() * 10000);

    backdrop.innerHTML =
      '<svg class="sx-ribbon-svg" viewBox="0 0 900 680" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '  <defs>' +
      '    <linearGradient id="' + gradId + '" x1="80" y1="620" x2="820" y2="80" gradientUnits="userSpaceOnUse">' +
      '      <stop offset="0%" stop-color="#FF5E3A" stop-opacity="0.06" />' +
      '      <stop offset="28%" stop-color="#FF5E3A" stop-opacity="0.55" />' +
      '      <stop offset="56%" stop-color="#FF3B6B" stop-opacity="0.62" />' +
      '      <stop offset="82%" stop-color="#F59E0B" stop-opacity="0.5" />' +
      '      <stop offset="100%" stop-color="#2563EB" stop-opacity="0.18" />' +
      '    </linearGradient>' +
      '    <filter id="' + glowId + '" x="-20%" y="-20%" width="140%" height="140%">' +
      '      <feGaussianBlur stdDeviation="24" result="blur" />' +
      '      <feComposite in="SourceGraphic" in2="blur" operator="over" />' +
      '    </filter>' +
      '  </defs>' +
      '  <path d="M90 610 C 170 430, 290 120, 505 145 C 690 166, 725 415, 845 595" ' +
      '        stroke="url(#' + gradId + ')" stroke-width="64" stroke-linecap="round" filter="url(#' + glowId + ')" />' +
      '  <path d="M125 625 C 215 445, 325 160, 515 178 C 675 194, 705 425, 820 605" ' +
      '        stroke="rgba(255,255,255,0.35)" stroke-width="10" stroke-linecap="round" />' +
      '</svg>';

    hero.insertBefore(backdrop, hero.firstChild);

    // Ensure subpage hero elements also get smooth staggered entrance
    if (!prefersReduced) {
      var heroTargets = hero.querySelectorAll('h1, .hero-title, .hero-lead, .hero-actions, .hero-eyebrow, .tech-badge');
      heroTargets.forEach(function (el, idx) {
        if (!el.classList.contains('hero-entrance')) {
          el.style.setProperty('--hero-delay', Math.min(idx * 65, 260) + 'ms');
          el.classList.add('hero-entrance');
        }
      });
    }
  }

  // 3. Scroll-Triggered Staggered Reveals
  function initScrollReveals() {
    var selector = [
      '.tn-section-header',
      '.pillar-card',
      '.pillar-item',
      '.number-card',
      '.number-stat-card',
      '.hero-split-metrics',
      '.contact-hero-card',
      '.tn-timeline-item',
      '.tn-industry-card',
      '.oem-cloud-cell',
      '.faq-item',
      '.sector-card',
      '.solution-card',
      '.case-study-card',
      '.governance-card',
      '.leader-card',
      '.why-card',
      '.blueprint-card',
      '.tn-contact-method',
      '.card'
    ].join(', ');

    var elements = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!elements.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    elements.forEach(function (el) {
      // Skip elements inside hero (handled by hero-entrance) or already animated
      if (el.closest('.hero-section, .home-hero, .leader-hero-section, .overview-hero, .legal-hero-section, .contact-hero-section, .solutions-hub-hero, .solution-hero-banner, .page-hero-section')) {
        return;
      }
      if (el.classList.contains('sx-reveal')) return;

      var parent = el.parentElement;
      var indexInParent = 0;
      if (parent) {
        var siblings = Array.prototype.slice.call(parent.children);
        indexInParent = Math.max(0, siblings.indexOf(el));
      }
      el.style.setProperty('--sx-delay', Math.min(indexInParent * 55, 330) + 'ms');
      el.classList.add('sx-reveal');
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -36px 0px'
    });

    document.querySelectorAll('.sx-reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  // 4. Cursor-Reactive Spotlight on Cards
  function initCardSpotlights() {
    if (prefersReduced) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    var cards = document.querySelectorAll('.card, .blueprint-card, .pillar-card, .solution-card, .case-study-card');
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
      }, { passive: true });
    });
  }

  // 5. Slide Tabs Navigation (21st.dev @minhxthanh/components/slide-tabs)
  function initSlideTabsNav() {
    var navList = document.querySelector('.site-header .nav-list');
    if (!navList || navList.querySelector('.sx-nav-slider')) return;

    var links = Array.prototype.slice.call(navList.querySelectorAll('.nav-link'));
    if (!links.length) return;

    var slider = document.createElement('span');
    slider.className = 'sx-nav-slider';
    slider.setAttribute('aria-hidden', 'true');
    navList.insertBefore(slider, navList.firstChild);

    // Determine initial active link
    var activeLink = navList.querySelector('.nav-link[aria-current="page"], .nav-link.active');
    if (!activeLink) {
      var path = window.location.pathname.replace(/index\.html$/, '');
      activeLink = links.find(function (l) {
        try {
          var lp = new URL(l.href, window.location.origin).pathname.replace(/index\.html$/, '');
          return lp === path;
        } catch (e) {
          return false;
        }
      }) || null;
    }

    function moveSliderTo(target) {
      if (!target) {
        slider.classList.remove('is-ready');
        links.forEach(function (l) {
          l.classList.remove('is-slider-active');
        });
        return;
      }
      var listRect = navList.getBoundingClientRect();
      var targetRect = target.getBoundingClientRect();
      if (targetRect.width === 0) return;
      var offsetX = targetRect.left - listRect.left;
      slider.style.width = targetRect.width + 'px';
      slider.style.transform = 'translate3d(' + offsetX + 'px, 0, 0)';
      slider.classList.add('is-ready');

      links.forEach(function (l) {
        l.classList.toggle('is-slider-active', l === target);
      });
    }

    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        moveSliderTo(link);
      });
      link.addEventListener('focus', function () {
        moveSliderTo(link);
      });
    });

    navList.addEventListener('mouseleave', function () {
      moveSliderTo(activeLink);
    });

    navList.addEventListener('focusout', function (e) {
      if (!navList.contains(e.relatedTarget)) {
        moveSliderTo(activeLink);
      }
    });

    window.addEventListener('resize', function () {
      moveSliderTo(activeLink);
    }, { passive: true });

    // Position on initial paint
    window.requestAnimationFrame(function () {
      moveSliderTo(activeLink);
    });
  }

  // 6. Split Panel Image-Synced FAQ (21st.dev @aloksivastava1025)
  function initCueSplitFaq() {
    var root = document.querySelector('.cue-faq-split');
    if (!root) return;

    var items = Array.prototype.slice.call(root.querySelectorAll('.cue-faq-item'));
    var imgs = Array.prototype.slice.call(root.querySelectorAll('.cue-faq-img'));
    var caption = root.querySelector('#cueFaqCaption');
    var captions = [
      '01 // Converged ELV & Fiber Backbone',
      '02 // Brownfield AI & Edge Upgrades',
      '03 // Fail-Safe Life-Safety Overrides',
      '04 // Zero-Trust Access & OSDP v2',
      '05 // AMC 2.0 Predictive Lifecycle'
    ];

    items.forEach(function (item) {
      var btn = item.querySelector('.cue-faq-trigger');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var idx = item.getAttribute('data-cue-index');

        items.forEach(function (other) {
          var isTarget = other === item;
          var otherBtn = other.querySelector('.cue-faq-trigger');
          var otherPanel = other.querySelector('.cue-faq-panel');
          var otherIcon = other.querySelector('.cue-faq-icon');
          other.classList.toggle('is-open', isTarget);
          if (otherBtn) otherBtn.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
          if (otherPanel) otherPanel.hidden = !isTarget;
          if (otherIcon) otherIcon.textContent = isTarget ? '−' : '+';
        });

        imgs.forEach(function (img) {
          img.classList.toggle('is-active', img.getAttribute('data-cue-img') === idx);
        });

        if (caption) {
          var customCap = item.getAttribute('data-cue-caption');
          if (customCap) {
            caption.textContent = customCap;
          } else if (captions[Number(idx)]) {
            caption.textContent = captions[Number(idx)];
          }
        }
      });
    });
  }

  // 7. Hex FAQ Accordion (21st.dev hex.tech/14-section)
  function initHexFaq() {
    var lists = document.querySelectorAll('.hex-faq-list');
    if (!lists.length) return;

    lists.forEach(function (list) {
      var items = Array.prototype.slice.call(list.querySelectorAll('.hex-faq-item'));
      items.forEach(function (item) {
        var btn = item.querySelector('.hex-faq-trigger');
        if (!btn) return;
        btn.addEventListener('click', function () {
          var willOpen = !item.classList.contains('is-open');
          items.forEach(function (other) {
            var openThis = (other === item) && willOpen;
            var obtn = other.querySelector('.hex-faq-trigger');
            var opanel = other.querySelector('.hex-faq-panel');
            other.classList.toggle('is-open', openThis);
            if (obtn) obtn.setAttribute('aria-expanded', openThis ? 'true' : 'false');
            if (opanel) opanel.hidden = !openThis;
          });
        });
      });
    });
  }

  // 8. Wellfound FAQ Accordion (21st.dev wellfound.com/08-section)
  function initWellfoundFaq() {
    var lists = document.querySelectorAll('.wf-faq-list');
    if (!lists.length) return;

    lists.forEach(function (list) {
      var items = Array.prototype.slice.call(list.querySelectorAll('.wf-faq-item'));
      items.forEach(function (item) {
        var btn = item.querySelector('.wf-faq-trigger');
        if (!btn) return;
        btn.addEventListener('click', function () {
          var willOpen = !item.classList.contains('is-open');
          items.forEach(function (other) {
            var openThis = (other === item) && willOpen;
            var obtn = other.querySelector('.wf-faq-trigger');
            var opanel = other.querySelector('.wf-faq-panel');
            other.classList.toggle('is-open', openThis);
            if (obtn) obtn.setAttribute('aria-expanded', openThis ? 'true' : 'false');
            if (opanel) opanel.hidden = !openThis;
          });
        });
      });
    });
  }

  function boot() {
    initScrollProgress();
    initHeroRibbon();
    initScrollReveals();
    initCardSpotlights();
    initSlideTabsNav();
    initCueSplitFaq();
    initHexFaq();
    initWellfoundFaq();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
