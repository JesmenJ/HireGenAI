/* ============================================================
   HireGen AI — Landing Page Interactions
   ============================================================ */

'use strict';

// ── Theme ──────────────────────────────────────────────────
const THEME_KEY = 'hiregen-theme';
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(THEME_KEY, theme);
}

function toggleTheme() {
  applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

themeToggle?.addEventListener('click', toggleTheme);
applyTheme(getTheme());

// ── Scroll Animations ──────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.scroll-reveal').forEach(el => {
  revealObserver.observe(el);
});

// ── Counter Animation ──────────────────────────────────────
function animateCount(el, target, duration = 2000) {
  const suffix = target >= 1000 ? '+' : (target === 30 ? 's' : (target === 78 ? '%' : '+'));
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      start = target;
      clearInterval(timer);
    }
    const formatted = Math.floor(start).toLocaleString();
    el.textContent = formatted + suffix;
  }, 16);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      animateCount(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num[data-count]').forEach(el => {
  counterObserver.observe(el);
});

// ── Smooth Scroll for Nav ──────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── Nav Shadow on Scroll ───────────────────────────────────
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    nav?.classList.add('nav-scrolled');
  } else {
    nav?.classList.remove('nav-scrolled');
  }
}, { passive: true });

// ── CTA Button Pulse on Load ───────────────────────────────
setTimeout(() => {
  const heroCTA = document.getElementById('heroCTA');
  if (heroCTA) {
    heroCTA.style.animation = 'pulse-glow 2.5s ease-in-out 3';
  }
}, 3000);
