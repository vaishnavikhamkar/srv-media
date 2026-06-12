/**
 * Premier Schools Exhibition – scripts.js
 * Accessible sliders (keyboard + swipe + ARIA), logo marquee, mobile nav, tabs
 * WCAG 2.2 AA compliant
 */

/* =============================================
   UTILITY: Swipe detector
============================================= */
function SwipeDetector(el, onSwipeLeft, onSwipeRight) {
  let startX = 0, startY = 0, isDragging = false;

  function onStart(x, y) { startX = x; startY = y; isDragging = true; }
  function onEnd(x, y) {
    if (!isDragging) return;
    isDragging = false;
    const dx = x - startX, dy = y - startY;
    if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) onSwipeLeft(); else onSwipeRight();
  }

  el.addEventListener('touchstart', e => onStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  el.addEventListener('touchend',   e => onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY));
  el.addEventListener('mousedown',  e => onStart(e.clientX, e.clientY));
  el.addEventListener('mouseup',    e => onEnd(e.clientX, e.clientY));
}

/* =============================================
   HERO SLIDER (dual-axis: horizontal track + vertical dots)
============================================= */
(function () {
  const slider   = document.getElementById('hero-slider');
  if (!slider) return;

  const track    = document.getElementById('hero-track');
  const slides   = Array.from(track.querySelectorAll('.hero__slide'));
  const hDots    = Array.from(slider.querySelectorAll('.hero__dot'));
  const vBtns    = Array.from(slider.querySelectorAll('.hero__v-btn'));
  const prevBtn  = document.getElementById('hero-prev');
  const nextBtn  = document.getElementById('hero-next');
  const pauseBtn = document.getElementById('hero-pause');
  const liveReg  = document.getElementById('hero-live');

  const INTERVAL = 5000;
  let current = 0;
  let playing = true;
  let timer   = null;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function goTo(index) {
    slides[current].classList.remove('is-active');
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    slides[current].classList.add('is-active');

    // Update dots & v-btns
    hDots.forEach((d, i) => {
      const active = i === current;
      d.classList.toggle('hero__dot--active', active);
      d.setAttribute('aria-pressed', active);
    });
    vBtns.forEach((b, i) => {
      const active = i === current;
      b.classList.toggle('hero__v-btn--active', active);
      b.setAttribute('aria-pressed', active);
    });

    // Screen reader announcement
    if (liveReg) {
      liveReg.textContent = `Slide ${current + 1} of ${slides.length}`;
    }
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    if (prefersReduced) return;
    clearInterval(timer);
    timer = setInterval(next, INTERVAL);
  }
  function stopTimer() { clearInterval(timer); }

  function setPaused(paused) {
    playing = !paused;
    const iconPause = pauseBtn.querySelector('.icon-pause');
    const iconPlay  = pauseBtn.querySelector('.icon-play');
    if (paused) {
      stopTimer();
      iconPause.style.display = 'none';
      iconPlay.style.display  = '';
      pauseBtn.setAttribute('aria-pressed', 'true');
      pauseBtn.setAttribute('aria-label', 'Play slideshow');
    } else {
      startTimer();
      iconPause.style.display = '';
      iconPlay.style.display  = 'none';
      pauseBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.setAttribute('aria-label', 'Pause slideshow');
    }
  }

  // Init
  goTo(0);
  if (!prefersReduced) startTimer();

  // Pause on hover
  slider.addEventListener('mouseenter', () => stopTimer());
  slider.addEventListener('mouseleave', () => { if (playing) startTimer(); });
  slider.addEventListener('focusin',    () => stopTimer());
  slider.addEventListener('focusout',   () => { if (playing) startTimer(); });

  // Buttons
  prevBtn?.addEventListener('click', () => { prev(); if (playing) startTimer(); });
  nextBtn?.addEventListener('click', () => { next(); if (playing) startTimer(); });
  pauseBtn?.addEventListener('click', () => setPaused(playing));

  hDots.forEach(d => d.addEventListener('click', () => {
    goTo(+d.dataset.target);
    if (playing) startTimer();
  }));
  vBtns.forEach(b => b.addEventListener('click', () => {
    goTo(+b.dataset.target);
    if (playing) startTimer();
  }));

  // Keyboard
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); if (playing) startTimer(); }
    if (e.key === 'ArrowRight') { next(); if (playing) startTimer(); }
    if (e.key === 'ArrowUp')    { prev(); if (playing) startTimer(); }
    if (e.key === 'ArrowDown')  { next(); if (playing) startTimer(); }
  });

  // Swipe
  SwipeDetector(slider, next, prev);
})();

