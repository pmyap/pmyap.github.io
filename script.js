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

  /* 2b. Smooth Back-to-Top for Header Brand & Footer Links */
  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      closeMobileMenu();
      const reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
      if (window.location.hash) {
        try {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (e) {}
      }
    });
  });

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

  function setMenuOpen(menu, isOpen) {
    menu.classList.toggle('is-open', isOpen);
    const trigger = menu.querySelector('.resume-menu-trigger');
    const dropdown = menu.querySelector('.resume-dropdown');
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(isOpen));
    }
    if (dropdown) {
      dropdown.hidden = !isOpen;
    }
  }

  function closeAllResumeMenus() {
    resumeMenus.forEach(function (menu) {
      setMenuOpen(menu, false);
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
        setMenuOpen(menu, true);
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
        setMenuOpen(menu, false);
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

  /* 8. Malaysia Calendar Seasonal Themes & Ambient Canvas */
  const VALID_SEASONS = ['cny', 'raya', 'merdeka', 'deepavali', 'christmas', 'new-year', 'none'];

  const SEASON_META = {
    cny: {
      name: 'Chinese New Year',
      glyph: '\ud83c\udfee',
      greeting: 'Gong Xi Fa Cai \u00b7 Chinese New Year'
    },
    raya: {
      name: 'Hari Raya',
      glyph: '\ud83c\udf19',
      greeting: 'Selamat Hari Raya Aidilfitri'
    },
    merdeka: {
      name: 'Merdeka & Malaysia Day',
      glyph: '\ud83c\uddf2\ud83c\uddfe',
      greeting: 'Merdeka & Malaysia Day'
    },
    deepavali: {
      name: 'Deepavali',
      glyph: '\ud83e\ude94',
      greeting: 'Happy Deepavali \u00b7 Festival of Lights'
    },
    christmas: {
      name: 'Christmas',
      glyph: '\ud83c\udf84',
      greeting: 'Merry Christmas & Happy Holidays'
    },
    'new-year': {
      name: 'New Year',
      glyph: '\ud83c\udf86',
      greeting: 'Happy New Year'
    },
    none: {
      name: 'Classic',
      glyph: '',
      greeting: ''
    }
  };

  function getSeasonalDecorSvg(season) {
    switch (season) {
      case 'christmas':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,6 Q150,52 300,12 Q450,54 600,14 Q750,54 900,12 Q1050,52 1210,6" fill="none" stroke="#1e5c45" stroke-width="2.6" opacity="0.65"/>' +
          '<path d="M-10,10 Q150,56 300,16 Q450,58 600,18 Q750,58 900,16 Q1050,56 1210,10" fill="none" stroke="#c89a2e" stroke-width="1.2" stroke-dasharray="6 8" opacity="0.55"/>' +
          // Twinkling fairy light bulbs along the swag
          '<g class="decor-twinkle" style="color:#d63447"><line x1="75" y1="24" x2="75" y2="34" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="75" cy="40" rx="5" ry="7" fill="#d63447"/></g>' +
          '<g class="decor-twinkle-2" style="color:#f4b938"><line x1="150" y1="32" x2="150" y2="43" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="150" cy="49" rx="5.5" ry="7.5" fill="#f4b938"/></g>' +
          '<g class="decor-twinkle-3" style="color:#38a37f"><line x1="225" y1="25" x2="225" y2="35" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="225" cy="41" rx="5" ry="7" fill="#38a37f"/></g>' +
          '<g class="decor-sway"><line x1="300" y1="12" x2="300" y2="42" stroke="#c89a2e" stroke-width="1.4"/><circle cx="300" cy="54" r="12" fill="#c82d3c"/><circle cx="296" cy="50" r="3.2" fill="rgba(255,255,255,0.4)"/><rect x="296" y="40" width="8" height="4" rx="1" fill="#e5b23a"/></g>' +
          '<g class="decor-twinkle" style="color:#4ca2e0"><line x1="375" y1="27" x2="375" y2="37" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="375" cy="43" rx="5" ry="7" fill="#4ca2e0"/></g>' +
          '<g class="decor-twinkle-3" style="color:#d63447"><line x1="450" y1="34" x2="450" y2="44" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="450" cy="50" rx="5.5" ry="7.5" fill="#d63447"/></g>' +
          '<g class="decor-twinkle-2" style="color:#f4b938"><line x1="525" y1="27" x2="525" y2="37" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="525" cy="43" rx="5" ry="7" fill="#f4b938"/></g>' +
          '<g class="decor-sway-alt"><line x1="600" y1="14" x2="600" y2="44" stroke="#c89a2e" stroke-width="1.4"/><polygon points="600,40 604,51 615,51 606,58 609,69 600,62 591,69 594,58 585,51 596,51" fill="#e5b23a"/></g>' +
          '<g class="decor-twinkle" style="color:#38a37f"><line x1="675" y1="27" x2="675" y2="37" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="675" cy="43" rx="5" ry="7" fill="#38a37f"/></g>' +
          '<g class="decor-twinkle-2" style="color:#d63447"><line x1="750" y1="34" x2="750" y2="44" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="750" cy="50" rx="5.5" ry="7.5" fill="#d63447"/></g>' +
          '<g class="decor-twinkle-3" style="color:#4ca2e0"><line x1="825" y1="27" x2="825" y2="37" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="825" cy="43" rx="5" ry="7" fill="#4ca2e0"/></g>' +
          '<g class="decor-sway"><line x1="900" y1="12" x2="900" y2="42" stroke="#c89a2e" stroke-width="1.4"/><circle cx="900" cy="54" r="12" fill="#186a4c"/><circle cx="896" cy="50" r="3.2" fill="rgba(255,255,255,0.4)"/><rect x="896" y="40" width="8" height="4" rx="1" fill="#e5b23a"/></g>' +
          '<g class="decor-twinkle-2" style="color:#f4b938"><line x1="975" y1="25" x2="975" y2="35" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="975" cy="41" rx="5" ry="7" fill="#f4b938"/></g>' +
          '<g class="decor-twinkle" style="color:#d63447"><line x1="1050" y1="32" x2="1050" y2="43" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="1050" cy="49" rx="5.5" ry="7.5" fill="#d63447"/></g>' +
          '<g class="decor-twinkle-3" style="color:#38a37f"><line x1="1125" y1="24" x2="1125" y2="34" stroke="#1e5c45" stroke-width="1.4"/><ellipse cx="1125" cy="40" rx="5" ry="7" fill="#38a37f"/></g>' +
          '</svg>'
        );

      case 'cny':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,6 Q200,38 400,10 Q600,38 800,10 Q1000,38 1210,6" fill="none" stroke="#d49b27" stroke-width="2" opacity="0.72"/>' +
          // Hanging Red & Gold Paper Lanterns
          '<g class="decor-sway"><line x1="120" y1="18" x2="120" y2="32" stroke="#d49b27" stroke-width="1.6"/><rect x="112" y="30" width="16" height="4" rx="1.5" fill="#e6ac2e"/><ellipse cx="120" cy="51" rx="17" ry="18" fill="#c92127"/><ellipse cx="120" cy="51" rx="9" ry="17.5" fill="none" stroke="#f0bc42" stroke-width="1.1" opacity="0.8"/><rect x="112" y="67" width="16" height="4" rx="1.5" fill="#e6ac2e"/><line x1="120" y1="71" x2="120" y2="87" stroke="#e6ac2e" stroke-width="2"/><line x1="116" y1="72" x2="115" y2="85" stroke="#c92127" stroke-width="1.2"/><line x1="124" y1="72" x2="125" y2="85" stroke="#c92127" stroke-width="1.2"/></g>' +
          '<g class="decor-sway-alt"><line x1="360" y1="12" x2="360" y2="26" stroke="#d49b27" stroke-width="1.5"/><rect x="354" y="25" width="12" height="3.5" rx="1" fill="#e6ac2e"/><ellipse cx="360" cy="42" rx="13" ry="14.5" fill="#d92b30"/><ellipse cx="360" cy="42" rx="6.5" ry="14" fill="none" stroke="#f0bc42" stroke-width="1" opacity="0.8"/><rect x="354" y="55" width="12" height="3.5" rx="1" fill="#e6ac2e"/><line x1="360" y1="58.5" x2="360" y2="73" stroke="#e6ac2e" stroke-width="1.8"/></g>' +
          '<g class="decor-sway"><line x1="600" y1="24" x2="600" y2="36" stroke="#d49b27" stroke-width="1.6"/><rect x="593" y="34" width="14" height="3.5" rx="1" fill="#e6ac2e"/><ellipse cx="600" cy="52" rx="15" ry="16" fill="#b81d24"/><ellipse cx="600" cy="52" rx="7.5" ry="15.5" fill="none" stroke="#f0bc42" stroke-width="1" opacity="0.8"/><rect x="593" y="66" width="14" height="3.5" rx="1" fill="#e6ac2e"/><line x1="600" y1="70" x2="600" y2="85" stroke="#e6ac2e" stroke-width="2"/></g>' +
          '<g class="decor-sway-alt"><line x1="840" y1="12" x2="840" y2="26" stroke="#d49b27" stroke-width="1.5"/><rect x="834" y="25" width="12" height="3.5" rx="1" fill="#e6ac2e"/><ellipse cx="840" cy="42" rx="13" ry="14.5" fill="#d92b30"/><ellipse cx="840" cy="42" rx="6.5" ry="14" fill="none" stroke="#f0bc42" stroke-width="1" opacity="0.8"/><rect x="834" y="55" width="12" height="3.5" rx="1" fill="#e6ac2e"/><line x1="840" y1="58.5" x2="840" y2="73" stroke="#e6ac2e" stroke-width="1.8"/></g>' +
          '<g class="decor-sway"><line x1="1080" y1="18" x2="1080" y2="32" stroke="#d49b27" stroke-width="1.6"/><rect x="1072" y="30" width="16" height="4" rx="1.5" fill="#e6ac2e"/><ellipse cx="1080" cy="51" rx="17" ry="18" fill="#c92127"/><ellipse cx="1080" cy="51" rx="9" ry="17.5" fill="none" stroke="#f0bc42" stroke-width="1.1" opacity="0.8"/><rect x="1072" y="67" width="16" height="4" rx="1.5" fill="#e6ac2e"/><line x1="1080" y1="71" x2="1080" y2="87" stroke="#e6ac2e" stroke-width="2"/><line x1="1076" y1="72" x2="1075" y2="85" stroke="#c92127" stroke-width="1.2"/><line x1="1084" y1="72" x2="1085" y2="85" stroke="#c92127" stroke-width="1.2"/></g>' +
          // Gold coin & blossom accents
          '<circle cx="240" cy="24" r="5" fill="#f0bc42" class="decor-twinkle"/><circle cx="480" cy="24" r="4.5" fill="#f48b9c" class="decor-twinkle-2"/><circle cx="720" cy="24" r="4.5" fill="#f48b9c" class="decor-twinkle-3"/><circle cx="960" cy="24" r="5" fill="#f0bc42" class="decor-twinkle"/>' +
          '</svg>'
        );

      case 'raya':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,6 Q150,42 300,10 Q450,42 600,10 Q750,42 900,10 Q1050,42 1210,6" fill="none" stroke="#d4a734" stroke-width="1.9" opacity="0.72"/>' +
          // Hanging Ketupat Diamonds & Crescent Moons
          '<g class="decor-sway"><line x1="150" y1="24" x2="150" y2="38" stroke="#d4a734" stroke-width="1.4"/><polygon points="150,36 164,52 150,68 136,52" fill="#17855c" stroke="#e8bd46" stroke-width="1.4"/><line x1="143" y1="44" x2="157" y2="60" stroke="#e8bd46" stroke-width="1.1"/><line x1="157" y1="44" x2="143" y2="60" stroke="#e8bd46" stroke-width="1.1"/><line x1="147" y1="68" x2="144" y2="80" stroke="#17855c" stroke-width="1.5"/><line x1="153" y1="68" x2="156" y2="80" stroke="#17855c" stroke-width="1.5"/></g>' +
          '<g class="decor-sway-alt"><line x1="375" y1="20" x2="375" y2="38" stroke="#d4a734" stroke-width="1.3"/><path d="M380,38 A13,13 0 1,0 380,62 A10,10 0 1,1 380,38 Z" fill="#e8bd46"/></g>' +
          '<g class="decor-sway"><line x1="600" y1="10" x2="600" y2="36" stroke="#d4a734" stroke-width="1.5"/><polygon points="600,34 615,51 600,68 585,51" fill="#0f6b4a" stroke="#f0c954" stroke-width="1.5"/><line x1="592.5" y1="42.5" x2="607.5" y2="59.5" stroke="#f0c954" stroke-width="1.1"/><line x1="607.5" y1="42.5" x2="592.5" y2="59.5" stroke="#f0c954" stroke-width="1.1"/><line x1="597" y1="68" x2="594" y2="81" stroke="#0f6b4a" stroke-width="1.5"/><line x1="603" y1="68" x2="606" y2="81" stroke="#0f6b4a" stroke-width="1.5"/></g>' +
          '<g class="decor-sway-alt"><line x1="825" y1="20" x2="825" y2="38" stroke="#d4a734" stroke-width="1.3"/><path d="M830,38 A13,13 0 1,0 830,62 A10,10 0 1,1 830,38 Z" fill="#e8bd46"/></g>' +
          '<g class="decor-sway"><line x1="1050" y1="24" x2="1050" y2="38" stroke="#d4a734" stroke-width="1.4"/><polygon points="1050,36 1064,52 1050,68 1036,52" fill="#17855c" stroke="#e8bd46" stroke-width="1.4"/><line x1="1043" y1="44" x2="1057" y2="60" stroke="#e8bd46" stroke-width="1.1"/><line x1="1057" y1="44" x2="1043" y2="60" stroke="#e8bd46" stroke-width="1.1"/><line x1="1047" y1="68" x2="1044" y2="80" stroke="#17855c" stroke-width="1.5"/><line x1="1053" y1="68" x2="1056" y2="80" stroke="#17855c" stroke-width="1.5"/></g>' +
          // Twinkling golden stars
          '<polygon class="decor-twinkle" style="color:#f0c954" points="260,18 263,24 269,24 264,28 266,34 260,30 254,34 256,28 251,24 257,24" fill="#f0c954"/>' +
          '<polygon class="decor-twinkle-2" style="color:#f0c954" points="490,26 492,31 497,31 493,34 494,39 490,36 486,39 487,34 483,31 488,31" fill="#f0c954"/>' +
          '<polygon class="decor-twinkle-3" style="color:#f0c954" points="710,26 712,31 717,31 713,34 714,39 710,36 706,39 707,34 703,31 708,31" fill="#f0c954"/>' +
          '<polygon class="decor-twinkle" style="color:#f0c954" points="940,18 943,24 949,24 944,28 946,34 940,30 934,34 936,28 931,24 937,24" fill="#f0c954"/>' +
          '</svg>'
        );

      case 'merdeka':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,6 Q300,44 600,12 Q900,44 1210,6" fill="none" stroke="#143678" stroke-width="2" opacity="0.6"/>' +
          // Jalur Gemilang Pennant Bunting
          '<polygon points="60,14 106,20 80,50" fill="#143678" opacity="0.9"/>' +
          '<polygon points="122,22 168,26 143,56" fill="#d4202f" opacity="0.9"/>' +
          '<polygon points="184,27 230,30 206,60" fill="#f5be1d" opacity="0.95"/>' +
          '<polygon points="246,30 292,31 269,62" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' +
          '<polygon points="308,31 354,30 331,61" fill="#143678" opacity="0.9"/>' +
          '<polygon points="370,29 416,26 394,57" fill="#d4202f" opacity="0.9"/>' +
          '<polygon points="432,25 478,21 456,52" fill="#f5be1d" opacity="0.95"/>' +
          '<polygon points="494,19 540,15 519,46" fill="#143678" opacity="0.9"/>' +
          '<g class="decor-sway"><line x1="600" y1="12" x2="600" y2="34" stroke="#f5be1d" stroke-width="1.6"/><polygon points="600,30 605,43 618,43 608,51 612,64 600,56 588,64 592,51 582,43 595,43" fill="#f5be1d"/></g>' +
          '<polygon points="660,15 706,19 681,46" fill="#d4202f" opacity="0.9"/>' +
          '<polygon points="722,21 768,25 744,52" fill="#f5be1d" opacity="0.95"/>' +
          '<polygon points="784,26 830,29 806,57" fill="#143678" opacity="0.9"/>' +
          '<polygon points="846,30 892,31 869,61" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' +
          '<polygon points="908,31 954,30 931,62" fill="#d4202f" opacity="0.9"/>' +
          '<polygon points="970,30 1016,27 994,60" fill="#f5be1d" opacity="0.95"/>' +
          '<polygon points="1032,26 1078,22 1057,56" fill="#143678" opacity="0.9"/>' +
          '<polygon points="1094,20 1140,14 1120,50" fill="#d4202f" opacity="0.9"/>' +
          '</svg>'
        );

      case 'deepavali':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,6 Q150,48 300,12 Q450,48 600,12 Q750,48 900,12 Q1050,48 1210,6" fill="none" stroke="#e08a1e" stroke-width="2.4" opacity="0.75"/>' +
          // Marigold & Mango-Leaf Toran with Glowing Diya Accents
          '<circle cx="90" cy="24" r="8" fill="#f59e0b"/><circle cx="120" cy="28" r="7" fill="#ea580c"/><circle cx="150" cy="30" r="9" fill="#fbbf24"/><circle cx="180" cy="28" r="7" fill="#ea580c"/><circle cx="210" cy="24" r="8" fill="#f59e0b"/>' +
          '<g class="decor-sway"><line x1="300" y1="12" x2="300" y2="42" stroke="#d97706" stroke-width="1.5"/><path d="M286,52 Q300,66 314,52 Z" fill="#9a3412"/><ellipse class="decor-flame" cx="300" cy="45" rx="4.5" ry="7.5" fill="#fbbf24"/><ellipse class="decor-flame" cx="300" cy="47" rx="2.2" ry="4" fill="#fef3c7"/></g>' +
          '<circle cx="390" cy="24" r="8" fill="#f59e0b"/><circle cx="420" cy="28" r="7" fill="#ec4899"/><circle cx="450" cy="30" r="9" fill="#fbbf24"/><circle cx="480" cy="28" r="7" fill="#ec4899"/><circle cx="510" cy="24" r="8" fill="#f59e0b"/>' +
          '<g class="decor-sway-alt"><line x1="600" y1="12" x2="600" y2="42" stroke="#d97706" stroke-width="1.5"/><path d="M585,53 Q600,68 615,53 Z" fill="#6c2488"/><ellipse class="decor-flame" cx="600" cy="45" rx="5" ry="8" fill="#fbbf24"/><ellipse class="decor-flame" cx="600" cy="47" rx="2.5" ry="4.5" fill="#fef3c7"/></g>' +
          '<circle cx="690" cy="24" r="8" fill="#f59e0b"/><circle cx="720" cy="28" r="7" fill="#ec4899"/><circle cx="750" cy="30" r="9" fill="#fbbf24"/><circle cx="780" cy="28" r="7" fill="#ec4899"/><circle cx="810" cy="24" r="8" fill="#f59e0b"/>' +
          '<g class="decor-sway"><line x1="900" y1="12" x2="900" y2="42" stroke="#d97706" stroke-width="1.5"/><path d="M886,52 Q900,66 914,52 Z" fill="#9a3412"/><ellipse class="decor-flame" cx="900" cy="45" rx="4.5" ry="7.5" fill="#fbbf24"/><ellipse class="decor-flame" cx="900" cy="47" rx="2.2" ry="4" fill="#fef3c7"/></g>' +
          '<circle cx="990" cy="24" r="8" fill="#f59e0b"/><circle cx="1020" cy="28" r="7" fill="#ea580c"/><circle cx="1050" cy="30" r="9" fill="#fbbf24"/><circle cx="1080" cy="28" r="7" fill="#ea580c"/><circle cx="1110" cy="24" r="8" fill="#f59e0b"/>' +
          '</svg>'
        );

      case 'new-year':
        return (
          '<svg class="seasonal-garland-svg" viewBox="0 0 1200 92" preserveAspectRatio="xMidYMin slice">' +
          '<path d="M-10,8 Q200,44 400,12 Q600,44 800,12 Q1000,44 1210,8" fill="none" stroke="#dfb23d" stroke-width="1.8" opacity="0.72"/>' +
          '<polygon class="decor-twinkle" style="color:#f0c343" points="140,24 144,35 155,39 144,43 140,54 136,43 125,39 136,35" fill="#f0c343"/>' +
          '<polygon class="decor-twinkle-2" style="color:#60a5fa" points="300,26 303,33 310,36 303,39 300,46 297,39 290,36 297,33" fill="#60a5fa"/>' +
          '<polygon class="decor-twinkle-3" style="color:#f472b6" points="460,24 464,34 474,38 464,42 460,52 456,42 446,38 456,34" fill="#f472b6"/>' +
          '<polygon class="decor-twinkle" style="color:#f0c343" points="600,28 605,40 617,45 605,50 600,62 595,50 583,45 595,40" fill="#f0c343"/>' +
          '<polygon class="decor-twinkle-2" style="color:#60a5fa" points="740,24 744,34 754,38 744,42 740,52 736,42 726,38 736,34" fill="#60a5fa"/>' +
          '<polygon class="decor-twinkle-3" style="color:#f472b6" points="900,26 903,33 910,36 903,39 900,46 897,39 890,36 897,33" fill="#f472b6"/>' +
          '<polygon class="decor-twinkle" style="color:#f0c343" points="1060,24 1064,35 1075,39 1064,43 1060,54 1056,43 1045,39 1056,35" fill="#f0c343"/>' +
          '</svg>'
        );

      default:
        return '';
    }
  }

  // Accurate Malaysia festive date windows (YYYY-MM-DD, MYT UTC+8)
  const LUNAR_RANGES = {
    cny: [
      ['2026-02-10', '2026-03-03'],
      ['2027-01-30', '2027-02-20'],
      ['2028-01-19', '2028-02-09'],
      ['2029-02-06', '2029-02-14'],
      ['2030-01-27', '2030-02-04']
    ],
    raya: [
      ['2026-03-15', '2026-04-03'],
      ['2027-03-05', '2027-03-24'],
      ['2028-02-22', '2028-03-12'],
      ['2029-02-15', '2029-03-01'],
      ['2030-02-05', '2030-02-19']
    ],
    deepavali: [
      ['2026-11-03', '2026-11-13'],
      ['2027-10-24', '2027-11-03'],
      ['2028-10-12', '2028-10-22'],
      ['2029-10-31', '2029-11-10'],
      ['2030-10-21', '2030-10-31']
    ]
  };

  function getMalaysiaDateParts() {
    const myt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const y = myt.getUTCFullYear();
    const m = myt.getUTCMonth() + 1;
    const d = myt.getUTCDate();
    const pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return {
      year: y,
      month: m,
      day: d,
      iso: y + '-' + pad(m) + '-' + pad(d),
      md: m * 100 + d
    };
  }

  function inIsoRanges(iso, ranges) {
    return ranges.some(function (pair) {
      return iso >= pair[0] && iso <= pair[1];
    });
  }

  function detectMalaysiaSeason() {
    const now = getMalaysiaDateParts();
    if (now.md >= 1231 || now.md <= 104) return 'new-year';
    if (now.md >= 1212 && now.md <= 1230) return 'christmas';
    if (now.md >= 815 && now.md <= 917) return 'merdeka';
    if (inIsoRanges(now.iso, LUNAR_RANGES.cny)) return 'cny';
    if (inIsoRanges(now.iso, LUNAR_RANGES.raya)) return 'raya';
    if (inIsoRanges(now.iso, LUNAR_RANGES.deepavali)) return 'deepavali';
    return 'none';
  }

  function getGreetingForSeason(season) {
    if (season === 'merdeka') {
      const md = getMalaysiaDateParts().md;
      if (md >= 815 && md <= 902) return 'Selamat Hari Kebangsaan';
      if (md >= 903 && md <= 917) return 'Selamat Hari Malaysia';
    }
    return (SEASON_META[season] && SEASON_META[season].greeting) || '';
  }

  const seasonPicker = document.querySelector('[data-season-picker]');
  const seasonToggle = document.getElementById('season-toggle');
  const seasonDropdown = document.getElementById('season-dropdown');
  const seasonAutoLabel = document.getElementById('season-auto-label');
  const seasonOptions = Array.from(document.querySelectorAll('[data-season-choice]'));
  const seasonPill = document.getElementById('season-pill');
  const seasonPillGlyph = document.getElementById('season-pill-glyph');
  const seasonPillText = document.getElementById('season-pill-text');
  const seasonalDecor = document.getElementById('seasonal-decor');
  const seasonalCanvas = document.getElementById('seasonal-canvas');

  const detectedSeason = detectMalaysiaSeason();
  if (seasonAutoLabel) {
    const autoName = detectedSeason === 'none'
      ? 'Classic'
      : SEASON_META[detectedSeason].name;
    seasonAutoLabel.textContent = 'Auto (' + autoName + ')';
  }

  /* Ambient Canvas Particle Engine */
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ambientEngine = (function () {
    if (!seasonalCanvas || !seasonalCanvas.getContext) {
      return { start: function () {}, stop: function () {} };
    }
    const ctx = seasonalCanvas.getContext('2d');
    let rafId = null;
    let activeSeason = 'none';
    let particles = [];
    let bursts = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastTimestamp = 0;
    let burstCooldown = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      seasonalCanvas.width = Math.floor(width * dpr);
      seasonalCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function isDarkMode() {
      return root.getAttribute('data-theme') === 'dark';
    }

    function getPalette(season) {
      const dark = isDarkMode();
      switch (season) {
        case 'christmas':
          return dark
            ? ['rgba(240,248,255,0.82)', 'rgba(130,214,250,0.72)', 'rgba(116,216,178,0.68)', 'rgba(235,88,104,0.66)', 'rgba(248,202,86,0.72)']
            : ['rgba(46,124,174,0.58)', 'rgba(20,104,76,0.46)', 'rgba(204,46,62,0.48)', 'rgba(218,162,36,0.56)', 'rgba(92,162,214,0.62)'];
        case 'cny':
          return dark
            ? ['rgba(246,84,76,0.76)', 'rgba(250,198,74,0.8)', 'rgba(255,152,170,0.68)', 'rgba(242,126,56,0.7)']
            : ['rgba(196,30,36,0.56)', 'rgba(224,158,24,0.64)', 'rgba(236,104,132,0.52)', 'rgba(218,86,38,0.5)'];
        case 'raya':
          return dark
            ? ['rgba(94,218,168,0.76)', 'rgba(248,202,78,0.8)', 'rgba(162,238,206,0.66)', 'rgba(54,186,136,0.7)']
            : ['rgba(16,122,84,0.56)', 'rgba(214,160,28,0.64)', 'rgba(46,172,122,0.52)', 'rgba(236,188,64,0.6)'];
        case 'merdeka':
          return dark
            ? ['rgba(250,204,54,0.82)', 'rgba(108,168,255,0.74)', 'rgba(238,74,88,0.72)', 'rgba(242,246,255,0.62)']
            : ['rgba(20,58,136,0.54)', 'rgba(212,32,48,0.52)', 'rgba(226,168,18,0.66)', 'rgba(52,116,214,0.5)'];
        case 'deepavali':
          return dark
            ? ['rgba(252,184,48,0.84)', 'rgba(216,144,252,0.72)', 'rgba(248,104,168,0.72)', 'rgba(255,222,120,0.78)']
            : ['rgba(232,138,14,0.62)', 'rgba(116,38,146,0.52)', 'rgba(224,58,124,0.52)', 'rgba(246,176,34,0.64)'];
        case 'new-year':
          return dark
            ? ['rgba(250,206,86,0.84)', 'rgba(116,182,255,0.74)', 'rgba(248,118,176,0.74)', 'rgba(154,236,198,0.7)']
            : ['rgba(216,158,24,0.64)', 'rgba(38,94,186,0.5)', 'rgba(218,68,128,0.54)', 'rgba(238,186,52,0.62)'];
        default:
          return [];
      }
    }

    function spawnBurst(x, y, count) {
      if (activeSeason === 'none' || prefersReducedMotion) return;
      const colors = getPalette(activeSeason);
      const total = count || 22;
      for (let i = 0; i < total; i++) {
        const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 3.8;
        bursts.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          gravity: 0.06,
          size: 4 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          alpha: 1,
          decay: 0.016 + Math.random() * 0.014,
          color: colors[Math.floor(Math.random() * colors.length)] || 'rgba(240,180,50,0.8)',
          variant: Math.random()
        });
      }
    }

    function createParticle(season, randomY) {
      const colors = getPalette(season);
      const color = colors[Math.floor(Math.random() * colors.length)] || 'rgba(120,140,160,0.45)';
      const fallsDown = season === 'christmas';
      const isFloatingOrb = season === 'cny' || season === 'deepavali' || season === 'new-year';
      const size = season === 'christmas'
        ? 5.5 + Math.random() * 9.5
        : 6.5 + Math.random() * 9.5;

      let y = randomY ? Math.random() * height : (fallsDown ? -30 : height + 30);
      if (!randomY && !fallsDown && !isFloatingOrb) {
        y = Math.random() * height;
      }

      return {
        x: Math.random() * width,
        y: y,
        size: size,
        speedY: fallsDown
          ? 0.4 + Math.random() * 0.72
          : -(0.26 + Math.random() * 0.52),
        speedX: (Math.random() - 0.5) * 0.34,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.009 + Math.random() * 0.015,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        color: color,
        variant: Math.random()
      };
    }

    function initParticles(season) {
      const count = width < 680 ? 36 : 64;
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(season, true));
      }
    }

    function drawSnowflake(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.strokeStyle = p.color;
      ctx.fillStyle = p.color;
      if (p.variant > 0.35) {
        ctx.lineWidth = 1.45;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -p.size);
          ctx.moveTo(0, -p.size * 0.56);
          ctx.lineTo(p.size * 0.3, -p.size * 0.8);
          ctx.moveTo(0, -p.size * 0.56);
          ctx.lineTo(-p.size * 0.3, -p.size * 0.8);
          ctx.stroke();
          ctx.rotate(Math.PI / 3);
        }
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawStar(p, points) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      const outer = p.size;
      const inner = p.size * 0.42;
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / points;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawDiamond(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * 0.25);
      ctx.strokeStyle = p.color;
      ctx.fillStyle = p.color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.78, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.78, 0);
      ctx.closePath();
      if (p.variant > 0.45) {
        ctx.stroke();
        // Subtle ketupat cross-weave lines
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.39, -p.size * 0.5);
        ctx.lineTo(p.size * 0.39, p.size * 0.5);
        ctx.moveTo(p.size * 0.39, -p.size * 0.5);
        ctx.lineTo(-p.size * 0.39, p.size * 0.5);
        ctx.stroke();
      } else {
        ctx.fill();
      }
      ctx.restore();
    }

    function drawGlowOrb(p) {
      const transparent = p.color.replace(/[\d.]+\)$/, '0)');
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, transparent);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawLanternOrPetal(p) {
      if (p.variant > 0.62) {
        drawGlowOrb(p);
      } else if (p.variant > 0.32) {
        // Minimalist floating lantern silhouette
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, p.size * 0.92);
        ctx.lineTo(0, p.size * 1.45);
        ctx.stroke();
        ctx.restore();
      } else {
        // Soft plum blossom petal
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.78, p.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function renderFrame(animate, timestamp) {
      ctx.clearRect(0, 0, width, height);
      if (activeSeason === 'none') return;

      // Normalize animation speed to 60fps regardless of monitor refresh rate (60Hz / 120Hz / 144Hz / 240Hz)
      let dt = 1;
      if (animate && typeof timestamp === 'number') {
        if (lastTimestamp > 0) {
          dt = Math.min(Math.max((timestamp - lastTimestamp) / 16.667, 0.2), 2.5);
        }
        lastTimestamp = timestamp;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (animate) {
          p.phase += p.phaseSpeed * dt;
          p.x += (p.speedX + Math.sin(p.phase) * 0.35) * dt;
          p.y += p.speedY * dt;
          p.rot += p.rotSpeed * dt;

          if (p.speedY > 0 && p.y > height + 24) {
            particles[i] = createParticle(activeSeason, false);
          } else if (p.speedY < 0 && p.y < -24) {
            particles[i] = createParticle(activeSeason, false);
          }
          if (p.x < -24) p.x = width + 20;
          if (p.x > width + 24) p.x = -20;
        }

        switch (activeSeason) {
          case 'christmas':
            drawSnowflake(p);
            break;
          case 'cny':
            drawLanternOrPetal(p);
            break;
          case 'raya':
            if (p.variant > 0.45) drawDiamond(p);
            else drawStar(p, 4);
            break;
          case 'merdeka':
            if (p.variant > 0.4) drawStar(p, 5);
            else drawGlowOrb(p);
            break;
          case 'deepavali':
            if (p.variant > 0.35) drawGlowOrb(p);
            else drawDiamond(p);
            break;
          case 'new-year':
            if (p.variant > 0.45) drawStar(p, 4);
            else drawGlowOrb(p);
            break;
        }
      }

      // Periodic subtle celebration burst for New Year & Merdeka (~every 3 seconds)
      if (animate && (activeSeason === 'new-year' || activeSeason === 'merdeka')) {
        burstCooldown += dt;
        if (burstCooldown >= 180) {
          burstCooldown = 0;
          const bx = width * (0.12 + Math.random() * 0.76);
          const by = height * (0.14 + Math.random() * 0.34);
          spawnBurst(bx, by, 18);
        }
      }

      // Render interactive click / celebratory burst particles
      for (let j = bursts.length - 1; j >= 0; j--) {
        const b = bursts[j];
        if (animate) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vy += b.gravity * dt;
          b.vx *= Math.pow(0.985, dt);
          b.rot += b.rotSpeed * dt;
          b.alpha -= b.decay * dt;
        }
        if (b.alpha <= 0) {
          bursts.splice(j, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.alpha);
        if (activeSeason === 'christmas') {
          drawSnowflake(b);
        } else if (activeSeason === 'raya' || activeSeason === 'deepavali') {
          if (b.variant > 0.45) drawStar(b, 4);
          else drawDiamond(b);
        } else if (activeSeason === 'cny') {
          if (b.variant > 0.5) drawStar(b, 5);
          else drawLanternOrPetal(b);
        } else {
          drawStar(b, 5);
        }
        ctx.restore();
      }

      if (animate && !document.hidden) {
        rafId = window.requestAnimationFrame(function (ts) {
          renderFrame(true, ts);
        });
      }
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
      bursts = [];
      ctx.clearRect(0, 0, width, height);
    }

    function start(season) {
      stop();
      activeSeason = season;
      burstCooldown = 120;
      if (season === 'none') return;
      resize();
      initParticles(season);
      if (prefersReducedMotion) {
        renderFrame(false);
      } else {
        rafId = window.requestAnimationFrame(function (ts) {
          renderFrame(true, ts);
        });
      }
    }

    window.addEventListener('resize', function () {
      if (activeSeason !== 'none') {
        const hadNoSize = width === 0 || height === 0;
        resize();
        if (hadNoSize || particles.length === 0) {
          initParticles(activeSeason);
        }
        renderFrame(false);
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastTimestamp = 0;
      } else if (activeSeason !== 'none' && !prefersReducedMotion && rafId === null) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(function (ts) {
          renderFrame(true, ts);
        });
      }
    });

    return { start: start, stop: stop, burst: spawnBurst };
  })();

  let currentSeasonChoice = 'auto';

  function applySeason(choice, persist) {
    currentSeasonChoice = choice;
    const effective = choice === 'auto' ? detectedSeason : choice;
    root.setAttribute('data-season', effective);

    seasonOptions.forEach(function (opt) {
      const checked = opt.getAttribute('data-season-choice') === choice;
      opt.setAttribute('aria-checked', String(checked));
    });

    if (seasonToggle) {
      seasonToggle.classList.toggle('has-season', effective !== 'none');
      const label = effective === 'none'
        ? 'Malaysia seasonal theme (Classic)'
        : 'Malaysia seasonal theme (' + SEASON_META[effective].name + ')';
      seasonToggle.setAttribute('title', label);
    }

    if (seasonPill && seasonPillGlyph && seasonPillText) {
      if (effective === 'none') {
        seasonPill.hidden = true;
      } else {
        seasonPillGlyph.textContent = SEASON_META[effective].glyph;
        seasonPillText.textContent = getGreetingForSeason(effective);
        seasonPill.hidden = false;
      }
    }

    if (seasonalDecor) {
      if (effective === 'none') {
        seasonalDecor.innerHTML = '';
        seasonalDecor.hidden = true;
      } else {
        seasonalDecor.innerHTML = getSeasonalDecorSvg(effective);
        seasonalDecor.hidden = false;
      }
    }

    ambientEngine.start(effective);

    if (persist) {
      try {
        localStorage.setItem('seasonalTheme', choice);
      } catch (e) {}
    }
  }

  function setSeasonMenuOpen(isOpen) {
    if (!seasonToggle || !seasonDropdown) return;
    seasonToggle.setAttribute('aria-expanded', String(isOpen));
    seasonDropdown.hidden = !isOpen;
  }

  if (seasonToggle && seasonDropdown) {
    seasonToggle.addEventListener('click', function (event) {
      event.stopPropagation();
      const willOpen = seasonDropdown.hidden;
      closeAllResumeMenus();
      setSeasonMenuOpen(willOpen);
    });

    seasonOptions.forEach(function (option) {
      option.addEventListener('click', function () {
        const choice = option.getAttribute('data-season-choice') || 'auto';
        applySeason(choice, true);
        setSeasonMenuOpen(false);
      });
    });

    document.addEventListener('click', function (event) {
      if (seasonPicker && !seasonPicker.contains(event.target)) {
        setSeasonMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setSeasonMenuOpen(false);
      }
    });
  }

  // Fun interactive bursts on greeting pill click or open-space background click
  if (seasonPill) {
    seasonPill.addEventListener('click', function () {
      const rect = seasonPill.getBoundingClientRect();
      ambientEngine.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    });
  }

  document.addEventListener('click', function (event) {
    if (event.target.closest('a, button, input, textarea, select, [role="menu"]')) {
      return;
    }
    ambientEngine.burst(event.clientX, event.clientY, 16);
  });

  // Re-harmonize particle colors when Light/Dark mode toggles
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const effective = currentSeasonChoice === 'auto' ? detectedSeason : currentSeasonChoice;
      if (effective !== 'none') {
        ambientEngine.start(effective);
      }
    });
  }

  // Initialize season (supports ?season=cny preview param, then localStorage, then Auto MYT)
  (function initSeason() {
    let initial = 'auto';
    let shouldPersist = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const querySeason = params.get('season');
      if (querySeason && (querySeason === 'auto' || VALID_SEASONS.indexOf(querySeason) !== -1)) {
        initial = querySeason;
      } else {
        const saved = localStorage.getItem('seasonalTheme');
        if (saved && (saved === 'auto' || VALID_SEASONS.indexOf(saved) !== -1)) {
          initial = saved;
        }
      }
    } catch (e) {}
    applySeason(initial, shouldPersist);
  })();

  /* 9. Dynamic Footer Year */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
