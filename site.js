// shared by every page: day and night, the morphing nav, and gentle reveals
{
const root=document.documentElement,nav=document.getElementById('nav'),menu=document.getElementById('menu');
// the whole page crossfades between day and night instead of snapping
window.setMode=m=>{if(root.dataset.mode&&root.dataset.mode!==m&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){document.startViewTransition(()=>applyMode(m));return}applyMode(m)};
const applyMode=m=>{root.dataset.mode=m;localStorage.setItem('tehnii-mode',m);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',m==='night'?'#0f0e0c':'#f4f1ec');
  dispatchEvent(new CustomEvent('tehnii-mode',{detail:m}))};
setMode(root.dataset.mode);
document.getElementById('mode').onclick=()=>setMode(root.dataset.mode==='night'?'day':'night');

// at the top the nav is a wide, open bar; once you move it gathers into a floating pill
const hero=document.querySelector('.hero');
const onScroll=()=>{const y=scrollY;nav.classList.toggle('float',y>40);
  // on the homepage the big wordmark is the logo, so the small one only arrives as it leaves
  if(hero)nav.classList.toggle('hide-logo',y<innerHeight*.45)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
menu.onclick=()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
nav.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>{if(nav.classList.contains('open'))menu.click()}));
nav.querySelector('.scrim')?.addEventListener('click',()=>menu.click());
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))menu.click()});

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
window.reveal=el=>io.observe(el);
document.querySelectorAll('.reveal').forEach(reveal);
}

// loader: lift it once the page has loaded, after at least a beat so the bulb can warm; never wait past 4s
{const l=document.querySelector('.loader');
 if(l&&!document.documentElement.classList.contains('seen')){
   const go=()=>setTimeout(()=>{l.classList.add('done');sessionStorage.setItem('tehnii-seen','1')},Math.max(0,1300-performance.now()));
   document.readyState==='complete'?go():addEventListener('load',go,{once:true});setTimeout(go,4000)}}
