(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function withIcon(element, iconClass, fallbackLabel = '') {
    if (!element || element.querySelector('i')) return;

    const safeLabel = fallbackLabel || element.textContent.trim();
    element.innerHTML = `<i class="fi ${iconClass}" aria-hidden="true"></i><span>${safeLabel}</span>`;
  }

  function decorateNavigation() {
    const logoTitle = document.querySelector('.logo h1');
    if (logoTitle && !logoTitle.querySelector('i')) {
      logoTitle.insertAdjacentHTML('afterbegin', '<i class="fi fi-rr-music logo-icon" aria-hidden="true"></i>');
    }

    const navIconMap = {
      'index.html': 'fi-rr-home',
      'music.html': 'fi-rr-music',
      'events.html': 'fi-rr-calendar',
      'memes.html': 'fi-rr-laugh',
      'login.html': 'fi-rr-sign-in-alt',
      'signup.html': 'fi-rr-user-add'
    };

    document.querySelectorAll('.nav-menu a').forEach((link) => {
      if (link.querySelector('i')) return;

      const href = link.getAttribute('href') || '';
      const iconClass = navIconMap[href];
      if (!iconClass) return;

      const label = link.textContent.trim();
      link.innerHTML = `<i class="fi ${iconClass} nav-icon" aria-hidden="true"></i><span>${label}</span>`;
    });
  }

  function decorateButtons() {
    document.querySelectorAll('#searchBtn').forEach((btn) => {
      const label = btn.textContent.trim() || 'Search';
      const normalized = label === 'Search' ? 'Search' : 'Search';
      withIcon(btn, 'fi-rr-search', normalized);
    });

    document.querySelectorAll('.back-btn').forEach((btn) => {
      withIcon(btn, 'fi-rr-arrow-left', btn.textContent.trim() || 'Back');
    });

    const tabIconMap = {
      trending: 'fi-rr-fire',
      latest: 'fi-rr-time-fast',
      'latest-live': 'fi-rr-signal-stream',
      pop: 'fi-rr-stars',
      'hip-hop': 'fi-rr-microphone',
      afrobeats: 'fi-rr-music-alt',
      all: 'fi-rr-apps',
      music: 'fi-rr-music',
      comedy: 'fi-rr-grin-stars',
      sports: 'fi-rr-football',
      art: 'fi-rr-palette',
      events: 'fi-rr-calendar',
      viral: 'fi-rr-bolt',
      local: 'fi-rr-marker'
    };

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      if (btn.querySelector('i')) return;
      const key = (btn.dataset.filter || '').toLowerCase();
      const iconClass = tabIconMap[key];
      if (!iconClass) return;
      btn.innerHTML = `<i class="fi ${iconClass}" aria-hidden="true"></i><span>${btn.textContent.trim()}</span>`;
    });
  }

  function decoratePlayerControls() {
    const controls = [
      { id: 'prevBtn', icon: 'fi-rr-step-backward', label: 'Previous' },
      { id: 'playPauseBtn', icon: 'fi-rr-play', label: 'Play' },
      { id: 'nextBtn', icon: 'fi-rr-step-forward', label: 'Next' }
    ];

    controls.forEach(({ id, icon, label }) => {
      const button = document.getElementById(id);
      if (!button) return;

      if (!button.querySelector('i')) {
        button.innerHTML = `<i class="fi ${icon}" aria-hidden="true"></i>`;
      }
      button.setAttribute('aria-label', label);
      button.classList.add('magnetic-button');
    });

    const volumeLabel = document.querySelector('.volume-control > span');
    if (volumeLabel && !volumeLabel.querySelector('i')) {
      volumeLabel.innerHTML = '<i class="fi fi-rr-volume-up" aria-hidden="true"></i>';
    }
  }

  function decorateHeadings() {
    const headingMap = [
      { selector: '.music-page .page-header h2', icon: 'fi-rr-music' },
      { selector: '.events-page .page-header h2', icon: 'fi-rr-calendar' },
      { selector: '.memes-page .page-header h2', icon: 'fi-rr-laugh' },
      { selector: '.album-page #albumTitle', icon: 'fi-rr-disc' }
    ];

    headingMap.forEach(({ selector, icon }) => {
      const heading = document.querySelector(selector);
      if (!heading || heading.querySelector('i')) return;
      heading.insertAdjacentHTML('afterbegin', `<i class="fi ${icon}" aria-hidden="true"></i> `);
    });
  }

  function createAmbientOrbs() {
    if (prefersReducedMotion || document.querySelector('.motion-orb-field')) return;

    const orbField = document.createElement('div');
    orbField.className = 'motion-orb-field';
    orbField.innerHTML = '<div class="motion-orb orb-a"></div><div class="motion-orb orb-b"></div>';
    document.body.prepend(orbField);
  }

  function markRevealTargets() {
    const selectors = [
      'section',
      '.discover-card',
      '.music-card',
      '.event-card',
      '.meme-card',
      '.track-item',
      '.auth-container',
      '.modal-content',
      '.content-grid > *',
      '.footer-col'
    ];

    const targets = new Set();
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => targets.add(el));
    });

    let idx = 0;
    targets.forEach((el) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 55, 360)}ms`);
      }
      idx += 1;
    });
  }

  function setupRevealObserver() {
    if (prefersReducedMotion) {
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -12% 0px'
      }
    );

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));
  }

  function setupTiltSurfaces() {
    const tiltTargets = document.querySelectorAll('.music-card, .event-card, .meme-card, .discover-card, .track-item, .auth-container');
    tiltTargets.forEach((el) => el.classList.add('tilt-surface'));

    if (prefersReducedMotion) return;

    tiltTargets.forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateX = (0.5 - y) * 6;
        const rotateY = (x - 0.5) * 8;
        el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  function setupMagneticButtons() {
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .search-btn, .auth-btn, .social-btn, .play-track-btn, .tab-btn, .like-btn');
    buttons.forEach((button) => button.classList.add('magnetic-button'));

    if (prefersReducedMotion) return;

    buttons.forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        button.style.transform = `translate3d(${x * 8}px, ${y * 8}px, 0)`;
      });

      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  }

  function setupScrollHeader() {
    const header = document.querySelector('.main-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 28) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initMotion() {
    document.body.classList.add('page-shell');
    createAmbientOrbs();
    decorateNavigation();
    decorateButtons();
    decoratePlayerControls();
    decorateHeadings();
    markRevealTargets();
    setupRevealObserver();
    setupTiltSurfaces();
    setupMagneticButtons();
    setupScrollHeader();
  }

  document.addEventListener('DOMContentLoaded', initMotion);
})();
