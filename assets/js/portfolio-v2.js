(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('#navigation');
  function setMenu(open) { nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',String(open)); menu.setAttribute('aria-label',open?'Close navigation':'Open navigation'); }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus();}});
  const filters = [...document.querySelectorAll('[data-filter]')], projects = [...document.querySelectorAll('.project')], count = document.querySelector('.filter-count');
  filters.forEach(button=>button.addEventListener('click',()=>{
    const filter=button.dataset.filter;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    let visible=0; projects.forEach(p=>{p.hidden=filter!=='all' && p.dataset.category!==filter;if(!p.hidden)visible++;});
    count.textContent=visible+' '+(visible===1?'project':'projects');
  }));
  const gallery = [["assets/img/portfolio/Web5.png","assets/img/portfolio/Web6.png","assets/img/portfolio/Web3.png","assets/img/portfolio/Web2.png","assets/img/portfolio/Web1.png"],["assets/img/portfolio/web122.png","assets/img/portfolio/Web81.png","assets/img/portfolio/Screenshot%202024-01-15%20153136.png","assets/img/portfolio/Screenshot%202024-01-15%20152903.png"],["assets/img/portfolio/Screenshot%202024-01-15%20153306.png","assets/img/portfolio/Screenshot%202024-01-15%20153328.png","assets/img/portfolio/Screenshot%202024-01-15%20153358.png"],["assets/img/portfolio/Capture.JPG","assets/img/portfolio/Capture2.JPG","assets/img/portfolio/Capture4323.JPG","assets/img/portfolio/Capture4352.JPG","assets/img/portfolio/Capture3.JPG"],["assets/img/portfolio/Web4.png","assets/img/portfolio/Web15.png","assets/img/portfolio/Web11.png"],["assets/img/portfolio/Desktop2.png","assets/img/portfolio/Desktop3.png","assets/img/portfolio/Desktop10.png"],["assets/img/portfolio/Desktop5.png","assets/img/portfolio/Desktop11.png","assets/img/portfolio/Desktop14.png","assets/img/portfolio/Desktop12.png","assets/img/portfolio/Desktop4.png"],["assets/img/portfolio/Desktop1.png","assets/img/portfolio/Desktop6.png"],["assets/img/portfolio/Capture34.JPG","assets/img/portfolio/Capture234.JPG","assets/img/portfolio/Captur435e.JPG","assets/img/portfolio/Capture43.JPG"],["assets/img/portfolio/Capture321.JPG","assets/img/portfolio/Capture324.JPG","assets/img/portfolio/Capture546.JPG"]];
  const dialog = document.querySelector('#gallery-dialog'), image = document.querySelector('#gallery-image'), title = document.querySelector('#gallery-title'), position = document.querySelector('#gallery-count'), prev = document.querySelector('#gallery-prev'), next = document.querySelector('#gallery-next');
  let group=0, index=0, opener=null;
  function render(){const shots=gallery[group];image.src=shots[index];image.alt=title.textContent+' screenshot '+(index+1);position.textContent=(index+1)+' / '+shots.length;prev.disabled=index===0;next.disabled=index===shots.length-1;}
  document.querySelectorAll('[data-gallery]').forEach(link=>link.addEventListener('click',e=>{
    if(typeof dialog.showModal!=='function')return;
    e.preventDefault();group=Number(link.dataset.gallery);index=0;opener=link;title.textContent=link.closest('.project').querySelector('h3').textContent;render();dialog.showModal();dialog.querySelector('.gallery-close').focus();
  }));
  const step=delta=>{const newIndex=index+delta;if(newIndex>=0&&newIndex<gallery[group].length){index=newIndex;render();}};
  prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
  dialog.querySelector('.gallery-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');if(opener)opener.focus();});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}if(e.key==='ArrowRight'){e.preventDefault();step(1);}});
  document.querySelector('#year').textContent=new Date().getFullYear();
  if('IntersectionObserver' in window){const links=[...nav.querySelectorAll('a[href^="#"]')];const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(link=>{if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}});},{rootMargin:'-20% 0px -55% 0px'});links.forEach(link=>{const section=document.querySelector(link.hash);if(section)observer.observe(section);});}
})();

// Portrait motion follows real scroll position and reverses on scroll-up.
(() => {
  const hero = document.querySelector('.hero--portrait');
  const scene = document.querySelector('[data-portrait-scene]');
  if (!hero || !scene || !window.matchMedia) return;
  const pose = scene.querySelector('[data-pose-src]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const clamp = n => Math.max(0, Math.min(1, n));
  let frame = 0, ready = false, requested = false, shifted = false;
  let progress = 0, target = 0, previous = 0;
  function measure() {
    const rect = scene.getBoundingClientRect();
    target = reduced.matches ? 0 : clamp(mobile.matches
      ? (window.innerHeight * .60 - rect.top) / Math.max(100, rect.height * .52)
      : window.scrollY / Math.max(160, rect.height * .30));
    queue();
  }
  function paint(now) {
    frame = 0;
    const dt = previous ? Math.min(now - previous, 50) : 16.7;
    previous = now;
    progress = reduced.matches ? 0 : progress + (target - progress) * (1 - Math.exp(-dt / 90));
    if (Math.abs(target - progress) < .002) progress = target;
    // Smoothstep keeps the start and finish of the movement gentle.
    const p = progress * progress * (3 - 2 * progress);
    hero.style.setProperty('--portrait-y', (p * (mobile.matches ? 12 : 58)).toFixed(2) + 'px');
    hero.style.setProperty('--portrait-turn', (p * -12).toFixed(2) + 'deg');
    hero.style.setProperty('--portrait-scale', (1 - p * (mobile.matches ? .03 : .18)).toFixed(3));
    hero.style.setProperty('--portrait-glow', (p * .9).toFixed(3));
    hero.style.setProperty('--name-y', (p * -46).toFixed(2) + 'px');
    // Hysteresis avoids flicker when scroll stops near the pose threshold.
    shifted = !reduced.matches && ready && (shifted ? progress > .35 : progress > .50);
    hero.classList.toggle('pose-shifted', shifted);
    if (Math.abs(target - progress) >= .002) queue(); else previous = 0;
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  function prepare() {
    if (reduced.matches || requested || !pose) return;
    requested = true;
    pose.addEventListener('load', () => {
      const activate = () => { ready = true; hero.classList.add('pose-ready'); queue(); };
      if (pose.decode) pose.decode().then(activate, () => {});
      else activate();
    }, {once:true});
    pose.src = pose.dataset.poseSrc;
  }
  function motionChanged() { prepare(); measure(); }
  window.addEventListener('scroll', measure, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  if (reduced.addEventListener) reduced.addEventListener('change', motionChanged);
  else if (reduced.addListener) reduced.addListener(motionChanged);
  // Keep the lead portrait the highest-priority image.
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('load', prepare, {once:true});
  measure();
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
  const items = document.querySelectorAll('.section-head, .feature, .about-content, .skill-group, .project, .timeline article, .degree-card, .credentials-grid > div, .services-grid article');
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
