/**
 * Batman-Themed Portfolio — main.js
 * Features:
 *   - Mobile nav toggle
 *   - Active nav-link highlight (IntersectionObserver)
 *   - Scroll entrance animations (.animate-hidden → .animate-show)
 *   - Skill progress bar animation
 *   - Typing effect on hero tagline
 *   - Back-to-top button
 *   - Contact form client-side validation & submission handler
 *   - Smooth scroll with fixed-navbar offset
 *   - Navbar background transition on scroll
 */

'use strict';

/* =========================================================
   DOM REFERENCES
   ========================================================= */
const navToggle   = document.querySelector('.nav-toggle');
const navLinks    = document.querySelector('.nav-links');
const navItems    = document.querySelectorAll('.nav-links a');
const siteHeader  = document.querySelector('.site-header');
const sections    = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');

/* =========================================================
   MOBILE NAV TOGGLE
   ========================================================= */
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);

    // Animate hamburger → X
    const bars = navToggle.querySelectorAll('span');
    if (isOpen) {
      bars[0].style.transform = 'translateY(7px) rotate(45deg)';
      bars[1].style.opacity   = '0';
      bars[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      bars.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
    }
  });

  // Close nav when a link is clicked
  navItems.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.querySelectorAll('span').forEach(b => {
        b.style.transform = '';
        b.style.opacity   = '';
      });
    });
  });
}

/* =========================================================
   NAVBAR HEIGHT CONSTANT
   Read once from the CSS custom property.
   ========================================================= */
const NAV_H = parseInt(
  getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
  10
) || 64;

/* =========================================================
   ACTIVE NAV LINK — INTERSECTION OBSERVER
   Watches each section; when a section enters the band
   just below the navbar, its corresponding link turns yellow.
   ========================================================= */
const navHighlightObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      const link = document.querySelector(
        `.nav-links a[href="#${entry.target.id}"]`
      );
      if (!link) return;
      if (entry.isIntersecting) {
        navItems.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  },
  {
    rootMargin: `-${NAV_H}px 0px -55% 0px`,
    threshold: 0,
  }
);

sections.forEach(section => navHighlightObserver.observe(section));

/* =========================================================
   NAVBAR SCROLL SHADOW
   ========================================================= */
const handleHeaderScroll = () => {
  if (window.scrollY > 100) {
    siteHeader?.classList.add('scrolled');
  } else {
    siteHeader?.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', handleHeaderScroll, { passive: true });

/* =========================================================
   SCROLL ENTRANCE ANIMATIONS
   .animate-hidden applied on init; .animate-show swapped in
   by IntersectionObserver. Siblings staggered per batch.
   ========================================================= */
const ANIMATE_QUERY = [
  '.section-title',
  '.skill-cat-card',
  '.exp-card',
  '.edu-card',
  '.award-card',
  '.pub-card',
  '.about-left',
  '.about-right',
  '.contact-info',
  '.contact-form',
  '[data-animate]',
].join(', ');

const animatables = document.querySelectorAll(ANIMATE_QUERY);
animatables.forEach(el => el.classList.add('animate-hidden'));

const entranceObserver = new IntersectionObserver(
  entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.remove('animate-hidden');
          entry.target.classList.add('animate-show');
        }, (i % 5) * 100);
        entranceObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

animatables.forEach(el => entranceObserver.observe(el));

/* =========================================================
   CONTACT FORM — CLIENT-SIDE VALIDATION + SUBMISSION
   ========================================================= */
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = contactForm.name.value.trim();
    const email   = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();

    // Basic validation
    if (!name || !email || !message) {
      setFormStatus('Please fill in all fields.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      setFormStatus('Please enter a valid email address.', 'error');
      return;
    }

    // Simulate async submission (replace with your actual endpoint / EmailJS / Formspree)
    const submitBtn = contactForm.querySelector('[type="submit"]');
    submitBtn.disabled    = true;
    submitBtn.textContent = 'Sending…';

    try {
      await fakeSend({ name, email, message });
      setFormStatus('Message sent! I\'ll get back to you soon.', 'success');
      contactForm.reset();
    } catch {
      setFormStatus('Something went wrong. Please try again.', 'error');
    } finally {
      submitBtn.disabled   = false;
      submitBtn.innerHTML  = 'Send Signal <i class="fa-solid fa-satellite-dish"></i>';
    }
  });
}

/**
 * Update the form status paragraph.
 * @param {string} msg
 * @param {'success'|'error'|''} type
 */
function setFormStatus(msg, type = '') {
  formStatus.textContent  = msg;
  formStatus.className    = `form-status ${type}`;
}

/**
 * Basic email format check.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Stub async send — replace this with your real API call.
 * e.g. fetch('/api/contact', { method:'POST', body: JSON.stringify(data) })
 * @param {{ name: string, email: string, message: string }} data
 * @returns {Promise<void>}
 */
function fakeSend(data) {
  return new Promise((resolve) => {
    console.log('[Contact Form] Payload:', data);
    setTimeout(resolve, 1200);
  });
}

/* =========================================================
   SMOOTH SCROLL — offset for fixed navbar
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - NAV_H;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* =========================================================
   SKILLS — PROGRESS BAR SCROLL ANIMATION
   Uses IntersectionObserver to trigger bars when they enter
   the viewport. CSS transition does the actual animation.
   ========================================================= */
(function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar');
  if (!bars.length) return;

  // Stamp each bar with its target width as a CSS custom property
  bars.forEach(bar => {
    const target = bar.dataset.width || '0';
    bar.style.setProperty('--bar-target', target + '%');
  });

  const barObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          barObserver.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.1 }
  );

  bars.forEach(bar => barObserver.observe(bar));
})();

/* =========================================================
   TYPING EFFECT — hero tagline
   Types character-by-character at 80 ms/char, then leaves
   a persistent blinking cursor (.hero-cursor) at the end.
   ========================================================= */
(function initTypingEffect() {
  const tagEl = document.querySelector('.hero-tagline');
  if (!tagEl) return;

  const fullText = tagEl.textContent.trim();
  tagEl.textContent = '';

  // Insert blinking cursor sibling (after the tagline span)
  const cursor = document.createElement('span');
  cursor.className = 'hero-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  tagEl.insertAdjacentElement('afterend', cursor);

  let i = 0;
  function typeNext() {
    if (i < fullText.length) {
      tagEl.textContent += fullText[i];
      i++;
      setTimeout(typeNext, 80);
    }
    // Cursor keeps blinking after typing finishes
  }

  // Delay to sync with hero fade-in animation (~0.9 s)
  setTimeout(typeNext, 950);
})();

/* =========================================================
   BACK TO TOP BUTTON
   Appears after 400 px of scroll; smooth-scrolls to top.
   ========================================================= */
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);

  window.addEventListener(
    'scroll',
    () => btn.classList.toggle('visible', window.scrollY > 400),
    { passive: true }
  );

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =========================================================
   CONSOLE EASTER EGG
   ========================================================= */
console.log(
  '%c  I\'m Batman.  ',
  'background:#0a0a0f; color:#f5c518; font-family:monospace; font-size:18px; font-weight:bold; padding:10px 20px; border:2px solid #f5c518;'
);
console.log('%c  — Subash Murugesan | Portfolio  ', 'color:#8888aa; font-size:12px;');
