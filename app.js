/* ==========================================================================
   Kuddle Kids — Editorial Bento Interactions & Cinematic Scroll Choreography
   Progressive enhancement: fails open cleanly without JS or CDN scripts.
   ========================================================================== */

const SUPPORT_EMAIL = 'mail.kuddlekids@gmail.com';

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Enable progressive-enhancement reveal hooks only when motion is allowed
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('has-js');
  }

  /* ------------------------------------------------------------------------
     Sticky Header & Mobile Menu
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const menuBtn = document.querySelector('.menu-toggle');
  if (menuBtn && header) {
    menuBtn.addEventListener('click', () => {
      const open = header.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.nav-links a').forEach((link) => {
      link.addEventListener('click', () => {
        header.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) {
        header.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ------------------------------------------------------------------------
     Interactive Age Filter on Bento Worlds
     ------------------------------------------------------------------------ */
  const ageBtns = document.querySelectorAll('.age-btn');
  const bentoCells = document.querySelectorAll('.bento-cell[data-ages]');
  if (ageBtns.length && bentoCells.length) {
    ageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.age;
        ageBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        bentoCells.forEach((cell) => {
          const ages = (cell.dataset.ages || '').split(',').map((s) => s.trim());
          const matches = chosen === 'all' || ages.includes(chosen);
          cell.classList.toggle('is-dimmed', !matches);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Lightbox Modal for Real Screenshots
     ------------------------------------------------------------------------ */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
  const lightboxCap = lightbox ? lightbox.querySelector('.lightbox-caption') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  let lastFocused = null;

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg || !src) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Kuddle Kids screenshot';
    if (lightboxCap) lightboxCap.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.closest('.lightbox-close')) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  document.querySelectorAll('[data-zoom]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (el.tagName === 'BUTTON' || el.classList.contains('zoom-trigger')) {
        e.stopPropagation();
      }
      const imgInside = el.matches('img') ? el : el.querySelector('img');
      const src = el.getAttribute('data-src') || (imgInside ? (imgInside.currentSrc || imgInside.src) : '');
      const cap = el.getAttribute('data-caption') || (imgInside ? imgInside.getAttribute('alt') : '') || '';
      openLightbox(src, cap);
    });
  });

  /* ------------------------------------------------------------------------
     Interactive Mini Rainbow Xylophone (Hero Playroom Tile)
     ------------------------------------------------------------------------ */
  const miniKeys = document.querySelectorAll('.mini-key[data-freq]');
  const miniNoteLabel = document.querySelector('#mini-piano-note');
  if (miniKeys.length) {
    let audioCtx = null;
    const playTone = (btn) => {
      const freq = Number(btn.dataset.freq);
      const note = btn.dataset.note || '';
      if (!freq) return;

      btn.classList.remove('is-playing');
      void btn.offsetWidth;
      btn.classList.add('is-playing');
      setTimeout(() => btn.classList.remove('is-playing'), 190);
      if (miniNoteLabel) miniNoteLabel.textContent = `♪ ${note}`;

      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const overtone = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const overGain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.2, now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

        overGain.gain.setValueAtTime(0.001, now);
        overGain.gain.exponentialRampToValueAtTime(0.055, now + 0.01);
        overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.55);
        overtone.stop(now + 0.25);
      } catch {
        // Audio optional — visual press feedback still runs
      }
    };

    miniKeys.forEach((btn) => {
      btn.addEventListener('pointerdown', () => playTone(btn));
    });

    const keyMap = {};
    miniKeys.forEach((btn) => {
      if (btn.dataset.key) keyMap[btn.dataset.key.toLowerCase()] = btn;
    });
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const btn = keyMap[e.key.toLowerCase()];
      if (btn) playTone(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Scrollytelling App Tour Sync
     ------------------------------------------------------------------------ */
  const tourSteps = document.querySelectorAll('.tour-step[data-tour-index]');
  const tourImgs = document.querySelectorAll('.tour-stage-img[data-tour-img]');
  const tourBtns = document.querySelectorAll('.tour-dot-btn[data-tour-btn]');
  const tourLabel = document.querySelector('#tour-stage-label');
  const tourZoomBtn = document.querySelector('#tour-zoom-btn');

  const tourMeta = [
    { label: '01 / Home Launcher', src: '/assets/screenshots/dashboard.jpg?v=1.2.2', caption: 'Home Launcher — Big tiles, age filter bar, timer, and PIN Exit.' },
    { label: '02 / Pocket Buddy', src: '/assets/screenshots/pocket-buddy.jpg?v=1.2.2', caption: 'Pocket Buddy — Care for pets, change weather scenes, and play offline voice repeat.' },
    { label: '03 / Rainbow Piano', src: '/assets/screenshots/piano.jpg?v=1.2.2', caption: 'Rainbow Piano — Play-along notes mapped to keys A–L and Q–Y.' },
    { label: '04 / Kids Browser', src: '/assets/screenshots/watch.jpg', caption: 'Kids Browser — Approved websites only with no address bar.' },
    { label: '05 / Parent PIN Exit', src: '/assets/screenshots/pin-exit.jpg?v=1.2.2', caption: 'Parent PIN Exit — Unlocks your desktop cleanly when playtime wraps up.' }
  ];

  function setActiveTourStep(idx) {
    const safeIdx = Math.max(0, Math.min(tourMeta.length - 1, idx));
    tourSteps.forEach((step) => {
      step.classList.toggle('is-active', Number(step.dataset.tourIndex) === safeIdx);
    });
    tourImgs.forEach((img) => {
      img.classList.toggle('is-active', Number(img.dataset.tourImg) === safeIdx);
    });
    tourBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', String(Number(btn.dataset.tourBtn) === safeIdx));
    });
    const meta = tourMeta[safeIdx];
    if (tourLabel) tourLabel.textContent = meta.label;
    if (tourZoomBtn) {
      tourZoomBtn.setAttribute('data-src', meta.src);
      tourZoomBtn.setAttribute('data-caption', meta.caption);
    }
  }

  if (tourSteps.length) {
    tourSteps.forEach((step) => {
      step.addEventListener('click', () => {
        if (window.innerWidth >= 1024) {
          setActiveTourStep(Number(step.dataset.tourIndex));
        }
      });
    });

    tourBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tourBtn);
        setActiveTourStep(idx);
        const targetStep = tourSteps[idx];
        if (targetStep && window.innerWidth >= 1024) {
          targetStep.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
      });
    });

    // Observe scroll position through chapters on desktop
    if ('IntersectionObserver' in window) {
      const tourObserver = new IntersectionObserver(
        (entries) => {
          if (window.innerWidth < 1024) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveTourStep(Number(entry.target.dataset.tourIndex));
            }
          });
        },
        { rootMargin: '-32% 0px -46% 0px', threshold: 0.05 }
      );
      tourSteps.forEach((step) => tourObserver.observe(step));
    }
  }

  /* ------------------------------------------------------------------------
     Smooth Reveal & Clip-Unmask (IntersectionObserver baseline)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal], [data-unmask]');
  if (revealEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      // Failsafe: ensure above-the-fold or fast-jumped elements never stay hidden
      setTimeout(() => {
        revealEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.15) {
            el.classList.add('is-in');
          }
        });
      }, 450);
    }
  }

  /* ------------------------------------------------------------------------
     Cinematic Tier: Lenis + GSAP ScrollTrigger (Desktop, motion-enabled)
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Lenis smooth inertia scroll synced strictly with GSAP ticker
    if (typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5
      });

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      // Smooth anchor links via Lenis
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const id = anchor.getAttribute('href');
          if (!id || id === '#') return;
          const target = document.querySelector(id);
          if (target) {
            e.preventDefault();
            lenis.scrollTo(target, { offset: -72 });
          }
        });
      });
    }

    // Desktop-only staggered entrance & scrubbed exit on Hero Mosaic
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const heroMosaic = document.querySelector('#hero-mosaic');
      if (heroMosaic) {
        const tiles = heroMosaic.querySelectorAll('.hm-tile');
        const intro = gsap.from(tiles, {
          y: 24,
          opacity: 0,
          scale: 0.96,
          duration: 0.65,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
        const heroTween = gsap.to(heroMosaic, {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.65
          }
        });
        return () => {
          intro.kill();
          heroTween.kill();
        };
      }
      return undefined;
    });

    // Subtle wordmark horizontal drift in footer
    const wordmark = document.querySelector('.footer-wordmark');
    if (wordmark) {
      gsap.fromTo(
        wordmark,
        { xPercent: -3 },
        {
          xPercent: 2,
          ease: 'none',
          scrollTrigger: {
            trigger: '.site-footer',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.8
          }
        }
      );
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ------------------------------------------------------------------------
     Magnetic Buttons (Layered Pull on Fine Pointer Only)
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && isFinePointer) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const inner = btn.querySelector('.btn-inner');
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate3d(${(dx * 0.16).toFixed(2)}px, ${(dy * 0.16).toFixed(2)}px, 0)`;
        if (inner) {
          inner.style.transform = `translate3d(${(dx * 0.08).toFixed(2)}px, ${(dy * 0.08).toFixed(2)}px, 0)`;
        }
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
        if (inner) inner.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     Accessible FAQ Accordions
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      item.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ------------------------------------------------------------------------
     Print Button (Privacy Policy)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-print]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* ------------------------------------------------------------------------
     Contact Form (Client-side mailto + Clipboard Copy; Zero Fake Backend)
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    const buildSummary = () => {
      const name = contactForm.querySelector('#c-name').value.trim();
      const email = contactForm.querySelector('#c-email').value.trim();
      const topic = contactForm.querySelector('#c-topic').value;
      const msg = contactForm.querySelector('#c-message').value.trim();

      const subject = `[Kuddle Kids] ${topic} — ${name || 'Parent Inquiry'}`;
      const body = [
        `Name: ${name || '(not provided)'}`,
        `Reply Email: ${email || '(not provided)'}`,
        `Topic: ${topic}`,
        `App Version: Kuddle Kids v1.2.2 (Windows / macOS)`,
        '',
        msg
      ].join('\n');

      return { name, email, topic, msg, subject, body };
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;
      const { subject, body } = buildSummary();
      const mailto = `mailto:${encodeURIComponent(SUPPORT_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      showToast('Opening your email app...');
    });

    const copyBtn = document.querySelector('#copy-message-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!contactForm.reportValidity()) return;
        const { subject, body } = buildSummary();
        const text = `To: ${SUPPORT_EMAIL}\nSubject: ${subject}\n\n${body}`;
        try {
          await navigator.clipboard.writeText(text);
          showToast('Message copied to clipboard.');
        } catch {
          showToast('Please copy your message manually.');
        }
      });
    }
  }
})();
