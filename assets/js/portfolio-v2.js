(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('#navigation');
  function setMenu(open) { nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',String(open)); menu.setAttribute('aria-label',open?'Close navigation':'Open navigation'); }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
  document.querySelector('#year').textContent=new Date().getFullYear();
  if('IntersectionObserver' in window){const links=[...nav.querySelectorAll('a[href^="#"]')];const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(link=>{if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}});},{rootMargin:'-20% 0px -55% 0px'});links.forEach(link=>{const section=document.querySelector(link.hash);if(section)observer.observe(section);});}
})();

// Small, non-blocking entrance animations and scroll position feedback.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.querySelector('.reading-progress');
  let frame = 0;
  function progress() {
    frame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0) + ')';
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(progress); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  schedule();

  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const items = document.querySelectorAll('.section-head, .feature, .about-content, .skill-group, .directory-entry, .timeline article, .degree-card, .credentials-grid > div, .services-grid article');
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reduced.matches) continue;
      const a = entry.target.animate(
        [{opacity:.82,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:480,easing:'cubic-bezier(.22,.61,.36,1)',fill:'none'}
      );
      active.add(a);
      a.onfinish = a.oncancel = () => active.delete(a);
    }
  }, {threshold:.08});
  items.forEach(item => observer.observe(item));
  if (reduced.addEventListener) reduced.addEventListener('change', () => {
    if (reduced.matches) for (const a of active) a.cancel();
  });
})();
