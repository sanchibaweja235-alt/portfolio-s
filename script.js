/**
 * ═══════════════════════════════════════════════════════════════
 *  SANCHI · AI & ML Portfolio  |  script.js
 *  Features:
 *    - Neural Network Canvas Background
 *    - Custom Cursor with Trail
 *    - Typing Effect (multi-phrase)
 *    - Scroll Reveal Animations
 *    - Skill Bar Animations
 *    - Counter Animations
 *    - Sticky Navbar with state
 *    - Mobile Hamburger Menu
 *    - Contact Form Handler
 *    - Smooth Active Section Tracking
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

/* ─────────────────────────────────────────────────────────────
   1.  LOADER
───────────────────────────────────────────────────────────────*/
const loader = document.getElementById('loader');

window.addEventListener('load', () => {
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    initReveal();          // kick off first reveal pass after load
  }, 1000);
});

// Block scroll while loading
document.body.style.overflow = 'hidden';


/* ─────────────────────────────────────────────────────────────
   2.  NEURAL NETWORK CANVAS
───────────────────────────────────────────────────────────────*/
(function initNeuralCanvas() {
  const canvas = document.getElementById('neuralCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, nodes, mouse = { x: -9999, y: -9999 };

  const CONFIG = {
    nodeCount    : 70,
    baseRadius   : 2,
    linkDist     : 140,
    speed        : 0.35,
    nodeColor    : '#00e5ff',
    linkColor    : '#00e5ff',
    mouseInfluence: 120,
  };

  class Node {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : -10;
      this.vx = (Math.random() - 0.5) * CONFIG.speed;
      this.vy = (Math.random() - 0.5) * CONFIG.speed;
      this.r  = Math.random() * CONFIG.baseRadius + 1;
      this.alpha = Math.random() * 0.6 + 0.2;
      this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
      this.pulse += 0.025;

      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.mouseInfluence) {
        const force = (CONFIG.mouseInfluence - dist) / CONFIG.mouseInfluence;
        this.vx += (dx / dist) * force * 0.4;
        this.vy += (dy / dist) * force * 0.4;
      }

      // Damping
      this.vx *= 0.99;
      this.vy *= 0.99;

      // Clamp speed
      const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (spd > CONFIG.speed * 3) {
        this.vx = (this.vx / spd) * CONFIG.speed * 3;
        this.vy = (this.vy / spd) * CONFIG.speed * 3;
      }

      this.x += this.vx;
      this.y += this.vy;

      // Wrap edges
      if (this.x < -20) this.x = W + 20;
      if (this.x > W + 20) this.x = -20;
      if (this.y < -20) this.y = H + 20;
      if (this.y > H + 20) this.y = -20;
    }

    draw() {
      const pulsingR = this.r + Math.sin(this.pulse) * 0.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulsingR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 229, 255, ${this.alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = CONFIG.nodeColor;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function buildNodes() {
    nodes = Array.from({ length: CONFIG.nodeCount }, () => new Node());
  }

  function drawLinks() {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx   = nodes[i].x - nodes[j].x;
        const dy   = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.linkDist) {
          const alpha = (1 - dist / CONFIG.linkDist) * 0.4;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawLinks();
    nodes.forEach(n => { n.update(); n.draw(); });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  resize();
  buildNodes();
  animate();
})();


/* ─────────────────────────────────────────────────────────────
   3.  CUSTOM CURSOR
───────────────────────────────────────────────────────────────*/
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail  = document.getElementById('cursorTrail');
  if (!cursor || window.matchMedia('(max-width: 640px)').matches) return;

  let cx = 0, cy = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => {
    cx = e.clientX;
    cy = e.clientY;
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
  });

  // Smoothly follow the cursor for the trail
  function updateTrail() {
    tx += (cx - tx) * 0.12;
    ty += (cy - ty) * 0.12;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(updateTrail);
  }
  updateTrail();

  // Scale cursor on interactive elements
  const interactiveEls = 'a, button, input, textarea, [data-hover]';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactiveEls)) {
      cursor.style.transform = 'translate(-50%,-50%) scale(2)';
      cursor.style.background = 'transparent';
      cursor.style.border = '1px solid var(--cyan)';
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactiveEls)) {
      cursor.style.transform = 'translate(-50%,-50%) scale(1)';
      cursor.style.background = 'var(--cyan)';
      cursor.style.border = 'none';
    }
  });

  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; trail.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; trail.style.opacity = '1'; });
})();


