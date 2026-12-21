/* ==========================================================================
   Kuddle Kids Website — Lightweight Vanilla JS
   ========================================================================== */

// Update this single value to change the default email target on /contact.
const SUPPORT_EMAIL = 'mail';
const GITHUB_ISSUES_URL = 'https://github.com/CodeShowOff/Kuddle/issues/new';

(function () {
  'use strict';

  // Sticky header shadow
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile menu toggle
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
  }

  // Toast helper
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

  // Lightbox for screenshots
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
  const lightboxCap = lightbox ? lightbox.querySelector('.lightbox-caption') : null;

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Kuddle Kids screenshot';
    if (lightboxCap) lightboxCap.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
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
    el.addEventListener('click', () => {
      const targetImg = el.matches('img') ? el : document.querySelector('#showcase-img');
      if (!targetImg) return;
      const cap = el.getAttribute('data-caption') || targetImg.getAttribute('alt') || '';
      openLightbox(targetImg.currentSrc || targetImg.src, cap);
    });
  });

  // Interactive App Preview Showcase
  const showcaseTabs = document.querySelectorAll('.showcase-tab');
  const showcaseImg = document.querySelector('#showcase-img');
  const showcaseTitle = document.querySelector('#showcase-title');
  const showcaseDesc = document.querySelector('#showcase-desc');
  const showcaseZoom = document.querySelector('#showcase-zoom');
  const showcaseLabel = document.querySelector('#showcase-bar-label');

  if (showcaseTabs.length && showcaseImg) {
    showcaseTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        showcaseTabs.forEach((t) => t.setAttribute('aria-selected', 'false'));
        tab.setAttribute('aria-selected', 'true');

        const src = tab.dataset.src;
        const title = tab.dataset.title;
        const desc = tab.dataset.desc;

        showcaseImg.src = src;
        showcaseImg.alt = title + ' — ' + desc;
        showcaseImg.setAttribute('data-caption', title + ' — ' + desc);
        if (showcaseTitle) showcaseTitle.textContent = title;
        if (showcaseDesc) showcaseDesc.textContent = desc;
        if (showcaseLabel) showcaseLabel.textContent = 'Kuddle Kids v1.0.0 — ' + title;
        if (showcaseZoom) showcaseZoom.setAttribute('data-caption', title + ' — ' + desc);
      });
    });
  }

  // FAQ Accordions
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      item.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // Print button on Privacy Policy
  document.querySelectorAll('[data-print]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  // Contact form (client-side mailto + copy helper; zero fake backend)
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
        `App Version: Kuddle Kids v1.0.0 (Windows)`,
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
      showToast('Opening your email app with your draft message...');
    });

    const copyBtn = document.querySelector('#copy-message-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!contactForm.reportValidity()) return;
        const { subject, body } = buildSummary();
        const text = `To: ${SUPPORT_EMAIL}\nSubject: ${subject}\n\n${body}`;
        try {
          await navigator.clipboard.writeText(text);
          showToast('Message copied to clipboard!');
        } catch {
          showToast('Could not access clipboard. Please copy your message manually.');
        }
      });
    }

    const ghBtn = document.querySelector('#open-github-issue-btn');
    if (ghBtn) {
      ghBtn.addEventListener('click', () => {
        const { subject, body } = buildSummary();
        const url = `${GITHUB_ISSUES_URL}?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }
})();
