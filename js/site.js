// Shared behaviour for loganstaub.github.io. Each part runs only when its elements exist.
{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* Screenshot carousel (projects page) */
const car=$('car');
if(car&&window.SHOTS){
  const shots=window.SHOTS;
  car.innerHTML=shots.map(([f,,t,,,ph],i)=>ph
    ?`<figure class="slide phone"><div><img src="img/${f}-sm.webp" srcset="img/${f}-sm.webp 390w, img/${f}.webp 780w" sizes="360px" width="780" height="1688" alt="${t} screen" loading="lazy" decoding="async"></div></figure>`
    :`<figure class="slide"><img src="img/${f}-sm.webp" srcset="img/${f}-sm.webp 720w, img/${f}.webp 1440w" sizes="(min-width: 1300px) 1200px, 92vw" width="1440" height="900" alt="${t} screen" ${i?'loading="lazy" ':''}decoding="async"></figure>`).join('');
  $('thumbs').innerHTML=shots.map(([f,,t],i)=>`<button type="button" id="th-${i}" aria-label="Show ${t}"><img src="img/${f}-thumb.webp" width="184" height="116" alt="" loading="lazy" decoding="async"></button>`).join('');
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
    const im=$('erdimg');$('erd-link').href=b.dataset.src;im.width=b.dataset.w;im.height=b.dataset.h;im.src=b.dataset.src;im.alt=b.dataset.alt});
}

/* Scroll reveal: content fades up a few pixels as it enters, staggered within
   a group. Skipped for reduced motion; without JS everything is visible. */
if(!calm&&'IntersectionObserver' in window){
  const groups=['.sec-head','.bento','.glance','.bio','.links','.brief','.nums','.built','.show','.duo','.grid2','.exp','.sk','.next .wrap'];
  const items=[];
  document.querySelectorAll(groups.join(',')).forEach(g=>{
    if(g.closest('.hero-card'))return;
    const kids=g.matches('.sec-head,.bio,.links,.show,.nums')?[g]:[...g.children];
    kids.forEach((el,i)=>{el.classList.add('rv');el.style.setProperty('--i',Math.min(i,5));items.push(el)});
  });
  const rio=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');rio.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
  items.forEach(el=>rio.observe(el));
}

/* Copy buttons (home contact section) */
document.addEventListener('click',async e=>{
  const b=e.target.closest('.copy');if(!b)return;
  const st=$('copy-status');
  clearTimeout(b._t);
  try{await navigator.clipboard.writeText(b.dataset.v);b.classList.add('done');b.textContent='Copied';if(st)st.textContent='Copied to clipboard'}
  catch{b.textContent='Select to copy';if(st)st.textContent='Copy failed; select the text to copy it'}
  b._t=setTimeout(()=>{b.classList.remove('done');b.textContent='Copy';if(st)st.textContent=''},2000);
});
}
