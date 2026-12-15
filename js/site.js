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

/* Waves: a 3D field of dots joined by faint lines, seen in perspective from
   just above the surface. Heights come from a few overlapping sine waves.
   On load the field swells up from flat; after that the wave phase is tied
   to scroll position, so the water moves while the page scrolls and is
   still when it stops. With reduced motion it is drawn once, still. */
{
  const cv=document.createElement('canvas');
  cv.className='sea';cv.setAttribute('aria-hidden','true');
  document.body.prepend(cv);
  const ctx=cv.getContext('2d');
  const ROWS=40,Z0=1.8,Z1=40,DX=.6,CAM=1.9;
  const RGB='169,195,232'; // the slate theme's blue, kept faint
  let W=0,H=0,dpr=1,amp=calm?1:0,phase=0,swellStart=0,cols=[];
  const height=(x,z,t)=>.55*Math.sin(.3*x+.5*z+t)+.32*Math.sin(.2*x-.6*z+1.4*t)+.14*Math.sin(.85*x+.3*z+.8*t);
  const zs=[...Array(ROWS)].map((_,r)=>Z0*Math.pow(Z1/Z0,r/(ROWS-1))); // rows thin out evenly into the distance
  const size=()=>{
    dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;
    const half=(W/2+60)*Z1/(H*.85),n=Math.ceil(half/DX);
    cols=[...Array(2*n+1)].map((_,i)=>(i-n)*DX);
  };
  const draw=()=>{
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);
    const f=H*.85,hz=H*.46,cx=W/2,t=phase;
    // project every grid point once
    const P=zs.map(z=>cols.map(x=>{const y=amp*height(x,z,t);return [cx+x*f/z,hz+(CAM-y)*f/z]}));
    const on=([x,y])=>x>-20&&x<W+20&&y<H+20;
    for(let r=ROWS-1;r>=0;r--){ // far to near
      const near=1-r/(ROWS-1),a=.03+.22*near*near,row=P[r],nxt=P[r+1];
      ctx.beginPath();
      for(let i=0;i<row.length;i++){
        const p=row[i];
        if(i&&(on(p)||on(row[i-1]))){ctx.moveTo(...row[i-1]);ctx.lineTo(...p)} // along the wave
        if(nxt&&(on(p)||on(nxt[i]))){ctx.moveTo(...nxt[i]);ctx.lineTo(...p)}    // toward the horizon
      }
      ctx.strokeStyle=`rgba(${RGB},${(a*.5).toFixed(3)})`;ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle=`rgba(${RGB},${a.toFixed(3)})`;
      const rad=.5+1.4*near;
      ctx.beginPath();
      for(const p of row)if(on(p)){ctx.moveTo(p[0]+rad,p[1]);ctx.arc(p[0],p[1],rad,0,6.283)}
      ctx.fill();
    }
  };
  const scrollPhase=()=>scrollY*.0035;
  size();
  if(calm){phase=scrollPhase();draw()}
  else{
    let queued=false;
    const frame=now=>{
      if(!swellStart)swellStart=now;
      const p=Math.min((now-swellStart)/1800,1),e=1-Math.pow(1-p,3);
      amp=e;phase=scrollPhase()-1.6*(1-e); // rises from flat while rolling forward
      draw();
      if(p<1)requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    addEventListener('scroll',()=>{if(queued||amp<1)return;queued=true;requestAnimationFrame(()=>{queued=false;phase=scrollPhase();draw()})},{passive:true});
  }
  addEventListener('resize',()=>{size();draw()});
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
