/* ================================================================
   BHADRAKALI PAINTS — JavaScript
   Features:
   - Page loader with fade-out
   - Sticky navbar with shadow on scroll
   - Active nav link highlight
   - Mobile nav toggle
   - Smooth scroll for anchor links
   - AOS (Animate on Scroll) initialisation
   - Animated star rating render
   - Rating breakdown bar animation using IntersectionObserver
   - Ripple effect on buttons
   - Navbar hide on mobile after link click
================================================================ */

/* ---- LOADER ---- */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    // Brief pause so the animation plays at least once
    setTimeout(() => {
      loader.classList.add('hidden');
      // Remove from DOM after transition to avoid stacking context issues
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, 1000);
  }
});

/* ---- AOS INIT ---- */
AOS.init({
  duration: 700,
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  once: true,
  offset: 80,
});

/* ---- NAVBAR: sticky shadow + active link ---- */
const navbar   = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function onScroll() {
  // Sticky shadow
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight the active section nav link
  const scrollMid = window.scrollY + window.innerHeight / 2;

  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (scrollMid >= top && scrollMid < bottom) {
      const id = section.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

/* ---- MOBILE NAV TOGGLE ---- */
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  // Prevent scroll behind overlay
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a link is clicked
navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ---- SMOOTH SCROLL for all internal anchors ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href').slice(1);
    const target   = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();

    const navbarH = navbar ? navbar.offsetHeight : 0;
    const offset  = target.getBoundingClientRect().top + window.scrollY - navbarH - 16;

    window.scrollTo({ top: offset, behavior: 'smooth' });
  });
});

/* ---- STAR RATING RENDERER ---- */
/**
 * Renders animated star icons into #ratingStars.
 * rating: 0–5, supports halves.
 */
function renderStars(rating, containerId = 'ratingStars') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('i');

    if (rating >= i) {
      // Full star
      star.className = 'fa-solid fa-star star filled';
    } else if (rating >= i - 0.5) {
      // Half star using FontAwesome half icon
      star.className = 'fa-solid fa-star-half-stroke star half';
    } else {
      // Empty star
      star.className = 'fa-regular fa-star star';
    }

    container.appendChild(star);
  }

  // Trigger pop animation with staggered delays via IntersectionObserver
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        container.querySelectorAll('.star').forEach((s, idx) => {
          setTimeout(() => s.classList.add('animate'), idx * 120);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  observer.observe(container);
}

renderStars(4.1);

/* ---- RATING BAR ANIMATION (IntersectionObserver) ---- */
const barObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Animate every .br-bar inside observed element
      entry.target.querySelectorAll('.br-bar').forEach(bar => {
        const target = bar.style.getPropertyValue('--w');
        // A tiny delay so the CSS transition fires after layout
        requestAnimationFrame(() => {
          bar.style.width = target;
        });
      });
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const reviewsSection = document.getElementById('reviews');
if (reviewsSection) barObserver.observe(reviewsSection);

/* ---- RIPPLE EFFECT on .ripple elements ---- */
document.querySelectorAll('.ripple').forEach(el => {
  el.addEventListener('click', function (e) {
    // Remove any existing ripple
    const existing = this.querySelector('.ripple-circle');
    if (existing) existing.remove();

    const circle = document.createElement('span');
    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height) * 2;
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;

    circle.classList.add('ripple-circle');
    Object.assign(circle.style, {
      width:    `${size}px`,
      height:   `${size}px`,
      left:     `${x}px`,
      top:      `${y}px`,
      position: 'absolute',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.25)',
      transform: 'scale(0)',
      animation: 'rippleAnim 0.6s linear',
      pointerEvents: 'none',
    });

    this.appendChild(circle);
    circle.addEventListener('animationend', () => circle.remove(), { once: true });
  });
});

/* Inject ripple keyframe if not already in stylesheet */
if (!document.getElementById('ripple-style')) {
  const style = document.createElement('style');
  style.id = 'ripple-style';
  style.textContent = `
    @keyframes rippleAnim {
      to { transform: scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

/* ---- PALETTE DOT HOVER (already handled by CSS, no JS needed) ---- */
