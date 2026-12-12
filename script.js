// Header state, scroll progress, nav highlight, mobile menu, skill filters, bars and reveals.

const header = document.getElementById('siteHeader');
const progress = document.getElementById('scrollProgress');
const edBg = document.getElementById('edBg');
const navLinks = document.getElementById('navLinks');
const menuToggle = document.getElementById('menuToggle');
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.nav-link')];

/* ---------- scroll state ---------- */
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 12);

  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;

  // Mark the section that is currently in view.
  let current = '';
  for (const section of sections) {
    if (section.offsetTop - 120 <= y) current = section.id;
  }
  links.forEach((a) => {
    a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`);
  });

  // Editorial background drifts slower than the page.
  if (edBg) edBg.style.setProperty('--sy', `${(-y * 0.07).toFixed(1)}px`);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- mobile menu ---------- */
if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  navLinks.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ---------- skill filters ---------- */
const filterBar = document.getElementById('skillFilters');
const skillCards = [...document.querySelectorAll('.skill-card')];
const emptyNote = document.getElementById('filterEmpty');

function fillBars(card) {
  card.querySelectorAll('.bar i').forEach((bar) => {
    bar.style.width = `${bar.dataset.level}%`;
  });
}

function applyFilter(value) {
  let shown = 0;
  skillCards.forEach((card) => {
    const match = value === 'all' || card.dataset.category === value;
    card.classList.toggle('is-hidden', !match);
    if (match) {
      shown += 1;
      card.classList.add('is-visible');
      fillBars(card);
    }
  });
  if (emptyNote) emptyNote.hidden = shown > 0;
}

if (filterBar) {
  const tabs = [...filterBar.querySelectorAll('.filter-tab')];
  filterBar.addEventListener('click', (event) => {
    const tab = event.target.closest('.filter-tab');
    if (!tab) return;
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    applyFilter(tab.dataset.filter);
  });
}

/* ---------- reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');

      // Fill the skill bars inside a newly visible card.
      fillBars(entry.target);

      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------- interactive layer ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* soft glow that follows the pointer */
const glow = document.getElementById('cursorGlow');
if (glow && finePointer && !reduceMotion) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let posX = targetX;
  let posY = targetY;
  let running = false;

  function glowFrame() {
    posX += (targetX - posX) * 0.14;
    posY += (targetY - posY) * 0.14;
    glow.style.transform = `translate3d(${posX}px,${posY}px,0) translate(-50%,-50%)`;
    if (Math.abs(targetX - posX) + Math.abs(targetY - posY) > 0.5) {
      requestAnimationFrame(glowFrame);
    } else {
      running = false;
    }
  }

  window.addEventListener('pointermove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    glow.classList.add('is-on');
    if (!running) {
      running = true;
      requestAnimationFrame(glowFrame);
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
}

/* shapes move a little when the pointer moves over the hero */
const shapeField = document.getElementById('shapeField');
const heroVisual = shapeField ? shapeField.parentElement : null;
if (shapeField && heroVisual && finePointer && !reduceMotion) {
  heroVisual.addEventListener('pointermove', (event) => {
    const box = heroVisual.getBoundingClientRect();
    const x = (event.clientX - (box.left + box.width / 2)) / (box.width / 2);
    const y = (event.clientY - (box.top + box.height / 2)) / (box.height / 2);
    shapeField.style.setProperty('--px', x.toFixed(3));
    shapeField.style.setProperty('--py', y.toFixed(3));
  }, { passive: true });

  heroVisual.addEventListener('pointerleave', () => {
    shapeField.style.setProperty('--px', 0);
    shapeField.style.setProperty('--py', 0);
  });
}

/* soft 3D tilt on cards */
if (finePointer && !reduceMotion) {
  const tiltTargets = document.querySelectorAll(
    '.photo-frame, .skill-card, .phil-card, .project-card, .contact-card'
  );

  tiltTargets.forEach((card) => {
    card.classList.add('tilt');

    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const clamp = (value) => Math.max(-0.5, Math.min(0.5, value));
      const x = clamp((event.clientX - box.left) / box.width - 0.5);
      const y = clamp((event.clientY - box.top) / box.height - 0.5);
      card.style.setProperty('--rx', `${(y * -7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

/* shape ticker: runs always, speeds up while the page scrolls */
const ticker = document.getElementById('ticker');
const tickerTrack = document.getElementById('tickerTrack');
if (tickerTrack && !reduceMotion) {
  const group = tickerTrack.firstElementChild;
  if (group) tickerTrack.append(group.cloneNode(true));

  let offset = 0;
  let half = tickerTrack.scrollWidth / 2;
  let lastY = window.scrollY;
  let speedPull = 0;
  let paused = false;

  const measureTicker = () => { half = tickerTrack.scrollWidth / 2; };
  window.addEventListener('resize', measureTicker, { passive: true });

  if (ticker) {
    ticker.addEventListener('pointerenter', () => { paused = true; });
    ticker.addEventListener('pointerleave', () => { paused = false; });
  }

  function tickerFrame() {
    const y = window.scrollY;
    speedPull += ((y - lastY) - speedPull) * 0.12;
    lastY = y;

    const speed = paused ? 0 : 0.4 + Math.min(Math.abs(speedPull) * 0.05, 3.4);
    offset -= speed;
    if (half > 0 && offset <= -half) offset += half;

    tickerTrack.style.transform = `translate3d(${offset.toFixed(1)}px,0,0)`;
    requestAnimationFrame(tickerFrame);
  }
  requestAnimationFrame(tickerFrame);
}

/* small shapes burst out of a button on click */
if (!reduceMotion) {
  const burstShapes = ['b-dot', 'b-ring', 'b-tri', 'b-spark'];

  document.addEventListener('pointerdown', (event) => {
    const trigger = event.target.closest('.btn-glow, .btn-ghost, .filter-tab, .social-link');
    if (!trigger) return;

    const count = 9;
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const distance = 26 + Math.random() * 34;

      piece.className = `burst ${burstShapes[i % burstShapes.length]}`;
      piece.style.left = `${event.clientX}px`;
      piece.style.top = `${event.clientY}px`;
      piece.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
      piece.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
      piece.style.animationDuration = `${0.55 + Math.random() * 0.35}s`;

      piece.addEventListener('animationend', () => piece.remove());
      document.body.append(piece);
    }
  }, { passive: true });
}
