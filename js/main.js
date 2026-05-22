/* ============================================
   NextMeal Landing Page — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileNav();
  initScrollReveal();
  initHeroParticles();
  initPreviewCarousel();
  initSmoothScroll();
  initCountUp();
});

/* -----------------------------------------------
   1. Navbar — scroll glassmorphism effect
   ----------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial check
}

/* -----------------------------------------------
   2. Mobile Navigation — toggle drawer
   ----------------------------------------------- */
function initMobileNav() {
  const toggle  = document.getElementById('nav-toggle');
  const links   = document.getElementById('nav-links');
  const overlay = document.getElementById('nav-overlay');

  if (!toggle || !links) return;

  const close = () => {
    links.classList.remove('open');
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  };

  const open = () => {
    links.classList.add('open');
    overlay?.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  toggle.addEventListener('click', () => {
    links.classList.contains('open') ? close() : open();
  });

  overlay?.addEventListener('click', close);

  // Close on link click
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
}

/* -----------------------------------------------
   3. Scroll Reveal — IntersectionObserver
   ----------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-scale, .reveal-left, .reveal-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach(el => observer.observe(el));
}

/* -----------------------------------------------
   4. Hero Floating Particles
   ----------------------------------------------- */
function initHeroParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;

  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 5 + 2;
    Object.assign(p.style, {
      width:  `${size}px`,
      height: `${size}px`,
      left:   `${Math.random() * 100}%`,
      '--duration': `${Math.random() * 18 + 12}s`,
      animationDelay: `${Math.random() * 12}s`,
    });
    container.appendChild(p);
  }
}

/* -----------------------------------------------
   5. App Preview Carousel — drag + touch + auto
   ----------------------------------------------- */
function initPreviewCarousel() {
  const track   = document.getElementById('preview-track');
  const slides  = track ? track.querySelectorAll('.preview-slide') : [];
  const prevBtn = document.getElementById('preview-prev');
  const nextBtn = document.getElementById('preview-next');
  const dots    = document.querySelectorAll('.preview-dot');

  if (!track || !slides.length) return;

  let current      = 0;
  let isDragging   = false;
  let startX       = 0;
  let currentTx    = 0;
  let prevTx       = 0;
  let autoInterval;

  const slideWidth = () => {
    const gap = parseInt(getComputedStyle(track).gap) || 28;
    return slides[0].offsetWidth + gap;
  };

  const maxIndex = () => {
    const visible = Math.floor(track.parentElement.offsetWidth / slideWidth());
    return Math.max(0, slides.length - visible);
  };

  const goTo = (i) => {
    current = Math.max(0, Math.min(i, maxIndex()));
    const offset = -current * slideWidth();
    track.style.transform = `translateX(${offset}px)`;
    prevTx = offset;
    currentTx = offset;
    dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
  };

  // Button clicks
  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // Drag / Touch
  const posX = (e) => e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;

  const dragStart = (e) => {
    isDragging = true;
    startX = posX(e);
    track.style.transition = 'none';
  };

  const dragMove = (e) => {
    if (!isDragging) return;
    currentTx = prevTx + (posX(e) - startX);
    track.style.transform = `translateX(${currentTx}px)`;
  };

  const dragEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    track.style.transition = '';
    const moved = currentTx - prevTx;
    if (Math.abs(moved) > slideWidth() / 4) {
      goTo(moved < 0 ? current + 1 : current - 1);
    } else {
      goTo(current);
    }
  };

  track.addEventListener('mousedown',  dragStart);
  track.addEventListener('mousemove',  dragMove);
  track.addEventListener('mouseup',    dragEnd);
  track.addEventListener('mouseleave', dragEnd);
  track.addEventListener('touchstart', dragStart, { passive: true });
  track.addEventListener('touchmove',  dragMove,  { passive: true });
  track.addEventListener('touchend',   dragEnd);

  // Auto-slide
  const startAuto = () => {
    autoInterval = setInterval(() => {
      goTo(current >= maxIndex() ? 0 : current + 1);
    }, 4500);
  };

  const stopAuto = () => clearInterval(autoInterval);

  startAuto();
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);
}

/* -----------------------------------------------
   6. Smooth Scroll — anchor links
   ----------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('navbar')?.offsetHeight || 0;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - navH - 20,
        behavior: 'smooth',
      });
    });
  });
}

/* -----------------------------------------------
   7. Count-Up Animation — hero stats
   ----------------------------------------------- */
function initCountUp() {
  const counters = document.querySelectorAll('.hero-stat .number');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el       = entry.target;
        const target   = parseFloat(el.dataset.count);
        const suffix   = el.dataset.suffix || '';
        const prefix   = el.dataset.prefix || '';
        const isFloat  = String(el.dataset.count).includes('.');
        const duration = 2000;
        const start    = performance.now();

        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 4);
          const val = isFloat ? (target * ease).toFixed(1) : Math.floor(target * ease);
          el.textContent = `${prefix}${val}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
}
