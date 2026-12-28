import { toggleTooltip } from './toggleTooltip.js';

toggleTooltip();
// Fortschrittsbalken und aktive Ortsnavigation – ohne zusätzliche Bibliotheken.
const progress = document.getElementById('readingProgress');
const navLinks = [...document.querySelectorAll('.stops-nav a[href^="#"]')];
const sections = [...document.querySelectorAll('.destination[id]')];

function updateProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progress.style.width = `${Math.min(100, Math.max(0, fraction * 100))}%`;
}

const observer = new IntersectionObserver((entries) => {
  const visible = entries.filter(entry => entry.isIntersecting);
  if (!visible.length) return;
  visible.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
  const id = visible[0].target.id;
  navLinks.forEach(link => {
    const active = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-20% 0px -35% 0px', threshold: [0, .1, .25, .5, .75, 1] });
sections.forEach(section => observer.observe(section));
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

// Animation nur einschalten, wenn IntersectionObserver verfügbar ist.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion && 'IntersectionObserver' in window) {
  const revealItems = [...document.querySelectorAll('.story-reveal')];
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  revealItems.forEach(item => revealObserver.observe(item));
  document.body.classList.add('story-animations');
}
