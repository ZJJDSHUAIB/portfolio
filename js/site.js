/**
 * Site chrome: mobile navigation and progressive enhancement for the molten hero.
 */
import { initMolten } from './molten-init.js';

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#site-nav');

function setNavOpen(open) {
  if (!toggle || !nav) return;
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
  document.body.classList.toggle('nav-open', open);
}

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setNavOpen(open);
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNavOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setNavOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.matchMedia('(min-width: 960px)').matches) setNavOpen(false);
  });
}

document.querySelectorAll('.table-wrap').forEach((wrap) => {
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', '数据表格,可横向滚动');
});

initMolten();