/* ─────────────────────────────────────────────────────────────
   4.  TYPING EFFECT
───────────────────────────────────────────────────────────────*/
(function initTyping() {
  const el = document.getElementById('typedText');
  if (!el) return;

  const phrases = [
    'AI & Machine Learning Engineer',
    'Deep Learning Enthusiast',
    'Problem Solver & Builder',
    'Python Developer',
    'B.Tech @ MRIIRS, Faridabad',
  ];

  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;
  let pause       = false;

  function type() {
    const current = phrases[phraseIndex];

    if (isDeleting) {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
    } else {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
    }

    let speed = isDeleting ? 50 : 90;

    if (!isDeleting && charIndex === current.length) {
      // Finished typing – wait then delete
      speed = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      speed = 400;
    }

    setTimeout(type, speed);
  }

  setTimeout(type, 1200);
})();


/* ─────────────────────────────────────────────────────────────
   5.  NAVBAR – SCROLL STATE + ACTIVE LINK
───────────────────────────────────────────────────────────────*/
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  function updateNavbar() {
    const scrolled = window.scrollY > 40;
    navbar.classList.toggle('scrolled', scrolled);

    // Active link tracking
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.getAttribute('id');
    });

    links.forEach(link => {
      link.style.color = link.getAttribute('href') === '#' + current
        ? 'var(--cyan)'
        : '';
    });
  }

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();
})();


/* ─────────────────────────────────────────────────────────────
   6.  HAMBURGER MENU
───────────────────────────────────────────────────────────────*/
(function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const menu  = document.getElementById('navLinks');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
  });

  // Close on link click
  menu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
      btn.classList.remove('open');
    }
  });
})();


/* ─────────────────────────────────────────────────────────────
   7.  SCROLL REVEAL
───────────────────────────────────────────────────────────────*/
let skillsBarsAnimated = false;
let countersAnimated   = false;

function initReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => observer.observe(el));

  // ── Skills Bars observer
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const skillsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !skillsBarsAnimated) {
        skillsBarsAnimated = true;
        animateSkillBars();
        skillsObserver.disconnect();
      }
    }, { threshold: 0.2 });
    skillsObserver.observe(skillsSection);
  }

  // ── Counters observer
  const aboutSection = document.getElementById('about');
  if (aboutSection) {
    const counterObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !countersAnimated) {
        countersAnimated = true;
        animateCounters();
        counterObserver.disconnect();
      }
    }, { threshold: 0.3 });
    counterObserver.observe(aboutSection);
  }
}


/* ─────────────────────────────────────────────────────────────
   8.  SKILL BAR ANIMATIONS
───────────────────────────────────────────────────────────────*/
function animateSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  fills.forEach((fill, i) => {
    setTimeout(() => {
      const width = fill.dataset.width || 0;
      fill.style.width = width + '%';
    }, i * 120);
  });
}


/* ─────────────────────────────────────────────────────────────
   9.  COUNTER ANIMATION
───────────────────────────────────────────────────────────────*/
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number');
  counters.forEach(counter => {
    const target   = parseInt(counter.dataset.target, 10);
    const duration = 1500;
    const step     = duration / target;
    let current    = 0;

    const timer = setInterval(() => {
      current++;
      counter.textContent = current;
      if (current >= target) clearInterval(timer);
    }, step);
  });
}


