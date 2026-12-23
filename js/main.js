/* ============================================
   MAIN.JS — site interactivity
   Organized as small, independent modules.
   Each module checks for its own DOM before running.
   ============================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Skill data (rendered from JS to keep markup DRY) ---------- */
  const SKILLS = [
    { name: 'C++', level: 'Current focus', icon: 'M12 2 21 7v10l-9 5-9-5V7l9-5Z M8 12h8 M12 8v8' },
    { name: 'Data Structures & Algorithms', level: 'Actively practicing', icon: 'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z' },
    { name: 'Python', level: 'Project experience', icon: 'M9 3h6a3 3 0 0 1 3 3v3H9v1h9a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-2v-3a3 3 0 0 0-3-3H9a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z' },
    { name: 'Java', level: 'Learning', icon: 'M7 9h10v6a5 5 0 0 1-10 0V9Z M17 11h2a2 2 0 0 1 0 4h-2 M8 3c4 1-1 3 3 5' },
    { name: 'Machine Learning', level: 'Applied in projects', icon: 'M12 2a4 4 0 0 1 4 4c0 1-.4 1.9-1 2.6.6.7 1 1.6 1 2.6a4 4 0 0 1-1 2.6c.6.7 1 1.6 1 2.6a4 4 0 0 1-8 0c0-1 .4-1.9 1-2.6a3.98 3.98 0 0 1-1-2.6c0-1 .4-1.9 1-2.6A3.98 3.98 0 0 1 8 6a4 4 0 0 1 4-4Z M12 22v-4' },
    { name: 'Computer Vision', level: 'Applied in projects', icon: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z' },
    { name: 'Git & GitHub', level: 'Open-source contribution', icon: 'M12 2 2 12l10 10 10-10L12 2Zm0 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-3 3.5 1.5 1.5M15 10l-1.5 1.5M12 12.5V16a1.5 1.5 0 1 0 3 0' },
    { name: 'SQL', level: 'Learning', icon: 'M4 5c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3Zm0 0v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5 M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3' },
    { name: 'HTML / CSS / JavaScript', level: 'Built this portfolio', icon: 'm8 5-5 7 5 7 M16 5l5 7-5 7 M14 3l-4 18' }
  ];;

  function renderSkills() {
    const grid = document.querySelector('.skills__grid');
    if (!grid) return;

    const frag = document.createDocumentFragment();
    SKILLS.forEach((skill, i) => {
      const card = document.createElement('div');
      card.className = 'skill-card';
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--reveal-delay', `${(i % 4) * 60}ms`);
      card.innerHTML = `
        <div class="skill-card__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="${skill.icon}"/>
          </svg>
        </div>
        <span class="skill-card__name">${skill.name}</span>
        <span class="skill-card__level">${skill.level}</span>
      `;
      frag.appendChild(card);
    });
    grid.appendChild(frag);

    // newly injected [data-reveal] nodes need observing
    observeReveals();
  }

  /* ---------- Loader ---------- */

  /* ---------- Sticky nav + active link + progress bar ---------- */
  function initNav() {
    const nav = document.getElementById('nav');
    const progress = document.getElementById('scrollProgress');
    const links = document.querySelectorAll('.nav__link');
    const sections = Array.from(links)
      .map(l => document.getElementById(l.dataset.section))
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (nav) nav.classList.toggle('is-scrolled', scrollY > 40);
      if (progress) progress.style.width = `${docHeight > 0 ? (scrollY / docHeight) * 100 : 0}%`;

      // back to top visibility
      const toTop = document.getElementById('toTop');
      if (toTop) toTop.classList.toggle('is-visible', scrollY > 600);

      // active link (find last section whose top has passed the trigger line)
      let current = sections[0];
      const triggerLine = scrollY + window.innerHeight * 0.35;
      for (const sec of sections) {
        if (sec.offsetTop <= triggerLine) current = sec;
      }
      links.forEach(l => l.classList.toggle('active-link', l.dataset.section === current?.id));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const burger = document.getElementById('burger');
    const menu = document.getElementById('mobileMenu');
    if (!burger || !menu) return;

    function close() {
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function toggle() {
      const isOpen = burger.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
      menu.classList.toggle('is-open', isOpen);
      menu.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    burger.addEventListener('click', toggle);
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- Typewriter ---------- */
  function initTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;

    const words = ['C++ & DSA learner', 'Open-source contributor', 'AI/ML project builder', 'Computer Vision explorer', 'Python project builder'];

    if (prefersReducedMotion) {
      el.textContent = words[0];
      return;
    }

    let wordIndex = 0, charIndex = 0, isDeleting = false;

    function tick() {
      const current = words[wordIndex];
      if (!isDeleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          isDeleting = true;
          setTimeout(tick, 1600);
          return;
        }
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
      }
      setTimeout(tick, isDeleting ? 35 : 65);
    }
    tick();
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  let revealObserver;
  function observeReveals() {
    const els = document.querySelectorAll('[data-reveal]:not(.is-observed)');
    if (!els.length) return;

    if (prefersReducedMotion) {
      els.forEach(el => el.classList.add('is-visible', 'is-observed'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    }

    els.forEach(el => {
      const delayAttr = el.getAttribute('data-reveal-delay');
      if (delayAttr) el.style.setProperty('--reveal-delay', `${delayAttr}ms`);
      el.classList.add('is-observed');
      revealObserver.observe(el);
    });
  }

  /* ---------- Animated counters ---------- */

  /* ---------- Timeline fill on scroll ---------- */
  function initTimelineFill() {
    const timeline = document.querySelector('.timeline');
    const fill = document.getElementById('timelineFill');
    if (!timeline || !fill) return;

    function update() {
      const rect = timeline.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const total = rect.height;
      const visible = Math.min(Math.max(viewportH * 0.7 - rect.top, 0), total);
      const pct = total > 0 ? (visible / total) * 100 : 0;
      fill.style.height = `${pct}%`;
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Cursor glow (desktop, hover-capable only) ---------- */

  /* ---------- Back to top ---------- */
  function initToTop() {
    const btn = document.getElementById('toTop');
    if (!btn) return;
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Smooth anchor scroll (accounts for fixed nav) ---------- */
  function initSmoothAnchors() {
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - (navH - 8);
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderSkills();
    initNav();
    initMobileMenu();
    initTypewriter();
    observeReveals();
    initTimelineFill();
    initToTop();
    initSmoothAnchors();
  });
})();
