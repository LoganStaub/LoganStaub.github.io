// Shared behaviour for loganstaub.github.io. Each part runs only when its elements exist.
{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Theme toggle: follows the system until the visitor picks, then remembers */
const root=document.documentElement,tb=$('theme');
if(tb){
  const mq=matchMedia('(prefers-color-scheme: dark)');
  const cur=()=>root.dataset.theme||(mq.matches?'dark':'light');
  const sync=()=>tb.setAttribute('aria-pressed',String(cur()==='dark'));
  tb.addEventListener('click',()=>{
    const next=cur()==='dark'?'light':'dark';
    root.dataset.theme=next;
    try{localStorage.setItem('theme',next)}catch(e){}
    sync();
  });
  mq.addEventListener('change',sync);
  sync();
}

/* Home: highlight the nav link for the section in view */
const navLinks=[...document.querySelectorAll('.site-nav a[href^="#"]')];
if(navLinks.length&&'IntersectionObserver' in window){
  const byId=new Map(navLinks.map(a=>[a.hash.slice(1),a]));
  const secs=[...byId.keys()].map(id=>$(id)).filter(Boolean);
  const mark=id=>navLinks.forEach(a=>a===byId.get(id)?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  const vis=new Set();
  const sio=new IntersectionObserver(es=>{
    es.forEach(en=>en.isIntersecting?vis.add(en.target.id):vis.delete(en.target.id));
    const first=secs.find(s=>vis.has(s.id));mark(first?first.id:null);
  },{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>sio.observe(s));
}

/* Profile photo: fall back to initials until img/profile.jpg exists */
const ph=document.querySelector('.photo img');
if(ph){const miss=()=>{ph.remove()};ph.addEventListener('error',miss);if(ph.complete&&!ph.naturalWidth)miss();}

/* Hero card follows the cursor anywhere on the page */
const card=$('card'),sky=$('sky');
if(card&&!calm&&fine){
  let tx=0,ty=0,cx=0,cy=0,run=false;
  const step=()=>{
    cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
    card.style.setProperty('--ry',(cx*8).toFixed(2)+'deg');
    card.style.setProperty('--rx',(-cy*6).toFixed(2)+'deg');
    if(sky){sky.style.setProperty('--px',(-cx*24).toFixed(1)+'px');sky.style.setProperty('--py',(-cy*18).toFixed(1)+'px')}
    if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002)requestAnimationFrame(step);else run=false;
  };
  const kick=()=>{if(!run){run=true;requestAnimationFrame(step)}};
  addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();
    tx=((e.clientX-(r.left+r.width/2))/innerWidth)*2;ty=((e.clientY-(r.top+r.height/2))/innerHeight)*2;
    tx=Math.max(-1,Math.min(1,tx));ty=Math.max(-1,Math.min(1,ty));
    kick();
  },{passive:true});
  document.addEventListener('pointerleave',()=>{tx=0;ty=0;kick()});
}

/* Small hover tilt on tiles */
if(!calm&&fine){
  document.querySelectorAll('.tile').forEach(t=>{
    t.addEventListener('pointermove',e=>{const r=t.getBoundingClientRect();
      t.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*6).toFixed(2)+'deg');
      t.style.setProperty('--rx',(-((e.clientY-r.top)/r.height-.5)*6).toFixed(2)+'deg')});
    t.addEventListener('pointerleave',()=>{t.style.setProperty('--rx','0deg');t.style.setProperty('--ry','0deg')});
  });
}

/* Screenshot carousel (projects page) */
const car=$('car');
if(car&&window.SHOTS){
  const shots=window.SHOTS;
  car.innerHTML=shots.map(([f,,t,,,ph],i)=>ph
    ?`<figure class="slide phone"><div><img src="img/${f}.jpg" alt="${t} screen" loading="lazy"></div></figure>`
    :`<figure class="slide"><img src="img/${f}.jpg" alt="${t} screen" ${i?'loading="lazy"':''}></figure>`).join('');
  $('thumbs').innerHTML=shots.map(([f,,t],i)=>`<button id="th-${i}" aria-label="Show ${t}"><img src="img/${f}.jpg" alt="" loading="lazy"></button>`).join('');
  let cur=0,lock=0,lt,st;
  const show=i=>{
    const [,u,t,d,m]=shots[i];cur=i;
    $('count').textContent=(i+1)+' / '+shots.length;
    $('url').textContent='srca · '+u;
    $('cap').innerHTML=`<div><h3>${t}</h3>${m?'<span class="mine">My work: security and sign-in</span>':''}</div><p>${d}</p>`;
    document.querySelectorAll('.thumbs button').forEach((b,j)=>b.classList.toggle('on',j===i));
  };
  const go=i=>{i=(i+shots.length)%shots.length;lock=1;clearTimeout(lt);lt=setTimeout(()=>lock=0,700);car.scrollTo({left:i*car.clientWidth});show(i)};
  $('prev').addEventListener('click',()=>go(cur-1));
  $('next').addEventListener('click',()=>go(cur+1));
  $('thumbs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.id.slice(3))});
  car.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}});
  car.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{if(lock)return;const i=Math.round(car.scrollLeft/car.clientWidth);if(i!==cur)show(i)},80)},{passive:true});
  show(0);
}

/* ERD tabs */
const tabs=$('tabs');
if(tabs){
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    tabs.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});
    $('erd-link').href=b.dataset.src;$('erdimg').src=b.dataset.src;$('erdimg').alt=b.dataset.alt});
}

/* Count-up figures (final values are already in the HTML) */
if(!calm&&'IntersectionObserver' in window){
  const cio=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;cio.unobserve(en.target);
    const el=en.target,n=+el.dataset.n,t0=performance.now();
    const tick=t=>{const k=Math.min(1,(t-t0)/1100);el.textContent=Math.round(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(tick)};
    requestAnimationFrame(tick)}),{threshold:.6});
  document.querySelectorAll('[data-n]').forEach(b=>cio.observe(b));
}

/* Copy buttons (contact page) */
document.addEventListener('click',async e=>{
  const b=e.target.closest('.copy');if(!b)return;
  const st=$('copy-status');
  try{await navigator.clipboard.writeText(b.dataset.v);b.textContent='Copied';if(st)st.textContent='Copied to clipboard'}
  catch{b.textContent='Select to copy';if(st)st.textContent='Copy failed; select the text to copy it'}
  setTimeout(()=>{b.textContent='Copy';if(st)st.textContent=''},1800);
});
}
