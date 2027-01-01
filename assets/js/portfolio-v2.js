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
        [{opacity:.82,translate:'0 12px'},{opacity:1,translate:'0 0'}],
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

// Explore the four layers of an enterprise system.
(() => {
  const layers = {
    workflow: {title:"Workflow pipeline", steps:["Request","Validate","Approve","Post"], description:"Business requests pass through rules, approvals and controlled transaction posting."},
    data: {title:"Data pipeline", steps:["Collect","Validate","Store","Query"], description:"Structured data is validated, stored in relational databases and queried for dependable reporting."},
    control: {title:"Procurement controls", steps:["Budget","Request","Review","Commit"], description:"Budget checks and approval rules connect purchasing decisions to available allocations."},
    insights: {title:"Analytics pipeline", steps:["Extract","Model","Measure","Report"], description:"SQL datasets and KPIs provide decision-ready reporting in Power BI and ERPNext."}
  };
  const buttons = [...document.querySelectorAll('[data-layer]')];
  const title = document.querySelector('#architecture-title');
  const flow = document.querySelector('#architecture-flow');
  const description = document.querySelector('#architecture-description');
  if (!title || !flow || !description) return;
  buttons.forEach(button => button.addEventListener('click', () => {
    const layer = layers[button.dataset.layer];
    if (!layer) return;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    title.textContent = layer.title;
    const nodes = [];
    layer.steps.forEach((step, index) => {
      if (index) {
        const arrow = document.createElement('i');
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden', 'true');
        nodes.push(arrow);
      }
      const label = document.createElement('span');
      label.textContent = step;
      nodes.push(label);
    });
    flow.replaceChildren(...nodes);
    description.textContent = layer.description;
  }));
})();

// Search the existing directory with progressive enhancement.
(() => {
  const toolbar = document.querySelector('[data-project-tools]');
  if (!toolbar) return;
  const input = toolbar.querySelector('#project-search');
  const buttons = [...toolbar.querySelectorAll('[data-project-filter]')];
  const groups = [...document.querySelectorAll('[data-project-group]')];
  const result = document.querySelector('#project-results');
  const empty = document.querySelector('[data-project-empty]');
  let filter = 'all';
  const rows = groups.map(group => ({
    group, items: [...group.querySelectorAll('.directory-entry, .archive-list li')].map(item => ({
      item, search: (item.textContent + ' ' + (item.querySelector('a')?.getAttribute('href') || '')).toLowerCase()
    }))
  }));
  function refresh() {
    const query = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    rows.forEach(({group, items}) => {
      let visible = 0;
      items.forEach(({item, search}) => {
        const match = (filter === 'all' || group.dataset.projectGroup === filter) && query.every(word => search.includes(word));
        item.hidden = !match;
        if (match) visible++;
      });
      group.hidden = visible === 0;
      count += visible;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectFilter === filter)));
    result.textContent = count + (count === 1 ? ' project' : ' projects');
    empty.hidden = count !== 0;
  }
  input.addEventListener('input', refresh);
  buttons.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.projectFilter;
    refresh();
  }));
  empty.querySelector('[data-project-reset]').addEventListener('click', () => {
    filter = 'all';
    input.value = '';
    refresh();
    input.focus();
  });
  refresh();
  toolbar.hidden = false;
})();

// Pointer-responsive depth. No persistent animation loop or portrait movement.
(() => {
  const capable = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const targets = [...document.querySelectorAll('.directory-entry, .skill-group, .services-grid article, .architecture .module')];
  const hero = document.querySelector('.hero--portrait');
  function track(element, update, reset) {
    let frame = 0, x = 0, y = 0;
    function clear() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      reset(element);
    }
    element.addEventListener('pointermove', event => {
      if (!capable.matches || event.pointerType === 'touch') return;
      x = event.clientX; y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = element.getBoundingClientRect();
        if (rect.width && rect.height) update(element, Math.max(0, Math.min(1,(x-rect.left)/rect.width)), Math.max(0, Math.min(1,(y-rect.top)/rect.height)));
      });
    }, {passive:true});
    element.addEventListener('pointerleave', clear);
    element.addEventListener('pointercancel', clear);
    capable.addEventListener?.('change', clear);
  }
  if (hero) track(hero, (el,x,y) => {
    el.style.setProperty('--spot-x', (x*100).toFixed(1)+'%');
    el.style.setProperty('--spot-y', (y*100).toFixed(1)+'%');
  }, el => {el.style.removeProperty('--spot-x');el.style.removeProperty('--spot-y');});
  targets.forEach(target => track(target, (el,x,y) => {
    el.style.setProperty('--rx', ((.5-y)*7).toFixed(2)+'deg');
    el.style.setProperty('--ry', ((x-.5)*7).toFixed(2)+'deg');
  }, el => {el.style.removeProperty('--rx');el.style.removeProperty('--ry');}));
})();
