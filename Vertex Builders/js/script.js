/* ==========================================================================
   VERTEX BUILDERS — JavaScript
   SV Construction Style - Vanilla JS, no dependencies
   ========================================================================== */

(function () {
  'use strict';

  /* ======================== UTILITIES ======================== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================== LOADER ======================== */
  function initLoader() {
    const loader = $('#loader');
    if (!loader) return;

    let dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      loader.classList.add('hidden');
      document.body.classList.remove('no-scroll');
    }

    const fallback = setTimeout(dismiss, 3000);
    window.addEventListener('load', () => {
      clearTimeout(fallback);
      setTimeout(dismiss, 400);
    }, { once: true });
  }

  /* ======================== CONSOLIDATED SCROLL HANDLER ======================== */
  const scrollHandlers = [];
  let scrollTicking = false;

  function addScrollHandler(fn) {
    scrollHandlers.push(fn);
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        scrollHandlers.forEach(fn => fn());
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  /* ======================== TOP BAR COLLAPSE ======================== */
  function initTopBar() {
    const topbar = $('#topbar');
    if (!topbar) return;

    addScrollHandler(() => {
      topbar.classList.toggle('collapsed', window.scrollY > 100);
    });
  }

  /* ======================== NAVBAR ======================== */
  function initNavbar() {
    const navbar = $('#navbar');
    const toggle = $('#navToggle');
    const menu = $('#navMenu');

    if (!navbar) return;

    addScrollHandler(() => {
      navbar.classList.toggle('scrolled', window.scrollY > 100);
    });

    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        toggle.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', isOpen);
        document.body.classList.toggle('no-scroll', isOpen);
      });

      menu.addEventListener('click', (e) => {
        const link = e.target.closest('.navbar__link, .navbar__cta');
        if (!link) return;
        menu.classList.remove('open');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
      });
    }

    /* ======================== NAV HIGHLIGHT (IntersectionObserver) ======================== */
    const sections = $$('section[id]');
    const links = $$('.navbar__link');
    const sectionLinkMap = new Map();
    let activeLink = null;

    sections.forEach(section => {
      const id = section.getAttribute('id');
      const link = $(`.navbar__link[href="#${id}"]`);
      if (link) sectionLinkMap.set(id, link);
    });

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          const link = sectionLinkMap.get(id);
          if (link && link !== activeLink) {
            if (activeLink) activeLink.classList.remove('active');
            link.classList.add('active');
            activeLink = link;
          }
        }
      });
    }, {
      rootMargin: '-80px 0px -50% 0px',
      threshold: 0
    });

    sections.forEach(s => sectionObserver.observe(s));
  }

  /* ======================== HERO IMAGE ANIMATION ======================== */
  function initHeroImage() {
    const heroImage = $('#heroImage');
    if (!heroImage || prefersReducedMotion) return;

    setTimeout(() => {
      heroImage.classList.add('expanded');
    }, 800);
  }

  /* ======================== SERVICES SLIDER ======================== */
  function initServicesSlider() {
    const slider = $('#servicesSlider');
    if (!slider) return;

    const slides = $$('.services-slider__slide', slider);
    const titleItems = $$('.services-slider__title-item');
    const prevBtn = $('#sliderPrev');
    const nextBtn = $('#sliderNext');

    if (!slides.length) return;

    let current = 0;
    let autoPlayTimer = null;
    const total = slides.length;

    function goTo(index) {
      slides[current].classList.remove('active');
      if (titleItems[current]) titleItems[current].classList.remove('active');
      
      current = (index + total) % total;
      
      slides[current].classList.add('active');
      if (titleItems[current]) titleItems[current].classList.add('active');
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAutoPlay(); });

    titleItems.forEach((item, i) => {
      item.addEventListener('click', () => { goTo(i); resetAutoPlay(); });
    });

    function startAutoPlay() {
      autoPlayTimer = setInterval(() => goTo(current + 1), 5000);
    }

    function resetAutoPlay() {
      clearInterval(autoPlayTimer);
      startAutoPlay();
    }

    startAutoPlay();

    slider.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    slider.addEventListener('mouseleave', startAutoPlay);

    let touchStartX = 0;

    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      clearInterval(autoPlayTimer);
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        goTo(diff > 0 ? current + 1 : current - 1);
      }
      startAutoPlay();
    }, { passive: true });

    window.addEventListener('beforeunload', () => clearInterval(autoPlayTimer));
  }

  /* ======================== SCROLL REVEAL ======================== */
  function initScrollReveal() {
    const reveals = $$('.reveal');
    if (!reveals.length) return;

    if (prefersReducedMotion) {
      reveals.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  }

  /* ======================== COUNT-UP ANIMATION ======================== */
  function initCountUp() {
    const counters = $$('[data-target]');
    if (!counters.length) return;

    const formatter = new Intl.NumberFormat();

    const animate = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1500;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - (1 - progress) * (1 - progress);
        el.textContent = formatter.format(Math.floor(eased * target));
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }

  /* ======================== PROJECT MODAL ======================== */
  function initProjectModal() {
    const modal = $('#projectModal');
    if (!modal) return;

    const backdrop = $('.modal__backdrop', modal);
    const closeBtn = $('.modal__close', modal);
    const modalImage = $('#modalImage');
    const modalCategory = $('#modalCategory');
    const modalTitle = $('#modalTitle');
    const modalMeta = $('#modalMeta');

    function openModal(card) {
      const img = $('img', card);
      if (img) {
        modalImage.src = img.src;
        modalImage.alt = img.alt;
      }
      modalCategory.textContent = card.dataset.category || '';
      modalTitle.textContent = card.dataset.title || $('.project-card__title', card)?.textContent || '';
      const loc = card.dataset.location || '';
      const year = card.dataset.year || '';
      modalMeta.textContent = loc && year ? `${loc} — ${year}` : loc || year;

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      document.addEventListener('keydown', handleEscape);
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', handleEscape);
    }

    function handleEscape(e) {
      if (e.key === 'Escape') closeModal();
    }

    const cardContainer = $('.projects__grid');
    if (cardContainer) {
      cardContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.project-card');
        if (card) openModal(card);
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
  }

  /* ======================== CONTACT FORM VALIDATION ======================== */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const fields = {
      name: { el: $('#contactName'), validate: (v) => v.trim().length >= 2 ? '' : 'Please enter your full name.' },
      email: { el: $('#contactEmail'), validate: (v) => EMAIL_RE.test(v) ? '' : 'Please enter a valid email address.' },
      phone: { el: $('#contactPhone'), validate: () => '' },
      service: { el: $('#contactService'), validate: (v) => v ? '' : 'Please select a service.' },
      message: { el: $('#contactMessage'), validate: (v) => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.' },
    };

    Object.entries(fields).forEach(([key, field]) => {
      if (!field.el) return;
      field.errorEl = field.el.parentElement.querySelector('.contact-form__error');

      field.el.addEventListener('blur', () => {
        const error = field.validate(field.el.value);
        if (field.errorEl) field.errorEl.textContent = error;
        field.el.classList.toggle('error', !!error);
      });

      field.el.addEventListener('input', () => {
        if (field.el.classList.contains('error')) {
          const error = field.validate(field.el.value);
          if (!error) {
            field.el.classList.remove('error');
            if (field.errorEl) field.errorEl.textContent = '';
          }
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let hasError = false;
      Object.entries(fields).forEach(([key, field]) => {
        if (!field.el) return;
        const error = field.validate(field.el.value);
        if (field.errorEl) field.errorEl.textContent = error;
        field.el.classList.toggle('error', !!error);
        if (error) hasError = true;
      });

      if (hasError) return;

      const submitBtn = $('button[type="submit"]', form);
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        form.reset();
        const success = $('#formSuccess');
        if (success) {
          success.hidden = false;
          setTimeout(() => { success.hidden = true; }, 5000);
        }
      }, 1500);
    });
  }

  /* ======================== NEWSLETTER FORM ======================== */
  function initNewsletter() {
    const form = $('#newsletterForm');
    if (!form) return;

    const input = $('#newsletterEmail');
    const errorEl = $('.newsletter-form__error', form);
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();

      if (!email || !EMAIL_RE.test(email)) {
        if (errorEl) errorEl.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }

      if (errorEl) errorEl.textContent = '';
      input.value = '';
      input.placeholder = 'Subscribed!';
      setTimeout(() => {
        input.placeholder = 'Your email address';
      }, 2000);
    });
  }

  /* ======================== BACK TO TOP ======================== */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;

    addScrollHandler(() => {
      btn.classList.toggle('visible', window.scrollY > 500);
    });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ======================== SMOOTH SCROLL ======================== */
  function initSmoothScroll() {
    $$('a[href^="#"]:not(.navbar__link):not(.navbar__cta)').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id === '#') return;
        const target = $(id);
        if (!target) return;

        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });
  }

  /* ======================== PROCESS CARDS HOVER ======================== */
  function initProcessCards() {
    const cards = $$('.process-card');
    const container = cards[0]?.parentElement;
    if (!container) return;

    container.addEventListener('mouseenter', (e) => {
      const card = e.target.closest('.process-card');
      if (card && cards.indexOf(card) > 0) card.style.zIndex = '10';
    }, true);

    container.addEventListener('mouseleave', (e) => {
      const card = e.target.closest('.process-card');
      if (card && cards.indexOf(card) > 0) card.style.zIndex = '';
    }, true);
  }

  /* ======================== CLIENTS MARQUEE ======================== */
  function initMarquee() {
  }

  /* ======================== INIT ALL ======================== */
  function init() {
    document.body.classList.add('no-scroll');
    initLoader();
    initTopBar();
    initNavbar();
    initHeroImage();
    initServicesSlider();
    initScrollReveal();
    initCountUp();
    initProjectModal();
    initContactForm();
    initNewsletter();
    initBackToTop();
    initSmoothScroll();
    initProcessCards();
    initMarquee();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
