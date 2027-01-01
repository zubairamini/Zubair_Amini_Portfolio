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
    workflow: {title:"Enterprise solution lifecycle", steps:["Analyze","Design","Implement","Optimize"], description:"Transform business requirements into modular ERP and MIS solutions, with robust workflows, reliable data and sustainable implementation."},
    control: {title:"Full-stack delivery", steps:["Design","Build","Test","Deploy"], description:"Develop responsive interfaces, secure server-side logic and database-driven applications using Laravel, React and Next.js."},
    data: {title:"Data engineering lifecycle", steps:["Collect","Validate","Model","Visualize"], description:"Design reliable databases, validate and transform information, and deliver actionable insights through SQL and Power BI."},
    insights: {title:"Integration & automation", steps:["Connect","Validate","Sync","Monitor"], description:"Connect applications through REST APIs, automate recurring business processes and improve the reliability of information exchange."}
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
  const items = [...document.querySelectorAll('[data-project-type]')];
  const note = document.querySelector('[data-project-note]');
  const result = document.querySelector('#project-results');
  const empty = document.querySelector('[data-project-empty]');
  let filter = 'all';
  const rows = items.map(item => ({
    item, search: (item.textContent + ' ' + (item.querySelector('a')?.getAttribute('href') || '')).toLowerCase()
  }));
  function refresh() {
    const query = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    rows.forEach(({item, search}) => {
      const match = (filter === 'all' || item.dataset.projectType === filter) && query.every(word => search.includes(word));
      item.hidden = !match;
      if (match) count++;
    });
    if (note) note.hidden = query.length > 0 || !['all','website'].includes(filter);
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

// Real-time perspective projection of original polygonal technology models.
// No external 3D library, textures, or network requests.
(() => {
  const canvas = document.querySelector('#system-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = canvas.parentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controls = [...document.querySelectorAll('[data-scene-action]')];
  const indicator = document.querySelector('#scene-selected');
  const fallback = document.querySelector('#scene-fallback');
  let w=0,h=0,dpr=1,yaw=-.74,pitch=.63,paused=reduced.matches,visible=true,drag=null,frame=0,last=0,phase=0,selected='workflow';
  const nodes={
    workflow:{x:-2.25,z:-2.2,name:'Enterprise systems',label:'SERVER',height:1.88},
    data:{x:2.25,z:-2.2,name:'Data engineering & BI',label:'DATABASE',height:1.8},
    control:{x:-2.25,z:2.2,name:'Full-stack development',label:'APPLICATION',height:1.72},
    insights:{x:2.25,z:2.2,name:'Integration & automation',label:'API NETWORK',height:1.38}
  };
  const faces=[], board=[], links=[];
  const point=(x,y,z)=>[x,y,z];
  function addFace(list,vertices,color,group='',edge='#7ab6ff35'){list.push({vertices,color,group,edge});}
  function box(list,x,y,z,sx,sy,sz,colors,group=''){
    const a=x-sx/2,b=x+sx/2,c=z-sz/2,d=z+sz/2,t=y+sy;
    const v=[point(a,y,c),point(b,y,c),point(b,y,d),point(a,y,d),point(a,t,c),point(b,t,c),point(b,t,d),point(a,t,d)];
    const index=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[0,3,2,1]];
    index.forEach((ids,i)=>addFace(list,ids.map(k=>v[k]),colors[i%colors.length],group));
  }
  const navy=['#26558e','#173860','#204a7d','#142d51','#407bb3','#12294c'];
  const silver=['#4387bc','#25608f','#306f9f','#1d4c78','#83c2ea','#1a416a'];
  const light=['#78bafa','#2e69b2','#518ed0','#316fa8','#b1e1ff','#285d9d'];
  const black=['#133054','#0a1c36','#1a3d66','#0d2746','#29517a','#091d3a'];
  const cyan=['#57caff','#217cba','#369dd7','#1b649b','#bbf4ff','#16557c'];
  box(board,0,-.27,0,7.6,.34,7.6,navy);
  box(board,0,-.48,0,7.25,.20,7.25,black);
  // Central microprocessor, including metallic contacts and layered package.
  box(faces,0,.10,0,2.08,.16,2.08,black,'core');
  box(faces,0,.26,0,1.76,.24,1.76,silver,'core');
  box(faces,0,.50,0,1.34,.20,1.34,light,'core');
  box(faces,0,.70,0,.89,.065,.89,cyan,'core');
  for(let i=0;i<6;i++){
    const p=-.7+i*.28;
    box(faces,p,.13,-1.08,.12,.055,.48,light,'core');box(faces,p,.13,1.08,.12,.055,.48,light,'core');
    box(faces,-1.08,.13,p,.48,.055,.12,light,'core');box(faces,1.08,.13,p,.48,.055,.12,light,'core');
  }
  function pad(n,g){box(faces,n.x,.08,n.z,1.65,.13,1.65,black,g);box(faces,n.x,.21,n.z,1.45,.10,1.45,navy,g);}
  // Four deliberately different physical forms representing the software layers.
  for(const [g,n] of Object.entries(nodes)){
    pad(n,g);
    links.push({g,points:[point(Math.sign(n.x)*.95,.10,0),point(Math.sign(n.x)*1.6,.10,0),point(Math.sign(n.x)*1.6,.10,n.z),point(n.x,.10,n.z)]});
  }
  const s=nodes.workflow;
  for(let i=0;i<3;i++){
    const y=.31+i*.47;
    box(faces,s.x,y,s.z,1.22,.43,1.12,i%2?silver:navy,'workflow');
    box(faces,s.x,y+.11,s.z-.575,.92,.18,.045,black,'workflow');
    for(let k=0;k<3;k++) box(faces,s.x-.34+k*.18,y+.17,s.z-.61,.075,.064,.026,cyan,'workflow');
    box(faces,s.x+.35,y+.15,s.z-.61,.12,.09,.03,light,'workflow');
  }
  function cylinder(x,y,z,r,ht,group){
    const steps=20,top=[],bottom=[];
    for(let i=0;i<steps;i++){
      const a=i*Math.PI*2/steps;top.push(point(x+r*Math.cos(a),y+ht,z+r*Math.sin(a)));bottom.push(point(x+r*Math.cos(a),y,z+r*Math.sin(a)));
    }
    for(let i=0;i<steps;i++){const j=(i+1)%steps;addFace(faces,[bottom[i],bottom[j],top[j],top[i]],i%3===0?'#3886b7':'#255d93',group);}
    addFace(faces,top,'#83c4ee',group);
  }
  const d=nodes.data;
  for(let i=0;i<3;i++){cylinder(d.x,.33+i*.43,d.z,.64,.34,'data');cylinder(d.x,.67+i*.43,d.z,.48,.07,'data');}
  // Application model: a browser-like development workstation.
  const c=nodes.control;
  box(faces,c.x,.31,c.z,.76,.10,.66,silver,'control');
  box(faces,c.x,.41,c.z,.20,.36,.19,navy,'control');
  box(faces,c.x,.77,c.z,1.48,.94,.18,silver,'control');
  box(faces,c.x,.86,c.z-.103,1.30,.76,.035,black,'control');
  box(faces,c.x,.96,c.z-.126,1.10,.095,.02,cyan,'control');
  for(let k=0;k<3;k++){
    const width=[.64,.92,.48][k];
    box(faces,c.x-.47+width/2,1.12+k*.14,c.z-.128,width,.055,.025,k===1?light:cyan,'control');
  }
  // API network model: a gateway with three connected service nodes.
  const a=nodes.insights;
  box(faces,a.x,.31,a.z,.67,.83,.67,cyan,'insights');
  box(faces,a.x,.55,a.z-.35,.40,.18,.04,black,'insights');
  [[-.58,-.5],[.58,-.5],[0,.65]].forEach(([x,z],i)=>{
    box(faces,a.x+x,.31,a.z+z,.42,.36+(i%2)*.15,.42,silver,'insights');
    box(faces,a.x+x,.31,a.z+z,.49,.065,.49,navy,'insights');
    box(faces,a.x+x/2,.36,a.z+z/2,Math.max(.12,Math.abs(x)),.07,Math.max(.12,Math.abs(z)),light,'insights');
  });
  function project(v){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const x=v[0]*cy-v[2]*sy,z=v[0]*sy+v[2]*cy,y=v[1]-.42;
    const zz=z*cp-y*sp,yy=y*cp+z*sp;
    const scale=Math.min(w/12.2,h/9.4)*14/(14+zz);
    return [w*.5+x*scale,h*.51-yy*scale,zz];
  }
  function polygon(f){
    const p=f.vertices.map(project);
    return {p,depth:p.reduce((sum,v)=>sum+v[2],0)/p.length,f};
  }
  function paint(list){
    const projected=list.map(polygon).sort((a,b)=>b.depth-a.depth);
    for(const {p,f} of projected){
      ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();
      ctx.fillStyle=f.color;ctx.fill();
      ctx.lineWidth=f.group===selected?1.25:.6;ctx.strokeStyle=f.group===selected?'#b4ebffb5':f.edge;ctx.stroke();
    }
  }
  function line(points,color,width=1){
    ctx.beginPath();points.map(project).forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function draw(){
    if(!w||!h)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    paint(board);
    for(let i=-3.5;i<=3.5;i+=.5){
      line([point(i,.085,-3.7),point(i,.085,3.7)],'#75afff19',.65);
      line([point(-3.7,.085,i),point(3.7,.085,i)],'#75afff19',.65);
    }
    for(const link of links){
      const active=link.g===selected;
      line(link.points,active?'#71dbffc0':'#5799e663',active?2.3:1.4);
      const t=(phase*.65+(link.g===selected?0:.4))%1,segment=Math.min(2,Math.floor(t*3)),f=t*3-segment;
      const p=link.points[segment],q=link.points[segment+1],v=project(p.map((x,i)=>x+(q[i]-x)*f));
      ctx.fillStyle=active?'#e1fcff':'#68c5ff';ctx.beginPath();ctx.arc(v[0],v[1],active?3:2,0,Math.PI*2);ctx.fill();
    }
    paint(faces);
    const n=nodes[selected],anchor=project(point(n.x,n.height+.16,n.z));
    const label=n.label;ctx.font='600 10px ui-monospace, monospace';
    const width=ctx.measureText(label).width+16,xx=Math.min(w-width-5,Math.max(5,anchor[0]-width/2)),yy=Math.min(h-28,Math.max(5,anchor[1]-24));
    ctx.strokeStyle='#8ae1ffb5';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(anchor[0],anchor[1]+4);ctx.lineTo(xx+width/2,yy+20);ctx.stroke();
    ctx.fillStyle='#082346';ctx.fillRect(xx,yy,width,20);ctx.strokeRect(xx,yy,width,20);ctx.fillStyle='#d6faff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,xx+width/2,yy+10);ctx.textAlign='start';
  }
  function resize(){
    const rect=stage.getBoundingClientRect();
    w=rect.width;h=rect.height;dpr=Math.min(window.devicePixelRatio||1,1.7);
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));draw();
  }
  function tick(now){
    frame=0;
    if(!visible||document.hidden||paused||drag)return;
    if(!last||now-last>=30){
      const delta=last?Math.min((now-last)/1000,.1):0;last=now;yaw+=delta*.22;phase+=delta;draw();
    }
    schedule();
  }
  function schedule(){if(!frame&&visible&&!paused&&!drag&&!document.hidden)frame=requestAnimationFrame(tick);}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  function sync(){const button=controls.find(x=>x.dataset.sceneAction==='pause');if(button){button.textContent=paused?'Play rotation':'Pause rotation';button.setAttribute('aria-pressed',String(paused));}}
  function setPaused(value){paused=value;stop();sync();draw();schedule();}
  controls.forEach(button=>button.addEventListener('click',()=>{
    switch(button.dataset.sceneAction){
      case 'left':yaw-=Math.PI/8;break;
      case 'right':yaw+=Math.PI/8;break;
      case 'pause':setPaused(!paused);return;
      case 'reset':yaw=-.74;pitch=.63;phase=0;break;
    }
    draw();
  }));
  for(const button of document.querySelectorAll('[data-layer]'))button.addEventListener('click',()=>{if(nodes[button.dataset.layer]){selected=button.dataset.layer;indicator.textContent=nodes[selected].name;draw();}});
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};stop();
    if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(.32,Math.min(1.05,pitch+(e.clientY-drag.y)*.006));
    drag.x=e.clientX;drag.y=e.clientY;draw();
  });
  function release(e){if(!drag||e.pointerId!==drag.id)return;drag=null;schedule();}
  for(const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])canvas.addEventListener(event,release);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(stage);else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop();else{draw();schedule();}},{threshold:.03}).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule();});
  reduced.addEventListener?.('change',()=>setPaused(reduced.matches));
  fallback.hidden=true;sync();resize();schedule();
})();
