/**
 * TrustNexus Technologies - Core Interaction & UI Scripts
 * Handles Header condense, Navigation, Dropdowns, Scroll Reveal,
 * Counter animations, and Accessibility enhancements.
 */

(function () {
  'use strict';

  // --- Sticky Header Condense on Scroll ---
  const header = document.querySelector('.site-header');
  const backToTopBtn = document.querySelector('.back-to-top');

  function handleScroll() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    if (header) {
      if (scrollY > 50) {
        header.classList.add('is-condensed');
      } else {
        header.classList.remove('is-condensed');
      }
    }

    if (backToTopBtn) {
      if (scrollY > 1400) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // --- Back to Top Click ---
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Contact enquiry email draft ---
  const contactInquiryForm = document.getElementById('contactInquiryForm');
  if (contactInquiryForm) {
    contactInquiryForm.addEventListener('focusin', function () {
      document.body.classList.add('contact-inquiry-focused');
    });

    contactInquiryForm.addEventListener('focusout', function (event) {
      const nextTarget = event.relatedTarget;
      if (!(nextTarget instanceof Node) || !contactInquiryForm.contains(nextTarget)) {
        document.body.classList.remove('contact-inquiry-focused');
      }
    });

    contactInquiryForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!contactInquiryForm.reportValidity()) return;

      const formData = new FormData(contactInquiryForm);
      const formValue = function (name) {
        const value = formData.get(name);
        return typeof value === 'string' ? value.trim() : '';
      };
      const emailBody = encodeURIComponent(
        `Name: ${formValue('name')}\n` +
        `Email: ${formValue('email')}\n` +
        `Phone: ${formValue('phone') || 'Not provided'}\n` +
        `Area of interest: ${formValue('service') || 'Not selected'}\n\n` +
        `Project or support details:\n${formValue('message')}`
      );
      const emailSubject = encodeURIComponent('TrustNexus website enquiry');
      const mailtoUrl = `mailto:info@trustnexustechnologies.com?subject=${emailSubject}&body=${emailBody}`;
      const mailLink = document.createElement('a');
      mailLink.href = mailtoUrl;
      mailLink.hidden = true;
      document.body.appendChild(mailLink);
      mailLink.click();
      mailLink.remove();

      const status = document.getElementById('contactInquiryStatus');
      if (status) {
        status.textContent = 'Your email app should open with a draft. Review and send it there; this website has not sent your enquiry.';
      }
    });
  }

  // --- Accessible Focus Trap Helper (WCAG 2.2 AA) ---
  function trapFocusIn(container, getPreviousFocusEl, onClose) {
    const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let active = true;

    function getVisibleFocusables() {
      return Array.from(container.querySelectorAll(selector)).filter(function (el) {
        return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      });
    }

    function focusWhenVisible() {
      if (!active) return;
      if (getComputedStyle(container).visibility === 'hidden') {
        window.requestAnimationFrame(focusWhenVisible);
        return;
      }
      const focusables = getVisibleFocusables();
      if (focusables.length > 0) focusables[0].focus();
    }
    
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (typeof onClose === 'function') onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const focusables = getVisibleFocusables();
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        last.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }

    container.addEventListener('keydown', onKeyDown);
    window.requestAnimationFrame(focusWhenVisible);

    return function cleanup() {
      active = false;
      container.removeEventListener('keydown', onKeyDown);
      const prev = typeof getPreviousFocusEl === 'function' ? getPreviousFocusEl() : null;
      if (prev && typeof prev.focus === 'function') {
        prev.focus();
      }
    };
  }

  // --- Mobile Drawer Navigation (with Focus Trap) ---
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  let drawerTrapCleanup = null;

  function closeMobileDrawer() {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.setAttribute('aria-label', 'Open navigation menu');
    mobileDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
    if (drawerTrapCleanup) {
      drawerTrapCleanup();
      drawerTrapCleanup = null;
    }
  }

  if (mobileMenuBtn && mobileDrawer) {
    if (!mobileDrawer.id) mobileDrawer.id = 'mobile-navigation-panel';
    mobileMenuBtn.setAttribute('aria-controls', mobileDrawer.id);
    mobileMenuBtn.setAttribute('aria-label', 'Open navigation menu');

    mobileMenuBtn.addEventListener('click', function () {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      if (!isExpanded) {
        this.setAttribute('aria-expanded', 'true');
        this.setAttribute('aria-label', 'Close navigation menu');
        mobileDrawer.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        drawerTrapCleanup = trapFocusIn(mobileDrawer, () => mobileMenuBtn, closeMobileDrawer);
      } else {
        closeMobileDrawer();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeMobileDrawer();
      }
    });
  }

  // --- Mobile Drawer Interactive Accordion Groups (Anti-Slop Modern UI) ---
  const mobileDropdownHeaders = document.querySelectorAll('.mobile-dropdown-header');
  mobileDropdownHeaders.forEach(function (headerEl) {
    if (!headerEl.querySelector('.mobile-accordion-icon')) {
      const chevronSpan = document.createElement('span');
      chevronSpan.className = 'mobile-accordion-icon';
      chevronSpan.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
      headerEl.appendChild(chevronSpan);
    }

    headerEl.setAttribute('role', 'button');
    headerEl.setAttribute('tabindex', '0');
    headerEl.setAttribute('aria-expanded', 'false');

    function toggleAccordion(e) {
      if (e) e.preventDefault();
      const parentLi = headerEl.closest('li');
      const subList = parentLi ? parentLi.querySelector('.mobile-sub-list') : null;
      if (!subList) return;

      const isExpanded = headerEl.getAttribute('aria-expanded') === 'true';
      headerEl.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      headerEl.classList.toggle('is-active', !isExpanded);
      subList.classList.toggle('is-visible', !isExpanded);
    }

    headerEl.addEventListener('click', toggleAccordion);
    headerEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        toggleAccordion(e);
      }
    });
  });

  // --- Mark the current route in shared desktop and mobile navigation ---
  function normalizePath(path) {
    const normalized = path.replace(/index\.html?$/i, '').replace(/\/+$/, '');
    return normalized || '/';
  }

  function isCurrentRoute(link) {
    return normalizePath(new URL(link.href, window.location.href).pathname) ===
      normalizePath(window.location.pathname);
  }

  const desktopNavLinks = Array.from(document.querySelectorAll('.main-nav a[href]'));
  desktopNavLinks.forEach(function (link) {
    link.classList.remove('active', 'is-current');
    link.removeAttribute('aria-current');
  });

  const currentDesktopLink =
    desktopNavLinks.find(function (link) {
      return link.closest('.dropdown-menu') && isCurrentRoute(link);
    }) ||
    desktopNavLinks.find(isCurrentRoute);

  if (currentDesktopLink) {
    currentDesktopLink.classList.add('is-current');
    currentDesktopLink.setAttribute('aria-current', 'page');
    const dropdown = currentDesktopLink.closest('.has-dropdown');
    const trigger = dropdown && dropdown.querySelector('.nav-link');
    if (trigger) trigger.classList.add('active');
    else currentDesktopLink.classList.add('active');
  }

  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-link, .mobile-sub-link'));
  mobileNavLinks.forEach(function (link) {
    link.classList.remove('active', 'is-current');
    link.removeAttribute('aria-current');
    if (!isCurrentRoute(link)) return;

    link.classList.add('active', 'is-current');
    link.setAttribute('aria-current', 'page');
    const parentItem = link.closest('li');
    const parentGroup = parentItem && parentItem.parentElement.closest('li');
    const groupHeader = parentGroup && parentGroup.querySelector('.mobile-dropdown-header');
    if (groupHeader) groupHeader.classList.add('is-current');
  });

  // --- Desktop Nav Dropdowns (Click, Keyboard, Hover & Auto-Clamping) ---
  const dropdownNavItems = document.querySelectorAll('.has-dropdown');
  dropdownNavItems.forEach(function (item) {
    const link = item.querySelector('.nav-link');
    const menu = item.querySelector('.dropdown-menu');
    if (!link || !menu) return;
    const clickToggle = menu.classList.contains('solutions-dropdown');

    function clampDropdown() {
      if (window.innerWidth < 1024) return;
      menu.style.marginLeft = '';
      const rect = menu.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const minPadding = 16;
      if (rect.right > viewportWidth - minPadding) {
        const overflow = rect.right - (viewportWidth - minPadding);
        menu.style.marginLeft = '-' + overflow + 'px';
      } else if (rect.left < minPadding) {
        const underflow = minPadding - rect.left;
        menu.style.marginLeft = underflow + 'px';
      }
    }

    item.addEventListener('mouseenter', function () {
      item.classList.remove('is-click-closed');
      link.setAttribute('aria-expanded', 'true');
      clampDropdown();
    });

    item.addEventListener('mouseleave', function () {
      if (item.classList.contains('is-click-open')) return;
      link.setAttribute('aria-expanded', 'false');
    });

    if (clickToggle) {
      link.addEventListener('click', function (e) {
        if (window.innerWidth < 1241) return;

        e.preventDefault();
        const isOpen = item.classList.contains('is-click-open');
        item.classList.toggle('is-click-open', !isOpen);
        item.classList.toggle('is-click-closed', isOpen);
        link.setAttribute('aria-expanded', String(!isOpen));
        if (!isOpen) clampDropdown();
      });

      document.addEventListener('click', function (e) {
        if (item.contains(e.target) || !item.classList.contains('is-click-open')) return;
        item.classList.remove('is-click-open');
        item.classList.add('is-click-closed');
        link.setAttribute('aria-expanded', 'false');
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth >= 1241) return;
        item.classList.remove('is-click-open', 'is-click-closed');
        link.setAttribute('aria-expanded', 'false');
      });
    }

    link.addEventListener('focus', function () {
      item.classList.remove('is-click-closed');
      link.setAttribute('aria-expanded', 'true');
      clampDropdown();
    });

    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        link.focus();
        if (clickToggle) {
          item.classList.remove('is-click-open');
          item.classList.add('is-click-closed');
        }
        link.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // --- Scroll Reveal Animations ---
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback if observer not supported
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  // --- Animated Number Counters ---
  const counterElements = document.querySelectorAll('[data-counter-target]');
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    counterElements.forEach(setCounterFinalValue);
  } else if ('IntersectionObserver' in window && counterElements.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startCounterAnimation(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    counterElements.forEach((el) => counterObserver.observe(el));
  } else {
    counterElements.forEach(setCounterFinalValue);
  }

  function setCounterFinalValue(el) {
    const target = parseFloat(el.getAttribute('data-counter-target'));
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const decimals = parseInt(el.getAttribute('data-counter-decimals') || '0', 10);
    el.textContent = prefix + target.toFixed(decimals) + suffix;
  }

  function startCounterAnimation(el) {
    const target = parseFloat(el.getAttribute('data-counter-target'));
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const decimals = parseInt(el.getAttribute('data-counter-decimals') || '0', 10);
    const duration = 1600; // ms
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = progress * target;

      el.textContent = prefix + current.toFixed(decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  // --- FAQ Layout and Accessible Accordion Setup ---
  const faqAccordions = document.querySelectorAll('.faq-accordion, .faq-accordion-21st');

  function setFaqExpanded(trigger, expanded) {
    const item = trigger.closest('.faq-item, .faq-item-21st');
    if (!item) return;

    item.classList.toggle('active', expanded);
    trigger.setAttribute('aria-expanded', String(expanded));

    const panel = item.querySelector('.faq-content, .faq-content-21st');
    if (panel) {
      panel.setAttribute('aria-hidden', String(!expanded));
      panel.toggleAttribute('inert', !expanded);
    }
  }

  faqAccordions.forEach(function (accordion, accordionIndex) {
    const section = accordion.closest('section');
    const container = accordion.closest('.container');
    if (section) section.classList.add('faq-text-reveal-section');

    if (container && !container.querySelector('.faq-text-reveal-support')) {
      const support = document.createElement('p');
      support.className = 'faq-text-reveal-support';
      support.append("Can't find what you're looking for? Contact our ");

      const contactLink = document.createElement('a');
      contactLink.href = '/contact/';
      contactLink.textContent = 'engineering team';
      support.append(contactLink, '.');
      container.appendChild(support);
    }

    accordion.querySelectorAll('.faq-item, .faq-item-21st').forEach(function (item, itemIndex) {
      const trigger = item.querySelector('button');
      const panel = item.querySelector('.faq-content, .faq-content-21st');
      if (!trigger || !panel) return;

      if (!panel.id) panel.id = 'faq-answer-' + (accordionIndex + 1) + '-' + (itemIndex + 1);
      trigger.setAttribute('aria-controls', panel.id);
      setFaqExpanded(trigger, trigger.getAttribute('aria-expanded') === 'true');
    });
  });

  // --- Interactive FAQ Accordion ---
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(trigger => {
    trigger.addEventListener('click', function () {
      const item = this.closest('.faq-item');
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      
      // Close sibling FAQs (optional smooth single-open behavior)
      const parent = item.parentElement;
      if (parent && parent.classList.contains('faq-accordion')) {
        parent.querySelectorAll('.faq-item').forEach(sibling => {
          if (sibling !== item) {
            const siblingBtn = sibling.querySelector('.faq-trigger');
            if (siblingBtn) setFaqExpanded(siblingBtn, false);
          }
        });
      }

      setFaqExpanded(this, !isExpanded);
    });
  });

  // --- Pre-Launch Checklist Modal (with Focus Trap) ---
  const prelaunchTriggers = document.querySelectorAll('.open-prelaunch-btn');
  const prelaunchModal = document.getElementById('prelaunchModal');
  const prelaunchCloseBtn = document.querySelector('.prelaunch-modal-close');
  let modalTrapCleanup = null;
  let lastModalTrigger = null;

  function openPrelaunchModal(e) {
    if (e) {
      e.preventDefault();
      lastModalTrigger = e.currentTarget;
    }
    if (prelaunchModal) {
      prelaunchModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      modalTrapCleanup = trapFocusIn(prelaunchModal, () => lastModalTrigger, closePrelaunchModal);
    }
  }

  function closePrelaunchModal() {
    if (prelaunchModal) {
      prelaunchModal.classList.remove('active');
      document.body.style.overflow = '';
      if (modalTrapCleanup) {
        modalTrapCleanup();
        modalTrapCleanup = null;
      }
    }
  }

  prelaunchTriggers.forEach(btn => btn.addEventListener('click', openPrelaunchModal));
  if (prelaunchCloseBtn) prelaunchCloseBtn.addEventListener('click', closePrelaunchModal);
  if (prelaunchModal) {
    prelaunchModal.addEventListener('click', function (e) {
      if (e.target === prelaunchModal) closePrelaunchModal();
    });
  }

  // Close modals on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closePrelaunchModal();
    }
  });

  // ==========================================================================
  // Global Website Preloader & Network Refresh Engine (#tn-global-preloader)
  // ==========================================================================
  const preloaderEl = document.getElementById('tn-global-preloader');
  const preloaderStatus = document.getElementById('tnPreloaderStatus');
  const preloaderBar = document.getElementById('tnPreloaderBar');

  window.triggerTrustNexusRefresh = function (options = {}) {
    if (!preloaderEl) return;
    
    preloaderEl.classList.add('is-active');
    if (preloaderBar) preloaderBar.style.width = '10%';
    if (preloaderStatus) preloaderStatus.textContent = 'CONNECTING TO HIGH-SPEED FIBER CORE...';

    const steps = [
      { delay: 250, pct: '38%', msg: '> VERIFYING ZERO-TRUST 802.1X CREDENTIALS [OK]' },
      { delay: 550, pct: '72%', msg: '> CALIBRATING ADDRESSABLE SENSOR TELEMETRY [OK]' },
      { delay: 850, pct: '100%', msg: '> TELEMETRY SYNCHRONIZED // SLA NOMINAL 100%' },
    ];

    steps.forEach(({ delay, pct, msg }) => {
      setTimeout(() => {
        if (preloaderBar) preloaderBar.style.width = pct;
        if (preloaderStatus) preloaderStatus.textContent = msg;
      }, delay);
    });

    setTimeout(() => {
      preloaderEl.classList.remove('is-active');

      // Randomize telemetry HUD packets for live feel
      const hudPackets = document.getElementById('hudPacketCount');
      if (hudPackets) {
        hudPackets.textContent = (1250 + Math.floor(Math.random() * 60)) + ' pkts/sec';
      }

      window.showTrustNexusToast('✓ Network Telemetry & Infrastructure Refreshed');
      
      if (typeof options.onComplete === 'function') {
        options.onComplete();
      }
    }, 1200);
  };

  // Wire up hero refresh telemetry button
  const refreshTelemetryBtn = document.getElementById('btn-refresh-telemetry');
  if (refreshTelemetryBtn) {
    refreshTelemetryBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.triggerTrustNexusRefresh();
    });
  }

  // Support elements with data-trigger-refresh attribute
  document.querySelectorAll('[data-trigger-refresh]').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.triggerTrustNexusRefresh();
    });
  });

  // Global Toast Helper (Safe Text Node Injection - XSS Protected)
  window.showTrustNexusToast = function (message) {
    let toast = document.querySelector('.tn-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'tn-toast';
      document.body.appendChild(toast);
    }
    
    // Clear and construct safe DOM nodes
    toast.textContent = '';
    const badge = document.createElement('span');
    badge.style.color = 'var(--blue)';
    badge.style.fontWeight = 'bold';
    badge.textContent = '[NEXUS] ';
    toast.appendChild(badge);
    toast.appendChild(document.createTextNode(String(message)));
    toast.classList.add('is-show');

    setTimeout(() => {
      toast.classList.remove('is-show');
    }, 2800);
  };

  // Global Copy ID / Snippet Helper
  window.copyLoaderSnippet = function (targetId, btnEl) {
    navigator.clipboard.writeText(targetId).then(() => {
      window.showTrustNexusToast(`Copied ID "${targetId}" to clipboard!`);
      if (btnEl) {
        const originalText = btnEl.innerHTML;
        btnEl.innerHTML = '✓ Copied!';
        btnEl.classList.add('active');
        setTimeout(() => {
          btnEl.innerHTML = originalText;
          btnEl.classList.remove('active');
        }, 1600);
      }
    }).catch(err => {
      // Fallback
      window.showTrustNexusToast(`ID: ${targetId}`);
    });
  };

  // ==========================================================================
  // 21st UI: Interactive Enhancements (Hero Glow, FAQ Accordion, Footer Hub)
  // ==========================================================================

  // --- 21st UI: Hero Cursor Reactive Radial Glow ---
  const heroSection = document.querySelector('.hero-section');
  const cursorGlow = document.getElementById('hero-cursor-glow');

  if (heroSection && cursorGlow) {
    heroSection.addEventListener('mousemove', function (e) {
      const rect = heroSection.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cursorGlow.style.left = x + 'px';
      cursorGlow.style.top = y + 'px';
      cursorGlow.style.opacity = '1';
    });

    heroSection.addEventListener('mouseleave', function () {
      cursorGlow.style.opacity = '0';
    });
  }

  // --- 21st UI: Smooth FAQ Accordion Handler ---
  const faq21stTriggers = document.querySelectorAll('.faq-trigger-21st');
  faq21stTriggers.forEach(btn => {
    btn.addEventListener('click', function () {
      const item = this.closest('.faq-item-21st');
      const isExpanded = this.getAttribute('aria-expanded') === 'true';

      const parent = item.parentElement;
      if (parent && parent.classList.contains('faq-accordion-21st')) {
        parent.querySelectorAll('.faq-item-21st').forEach(sibling => {
          if (sibling !== item) {
            const siblingBtn = sibling.querySelector('.faq-trigger-21st');
            if (siblingBtn) setFaqExpanded(siblingBtn, false);
          }
        });
      }

      setFaqExpanded(this, !isExpanded);
    });
  });

  // --- 21st UI: FAQ Solution Category Filter ---
  const faqCategoryBtns = document.querySelectorAll('.faq-category-btn');
  const allFaqItems = document.querySelectorAll('.faq-item-21st');

  if (faqCategoryBtns.length > 0) {
    faqCategoryBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        faqCategoryBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('active');
        this.setAttribute('aria-pressed', 'true');

        const filter = this.getAttribute('data-filter');

        allFaqItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            item.classList.remove('faq-filtered-out');
          } else {
            item.classList.add('faq-filtered-out');
            const trigger = item.querySelector('.faq-trigger-21st');
            if (trigger) setFaqExpanded(trigger, false);
          }
        });

        const visibleItems = Array.from(allFaqItems).filter(item => !item.classList.contains('faq-filtered-out'));
        const hasActive = visibleItems.some(item => item.classList.contains('active'));
        if (!hasActive && visibleItems.length > 0) {
          const firstTrigger = visibleItems[0].querySelector('.faq-trigger-21st');
          if (firstTrigger) setFaqExpanded(firstTrigger, true);
        }
      });
    });

    const activeFaqCategoryBtn = document.querySelector('.faq-category-btn.active');
    if (activeFaqCategoryBtn) activeFaqCategoryBtn.click();
  }

  // --- 21st UI: Footer Consultation Dispatch Form (Live Working Email Workflow) ---
  const footerDispatchForm = document.getElementById('footerDispatchForm');
  if (footerDispatchForm) {
    footerDispatchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = this.querySelector('.footer-dispatch-input');
      const email = input ? input.value.trim() : '';

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        if (input) {
          input.focus();
          input.style.borderColor = '#C2410C';
          input.placeholder = 'Please enter a valid work email';
        }
        return;
      }

      // Store in localStorage for /contact/ survey auto-fill
      try {
        localStorage.setItem('trustnexus_dispatch_email', email);
      } catch (err) {}

      // Generate Priority Ticket Docket Reference
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
      const randStr = Math.floor(1000 + Math.random() * 9000);
      const ticketRef = `TNX-DISPATCH-${dateStr}-${randStr}`;

      // Compose Direct Engineering Email Draft
      const emailSubject = encodeURIComponent(`[PRIORITY DISPATCH] ELV Systems Architect Campus Mobilization — ${email} [${ticketRef}]`);
      const emailBody = encodeURIComponent(
        `To: TrustNexus Technologies Engineering Operations Desk\n` +
        `Direct Email: info@trustnexustechnologies.com\n` +
        `Mobilization Docket: ${ticketRef}\n\n` +
        `Hello TrustNexus Engineering Team,\n\n` +
        `I would like to request an ELV Systems Architect deployment and free comprehensive on-site survey and compliance audit for our campus within 48 hours.\n\n` +
        `============================================================\n` +
        `CAMPUS DISPATCH DOSSIER\n` +
        `============================================================\n` +
        `• Corporate Work Email:  ${email}\n` +
        `• Facility / Campus:    [Please enter company / facility name]\n` +
        `• Campus Address:       [Ahmedabad / Sanand GIDC / Changodar / GIFT City / Other]\n` +
        `• Scope Disciplines:    [Smart CCTV & AI / Access Control / Fire Safety / IT Infra / Integrated ELV]\n` +
        `• SLA Commitment:      Field Mobilization within 48 Hours (< 4h Callback)\n` +
        `============================================================\n\n` +
        `Please confirm receipt and assign the senior architect on duty.\n\n` +
        `Thank you,\n` +
        `${email}\n`
      );

      const mailtoUrl = `mailto:info@trustnexustechnologies.com?subject=${emailSubject}&body=${emailBody}`;

      // Trigger native email client
      const triggerMailto = function () {
        const mailLink = document.createElement('a');
        mailLink.href = mailtoUrl;
        mailLink.style.display = 'none';
        document.body.appendChild(mailLink);
        mailLink.click();
        setTimeout(function () { mailLink.remove(); }, 1200);
      };

      triggerMailto();

      // Determine relative link to /contact/
      const currentPath = window.location.pathname;
      const isSub = currentPath.includes('/oem-categories/') ||
                    currentPath.includes('/track-record/') ||
                    currentPath.includes('/why-us/') ||
                    currentPath.includes('/leadership/') ||
                    currentPath.includes('/overview/') ||
                    currentPath.includes('/solutions/');
      const contactTargetUrl = (isSub ? '../contact/' : 'contact/') + `?email=${encodeURIComponent(email)}&ticket=${ticketRef}&intent=dispatch`;

      // Transform Box into Interactive Confirmation State
      const parentBox = footerDispatchForm.closest('.footer-dispatch-box');
      if (parentBox) {
        footerDispatchForm.style.display = 'none';
        let successBox = parentBox.querySelector('.footer-dispatch-success');
        if (!successBox) {
          successBox = document.createElement('div');
          successBox.className = 'footer-dispatch-success';
          parentBox.appendChild(successBox);
        }
        successBox.style.display = 'flex';
        successBox.innerHTML = `
          <div class="footer-dispatch-success-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Architect Dispatch Docket: <strong>${ticketRef}</strong></span>
          </div>
          <p class="footer-dispatch-success-desc">
            An email dispatch has been prepared for <strong>${email}</strong> addressed to <strong>info@trustnexustechnologies.com</strong>.
            Our senior systems architect will confirm campus mobilization within 4 hours.
          </p>
          <div class="footer-dispatch-actions">
            <a href="${mailtoUrl}" class="btn-dispatch-link btn-dispatch-email" id="btnDispatchReopenEmail">Open Email Client Again ✉️</a>
            <a href="${contactTargetUrl}" class="btn-dispatch-link btn-dispatch-survey">Complete Full Facility Specs →</a>
          </div>
          <button type="button" class="footer-dispatch-reset">Submit another campus / change email</button>
        `;

        const reopenBtn = successBox.querySelector('#btnDispatchReopenEmail');
        if (reopenBtn) {
          reopenBtn.addEventListener('click', function (ev) {
            ev.preventDefault();
            triggerMailto();
          });
        }

        const resetBtn = successBox.querySelector('.footer-dispatch-reset');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            successBox.style.display = 'none';
            footerDispatchForm.style.display = 'flex';
            if (input) {
              input.value = '';
              input.style.borderColor = '';
              input.focus();
            }
          });
        }
      }

      if (window.showTrustNexusToast) {
        window.showTrustNexusToast(`✓ Dispatch docket ${ticketRef} prepared for ${email}!`);
      }
    });
  }

  // --- Pushpin tear footer interactions ---
  const pushpinFooter = document.querySelector('[data-pushpin-footer]');
  if (pushpinFooter) {
    const clock = pushpinFooter.querySelector('[data-site-clock]');
    const clockFormatter = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });

    function updateFooterClock() {
      if (clock) clock.textContent = clockFormatter.format(new Date());
    }

    updateFooterClock();
    window.setInterval(updateFooterClock, 60000);

    const copyButton = pushpinFooter.querySelector('[data-copy-email]');
    const footerFeedback = pushpinFooter.querySelector('[data-footer-feedback]');
    if (copyButton && footerFeedback) {
      copyButton.addEventListener('click', async function () {
        const email = copyButton.getAttribute('data-copy-email');
        if (!email || !navigator.clipboard || !navigator.clipboard.writeText) {
          footerFeedback.textContent = 'Copy is unavailable here. Use the email link instead.';
          return;
        }

        try {
          await navigator.clipboard.writeText(email);
          footerFeedback.textContent = 'Email copied to clipboard.';
        } catch (error) {
          footerFeedback.textContent = 'Copy failed. Use the email link instead.';
          console.error('Unable to copy the TrustNexus contact email.', error);
        }
      });
    }

    const tearButton = pushpinFooter.querySelector('[data-rerip-footer]');
    const footerSheet = pushpinFooter.querySelector('.pushpin-footer__sheet');
    const tearFeedback = pushpinFooter.querySelector('[data-tear-feedback]');
    if (tearButton && footerSheet) {
      tearButton.addEventListener('click', function () {
        const isReripped = footerSheet.classList.toggle('is-reripped');
        tearButton.setAttribute('aria-pressed', String(isReripped));
        if (tearFeedback) tearFeedback.textContent = isReripped ? 'The paper edge has been refreshed.' : 'The original paper edge is restored.';
      });
    }

  }

  // --- Mission Component Interactive Pillar Tabs ---
  const missionTabs = Array.from(document.querySelectorAll('[data-mission-tab]'));
  const missionPanels = Array.from(document.querySelectorAll('[data-mission-panel]'));

  if (missionTabs.length > 0 && missionPanels.length > 0) {
    function activateMissionTab(targetTab) {
      const targetId = targetTab.getAttribute('data-mission-tab');

      missionTabs.forEach((tab) => {
        const isMatch = tab === targetTab;
        tab.classList.toggle('is-active', isMatch);
        tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        tab.setAttribute('tabindex', isMatch ? '0' : '-1');
      });

      missionPanels.forEach((panel) => {
        const isMatch = panel.getAttribute('data-mission-panel') === targetId;
        panel.classList.toggle('is-active', isMatch);
        if (isMatch) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });
    }

    missionTabs.forEach((tab, index) => {
      tab.addEventListener('click', function () {
        activateMissionTab(tab);
      });

      tab.addEventListener('keydown', function (event) {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % missionTabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + missionTabs.length) % missionTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = missionTabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = missionTabs[nextIndex];
          activateMissionTab(nextTab);
          nextTab.focus();
        }
      });
    });
  }

})();