/* ─────────────────────────────────────────────────────────────
   10.  CONTACT FORM
───────────────────────────────────────────────────────────────*/
(function initForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name    = form.querySelector('#name').value.trim();
    const email   = form.querySelector('#email').value.trim();
    const message = form.querySelector('#message').value.trim();

    // Basic validation
    if (!name || !email || !message) {
      shakeForm(form);
      return;
    }
    if (!isValidEmail(email)) {
      shakeForm(form);
      highlightField(form.querySelector('#email'));
      return;
    }

    // Simulate send (replace with real API / EmailJS call)
    const submitBtn = form.querySelector('[type="submit"] span');
    submitBtn.textContent = 'SENDING...';

    setTimeout(() => {
      form.reset();
      submitBtn.textContent = 'SEND MESSAGE';
      success.classList.add('visible');
      setTimeout(() => success.classList.remove('visible'), 4000);
    }, 1200);
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeForm(el) {
    el.style.animation = 'none';
    el.offsetHeight;   // reflow
    el.style.animation = 'shake 0.4s ease';
    setTimeout(() => { el.style.animation = ''; }, 400);
  }

  function highlightField(el) {
    el.style.borderColor = '#ff4d6d';
    el.addEventListener('focus', () => { el.style.borderColor = ''; }, { once: true });
  }

  // Add shake keyframe dynamically if not in CSS
  if (!document.querySelector('#shakeStyle')) {
    const style = document.createElement('style');
    style.id = 'shakeStyle';
    style.textContent = `
      @keyframes shake {
        0%,100% { transform: translateX(0); }
        20%      { transform: translateX(-6px); }
        40%      { transform: translateX(6px); }
        60%      { transform: translateX(-4px); }
        80%      { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
  }
})();


/* ─────────────────────────────────────────────────────────────
   11.  FOOTER YEAR
───────────────────────────────────────────────────────────────*/
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ─────────────────────────────────────────────────────────────
   12.  SMOOTH SECTION TRANSITIONS (parallax hint)
───────────────────────────────────────────────────────────────*/
(function initParallaxHero() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${scrollY * 0.18}px)`;
      heroContent.style.opacity   = 1 - scrollY / (window.innerHeight * 0.75);
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────────────────────────
   13.  NAV LINK GLITCH HOVER EFFECT
───────────────────────────────────────────────────────────────*/
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('mouseenter', () => {
    link.style.animation = 'glitch 0.3s ease forwards';
  });
  link.addEventListener('animationend', () => {
    link.style.animation = '';
  });
});


/* ─────────────────────────────────────────────────────────────
   14.  PROJECT CARD – MAGNETIC TILT EFFECT
───────────────────────────────────────────────────────────────*/
(function initCardTilt() {
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  if (isMobile) return;

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -8;
      const rotateY = ((x - cx) / cx) *  8;
      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ─────────────────────────────────────────────────────────────
   15.  TAG PILL STAGGER ON SCROLL
───────────────────────────────────────────────────────────────*/
(function initTagStagger() {
  const pills = document.querySelectorAll('.tag-pill');
  pills.forEach((pill, i) => {
    pill.style.opacity   = '0';
    pill.style.transform = 'translateY(12px)';
    pill.style.transition = `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`;
  });

  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      pills.forEach(pill => {
        pill.style.opacity   = '1';
        pill.style.transform = 'translateY(0)';
      });
      observer.disconnect();
    }
  }, { threshold: 0.3 });

  const aboutSection = document.getElementById('about');
  if (aboutSection) observer.observe(aboutSection);
})();


/* ─────────────────────────────────────────────────────────────
   16.  COMPETENCY CARD STAGGER
───────────────────────────────────────────────────────────────*/
(function initCompStagger() {
  const cards = document.querySelectorAll('.comp-card');
  cards.forEach((card, i) => {
    card.style.opacity   = '0';
    card.style.transform = 'scale(0.92)';
    card.style.transition = `opacity 0.45s ease ${i * 0.1}s, transform 0.45s ease ${i * 0.1}s`;
  });

  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      cards.forEach(card => {
        card.style.opacity   = '1';
        card.style.transform = 'scale(1)';
      });
      observer.disconnect();
    }
  }, { threshold: 0.15 });

  const skillsSection = document.getElementById('skills');
  if (skillsSection) observer.observe(skillsSection);
})();
