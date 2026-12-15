// Shared behaviour for loganstaub.github.io. Each part runs only when its elements exist.
{
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;

/* Header drawer: three layers drop in (CSS); the page behind is blurred and
   made inert so focus stays in the header and drawer while it is open */
const menuBtn=$('menu-btn'),drawer=$('drawer');
if(menuBtn&&drawer){
  const behind=[...document.querySelectorAll('main,footer')];
  const label=menuBtn.querySelector('.menu-label');
  let ft;
  const setOpen=(open,returnFocus)=>{
    root.classList.toggle('menu-open',open);
    drawer.classList.toggle('open',open);
    drawer.inert=!open;
    behind.forEach(el=>el.inert=open);
    menuBtn.setAttribute('aria-expanded',String(open));
    label.textContent=open?'Close':'Menu';
    clearTimeout(ft);
    if(open)ft=setTimeout(()=>drawer.querySelector('a').focus({preventScroll:true}),calm?0:450);
    else if(returnFocus)menuBtn.focus();
  };
  drawer.inert=true;
  menuBtn.addEventListener('click',()=>setOpen(!drawer.classList.contains('open'),false));
  $('scrim').addEventListener('click',()=>setOpen(false,false));
  drawer.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false,false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('open'))setOpen(false,true)});
}

/* Waves: four layers of ocean in front of the sky. Each path repeats every
   half of its width, so shifting it by up to one period loops seamlessly.
   After the load swell (CSS), the offset is a function of scroll position:
   the water moves while the page scrolls and is still when it stops. */
{
  const P=1440,H=200;
  const layers=[ // height, crest color, deep color, amplitude, cycles, speed
    ['50vh','#5a2f58','#2a2b52',9,2,.12],
    ['39vh','#4c2c57','#23264a',11,3,.22],
    ['28vh','#3b2a55','#1b2142',13,2,.36],
    ['17vh','#2c2650','#151a36',15,3,.55]];
  const crest=(A,n,ph)=>{
    let d='';
    for(let x=0;x<=2*P;x+=16){
      const t=2*Math.PI*x/P;
      d+=`${x?' L':'M'}${x} ${(28+A*Math.sin(n*t+ph)+A*.4*Math.sin((n*2+1)*t+ph*1.7)).toFixed(1)}`;
    }
    return d;
  };
  const sea=document.createElement('div');
  sea.className='sea';sea.setAttribute('aria-hidden','true');
  sea.innerHTML=layers.map(([h,top,deep,A,n],i)=>
    `<div class="wave" style="--h:${h};--d:${i*.12}s"><svg viewBox="0 0 ${2*P} ${H}" preserveAspectRatio="none"><defs><linearGradient id="wg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${deep}"/></linearGradient></defs><path fill="url(#wg${i})" d="${crest(A,n,i*1.3)} L${2*P} ${H} L0 ${H}Z"/><path fill="none" stroke="#ff9a7a" stroke-opacity="${.16+i*.05}" stroke-width="1.5" vector-effect="non-scaling-stroke" d="${crest(A,n,i*1.3)}"/></svg></div>`).join('');
  document.body.prepend(sea);
  if(!calm){
    const svgs=[...sea.querySelectorAll('svg')];
    let queued=false;
    const move=()=>{
      queued=false;
      const y=scrollY,w=innerWidth;
      svgs.forEach((svg,i)=>{
        const sp=layers[i][5];
        const x=-((y*sp)%w);
        const bob=Math.sin(y/(240+i*70))*(3+i*2.5);
        svg.style.transform=`translate3d(${x.toFixed(1)}px,${bob.toFixed(1)}px,0)`;
      });
    };
    addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(move)}},{passive:true});
    addEventListener('resize',move);
    move();
  }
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