/* =============================================
   CHOOSE THE SCHOOL SLIDER (mobile)
============================================= */
(function () {
  const slider = document.getElementById('choose-slider');
  if (!slider) return;

  const track  = document.getElementById('choose-track');
  const cards  = Array.from(track.querySelectorAll('.choose-school__card'));
  const dots   = Array.from(slider.querySelectorAll('.choose-school__dot'));
  const prev   = document.getElementById('choose-prev');
  const next   = document.getElementById('choose-next');

  let current = 0;
  let isMobile = false;

  function checkMobile() {
    isMobile = window.innerWidth <= 900;
    const dotsWrap = slider.querySelector('.choose-school__dots');
    if (dotsWrap) dotsWrap.setAttribute('aria-hidden', isMobile ? 'false' : 'true');
  }

  function goTo(index) {
    if (!isMobile) return;
    current = Math.max(0, Math.min(index, cards.length - 1));
    const cardW = cards[0].getBoundingClientRect().width + 16; // gap
    track.style.transform = `translateX(-${current * cardW}px)`;

    dots.forEach((d, i) => {
      const active = i === current;
      d.classList.toggle('choose-school__dot--active', active);
      d.setAttribute('aria-pressed', active);
    });
  }

  dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.target)));
  prev?.addEventListener('click', () => goTo(current - 1));
  next?.addEventListener('click', () => goTo(current + 1));

  SwipeDetector(slider, () => goTo(current + 1), () => goTo(current - 1));

  checkMobile();
  window.addEventListener('resize', () => {
    checkMobile();
    if (!isMobile) track.style.transform = '';
    else goTo(current);
  });
})();

/* =============================================
   EXHIBITION SLIDER
============================================= */
(function () {
  const slider = document.getElementById('exh-slider');
  if (!slider) return;

  const track   = document.getElementById('exh-track');
  const cards   = Array.from(track.querySelectorAll('.exhibition__card'));
  const prev    = document.getElementById('exh-prev');
  const next    = document.getElementById('exh-next');
  const liveReg = document.getElementById('exh-live');

  const INTERVAL = 4000;
  let current  = 0;
  let perPage  = 4;
  let timer    = null;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function calcPerPage() {
    const w = window.innerWidth;
    if (w <= 480)  return 1;
    if (w <= 768)  return 2;
    if (w <= 1100) return 3;
    return 4;
  }

  function maxIndex() { return Math.max(0, cards.length - perPage); }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    const cardW = cards[0].getBoundingClientRect().width + 20; // gap 1.25rem = 20px
    track.style.transform = `translateX(-${current * cardW}px)`;
    if (liveReg) liveReg.textContent = `Showing cards ${current + 1}–${Math.min(current + perPage, cards.length)} of ${cards.length}`;
  }

  function startTimer() {
    if (prefersReduced) return;
    clearInterval(timer);
    timer = setInterval(() => {
      if (current >= maxIndex()) goTo(0);
      else goTo(current + 1);
    }, INTERVAL);
  }

  prev?.addEventListener('click', () => { goTo(current - 1); startTimer(); });
  next?.addEventListener('click', () => { goTo(current + 1); startTimer(); });

  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', startTimer);

  SwipeDetector(slider, () => { goTo(current + 1); startTimer(); }, () => { goTo(current - 1); startTimer(); });

  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); startTimer(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); startTimer(); }
  });

  function init() {
    perPage = calcPerPage();
    goTo(current);
    if (!prefersReduced) startTimer();
  }

  init();
  window.addEventListener('resize', init);
})();

/* =============================================
   ATTRACTIONS TABS
============================================= */
(function () {
  const tabs   = Array.from(document.querySelectorAll('.attractions__tab'));
  const panels = Array.from(document.querySelectorAll('.attractions__tab-panel'));
  if (!tabs.length) return;

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t, j) => {
        const active = i === j;
        t.classList.toggle('attractions__tab--active', active);
        t.setAttribute('aria-selected', active);
      });
      panels.forEach((p, j) => {
        p.classList.toggle('attractions__tab-panel--hidden', i !== j);
      });
    });
    // Keyboard nav
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') tabs[(i + 1) % tabs.length].click(), tabs[(i + 1) % tabs.length].focus();
      if (e.key === 'ArrowLeft')  tabs[(i - 1 + tabs.length) % tabs.length].click(), tabs[(i - 1 + tabs.length) % tabs.length].focus();
    });
  });
})();

/* =============================================
   MOBILE NAV
============================================= */
(function () {
  const burger = document.querySelector('.header__burger');
  const nav    = document.querySelector('.header__mob-nav');
  if (!burger || !nav) return;

  function toggle() {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    nav.setAttribute('aria-hidden', !open);
  }

  burger.addEventListener('click', toggle);

  // Close on link click
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    nav.setAttribute('aria-hidden', 'true');
  }));

  // Close on outside click
  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && !nav.contains(e.target)) {
      nav.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
    }
  });
})();

/* =============================================
   HEADER scroll style
============================================= */
(function () {
  const header = document.querySelector('.header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 10 ? '0 2px 20px rgba(0,0,0,.12)' : '';
  }, { passive: true });
})();



/* =============================================
   Smooth scroll offset for fixed header
============================================= */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h') || '68');
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
