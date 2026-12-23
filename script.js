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
      glyph: '\u2726',
      greeting: 'Gong Xi Fa Cai \u00b7 Chinese New Year'
    },
    raya: {
      name: 'Hari Raya',
      glyph: '\u263d',
      greeting: 'Selamat Hari Raya Aidilfitri'
    },
    merdeka: {
      name: 'Merdeka & Malaysia Day',
      glyph: '\u2734',
      greeting: 'Merdeka & Malaysia Day'
    },
    deepavali: {
      name: 'Deepavali',
      glyph: '\u2727',
      greeting: 'Happy Deepavali \u00b7 Festival of Lights'
    },
    christmas: {
      name: 'Christmas',
      glyph: '\u2744',
      greeting: 'Merry Christmas & Happy Holidays'
    },
    'new-year': {
      name: 'New Year',
      glyph: '\u2728',
      greeting: 'Happy New Year'
    },
    none: {
      name: 'Classic',
      glyph: '',
      greeting: ''
    }
  };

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
    let width = 0;
    let height = 0;
    let dpr = 1;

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
            ? ['rgba(236,246,255,0.72)', 'rgba(176,220,246,0.58)', 'rgba(138,210,182,0.48)']
            : ['rgba(74,126,158,0.48)', 'rgba(29,85,66,0.34)', 'rgba(116,162,194,0.52)'];
        case 'cny':
          return dark
            ? ['rgba(242,106,96,0.58)', 'rgba(245,194,86,0.62)', 'rgba(250,168,160,0.46)']
            : ['rgba(184,38,38,0.38)', 'rgba(214,152,34,0.46)', 'rgba(224,96,96,0.34)'];
        case 'raya':
          return dark
            ? ['rgba(112,202,166,0.58)', 'rgba(238,196,90,0.6)', 'rgba(172,228,204,0.44)']
            : ['rgba(24,108,78,0.38)', 'rgba(202,152,36,0.48)', 'rgba(66,152,118,0.36)'];
        case 'merdeka':
          return dark
            ? ['rgba(244,200,76,0.62)', 'rgba(128,174,240,0.54)', 'rgba(232,90,100,0.46)']
            : ['rgba(25,56,107,0.38)', 'rgba(204,41,54,0.34)', 'rgba(212,158,24,0.48)'];
        case 'deepavali':
          return dark
            ? ['rgba(248,180,64,0.64)', 'rgba(204,158,238,0.54)', 'rgba(255,214,122,0.58)']
            : ['rgba(218,134,20,0.48)', 'rgba(104,46,128,0.36)', 'rgba(236,172,42,0.46)'];
        case 'new-year':
          return dark
            ? ['rgba(242,204,110,0.66)', 'rgba(170,200,246,0.52)', 'rgba(252,236,180,0.58)']
            : ['rgba(202,152,38,0.48)', 'rgba(34,56,89,0.34)', 'rgba(224,180,72,0.46)'];
        default:
          return [];
      }
    }

    function createParticle(season, randomY) {
      const colors = getPalette(season);
      const color = colors[Math.floor(Math.random() * colors.length)] || 'rgba(120,140,160,0.4)';
      const fallsDown = season === 'christmas';
      const isFloatingOrb = season === 'cny' || season === 'deepavali' || season === 'new-year';
      const size = season === 'christmas'
        ? 5.5 + Math.random() * 8.5
        : 6.0 + Math.random() * 8.5;

      let y = randomY ? Math.random() * height : (fallsDown ? -28 : height + 28);
      if (!randomY && !fallsDown && !isFloatingOrb) {
        y = Math.random() * height;
      }

      return {
        x: Math.random() * width,
        y: y,
        size: size,
        speedY: fallsDown
          ? 0.38 + Math.random() * 0.65
          : -(0.24 + Math.random() * 0.48),
        speedX: (Math.random() - 0.5) * 0.28,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.008 + Math.random() * 0.014,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.01,
        color: color,
        variant: Math.random()
      };
    }

    function initParticles(season) {
      const count = width < 680 ? 30 : 52;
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

    function renderFrame(animate) {
      ctx.clearRect(0, 0, width, height);
      if (activeSeason === 'none') return;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (animate) {
          p.phase += p.phaseSpeed;
          p.x += p.speedX + Math.sin(p.phase) * 0.35;
          p.y += p.speedY;
          p.rot += p.rotSpeed;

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

      if (animate && !document.hidden) {
        rafId = window.requestAnimationFrame(function () {
          renderFrame(true);
        });
      }
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      ctx.clearRect(0, 0, width, height);
    }

    function start(season) {
      stop();
      activeSeason = season;
      if (season === 'none') return;
      resize();
      initParticles(season);
      if (prefersReducedMotion) {
        renderFrame(false);
      } else {
        renderFrame(true);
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
      } else if (activeSeason !== 'none' && !prefersReducedMotion && rafId === null) {
        renderFrame(true);
      }
    });

    return { start: start, stop: stop };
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
