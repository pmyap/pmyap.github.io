/* ==========================================================================
   Yap Poh Ming — Lightweight Site Interactions
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Light / Dark Theme Toggle */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  function updateThemeButton(theme) {
    if (!themeToggle) return;
    const isDark = theme === 'dark';
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
    themeToggle.setAttribute(
      'title',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  updateThemeButton(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      updateThemeButton(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  /* 2. Mobile Navigation Drawer */
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function closeMobileMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = primaryNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
    });

    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }

  /* 3. Sticky Navigation Active Section Highlight */
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const observedSections = navLinks
    .map(function (link) {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const matches = link.getAttribute('href') === '#' + sectionId;
      link.classList.toggle('is-active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0
      }
    );

    observedSections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* 4. Graceful Portrait Photo Fallback (Shows Monogram until assets/profile.jpg exists) */
  const portraitFrame = document.querySelector('[data-portrait-frame]');
  if (portraitFrame) {
    const img = portraitFrame.querySelector('.portrait-img');
    if (img) {
      const markLoaded = function () {
        if (img.naturalWidth > 0) {
          portraitFrame.classList.add('has-photo');
        }
      };
      const markFallback = function () {
        portraitFrame.classList.remove('has-photo');
        img.style.display = 'none';
      };

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          markFallback();
        }
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markFallback, { once: true });
      }
    }
  }

  /* 5. Project Domain Filters */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const selected = button.getAttribute('data-filter');

      filterButtons.forEach(function (btn) {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach(function (card) {
        const category = card.getAttribute('data-category');
        const show = selected === 'all' || category === selected;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* 6. One-Click Email Copy */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer = null;

  function showCopiedFeedback() {
    if (!copyBtn || !copyLabel) return;
    copyBtn.classList.add('is-copied');
    copyLabel.textContent = 'Copied!';
    if (copyStatus) {
      copyStatus.textContent = 'Email address copied to clipboard.';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyBtn.classList.remove('is-copied');
      copyLabel.textContent = 'Copy email';
      if (copyStatus) {
        copyStatus.textContent = '';
      }
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.getAttribute('data-email') || 'pmyap.wk@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopiedFeedback).catch(function () {
          fallbackCopy(email);
        });
      } else {
        fallbackCopy(email);
      }
    });
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showCopiedFeedback();
    } catch (e) {}
    document.body.removeChild(textarea);
  }

  /* 7. Two-Option Resume Menu & Generate PDF from Live Page */
  const resumeMenus = Array.from(document.querySelectorAll('[data-resume-menu]'));

  function closeAllResumeMenus() {
    resumeMenus.forEach(function (menu) {
      menu.classList.remove('is-open');
      const trigger = menu.querySelector('.resume-menu-trigger');
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  resumeMenus.forEach(function (menu) {
    const trigger = menu.querySelector('.resume-menu-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      const willOpen = !menu.classList.contains('is-open');
      closeAllResumeMenus();
      if (willOpen) {
        menu.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    menu.querySelectorAll('[role="menuitem"]').forEach(function (item) {
      item.addEventListener('click', function () {
        closeAllResumeMenus();
      });
    });
  });

  document.addEventListener('click', function (event) {
    resumeMenus.forEach(function (menu) {
      if (!menu.contains(event.target)) {
        menu.classList.remove('is-open');
        const trigger = menu.querySelector('.resume-menu-trigger');
        if (trigger) {
          trigger.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeAllResumeMenus();
    }
  });

  document.querySelectorAll('[data-print-resume]').forEach(function (button) {
    button.addEventListener('click', function () {
      closeAllResumeMenus();
      window.print();
    });
  });

  /* 8. Dynamic Footer Year */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
