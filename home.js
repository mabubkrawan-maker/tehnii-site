{
const root=document.documentElement,cl=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join()})`};

// ===== hero: the wordmark, and its dot hung on a cord as a real bulb.
// Swing it and the letters' shadows swing; pull it down and the lights go off (or on).
const hero=document.querySelector('.hero'),hnight=document.getElementById('hnight'),cv=document.getElementById('hc'),hline=document.getElementById('hline'),pull=document.getElementById('pull');
const FONT=s=>`700 ${s}px "League Spartan"`;
let W,H,fs,word,dotR,home,R=0,Rset=0,p={x:0,y:0},v={x:0,y:0},drag=null,t0=performance.now(),last=t0,m=root.dataset.mode==='night'?1:0,b=0,flick=0,pulled=false;
function layout(){
  ({w:W,h:H}=L.fit(cv));const c=cv.getContext('2d');
  // landscape: the wordmark sits on the empty wall left of the sculpture; portrait: centred above it
  const wide=W>H*1.05;fs=wide?Math.min(W*.15,H*.24,250):Math.min(W*.26,H*.2,200);c.font=FONT(fs);
  const tw=c.measureText('tehnii').width;dotR=fs*.085;
  word={x:wide?Math.max(W*.06,W*.33-(tw+dotR*2.4)/2):(W-tw-dotR*2.4)/2,y:wide?H*.5+fs*.3:H*.27,w:tw};
  home={x:word.x+tw+dotR*1.55,y:word.y-fs*.53};
  Rset=home.y+10;if(!R)p={x:home.x,y:-10};
  hline.style.top=(word.y+fs*.34)+'px';Object.assign(hline.style,{left:'auto',right:(W-word.x-word.w)+'px',textAlign:'right',padding:'0'});
}
document.fonts.load(FONT(100)).then(layout);layout();new ResizeObserver(layout).observe(cv);
const at=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
cv.addEventListener('pointerdown',e=>{const q=at(e);if(Math.hypot(q.x-p.x,q.y-p.y)<Math.max(40,dotR*3.2)){drag={q,t:performance.now()};cv.setPointerCapture(e.pointerId);e.preventDefault()}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const q=at(e),now=performance.now(),dt=Math.max(.008,(now-drag.t)/1000);
  v={x:(q.x-drag.q.x)/dt*.6,y:(q.y-drag.q.y)/dt*.6};drag={q,t:now}});
const release=()=>{if(!drag)return;drag=null;
  // a long pull is the switch, like the cord on an old pendant
  if(Math.hypot(p.x-home.x,p.y+10)>R+48){setMode(root.dataset.mode==='night'?'day':'night');pulled=true;pull&&(pull.style.opacity=0)}};
cv.addEventListener('pointerup',release);cv.addEventListener('pointercancel',release);

// keyboard: the canvas is decorative, so the hint itself is the switch
if(pull){pull.tabIndex=0;pull.setAttribute('role','button');pull.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setMode(root.dataset.mode==='night'?'day':'night')}};}

function heroFrame(t){
  const c=cv.getContext('2d'),dt=Math.min(.033,(t-last)/1000),s=(t-t0)/1000;last=t;
  if(s>1.3)hero.classList.add('ready');
  // the cord drops in, then lives as a pendulum
  R=L.still||s>1.1?Rset:Rset*(1-(1-s/1.1)**3);
  const ax=home.x,ay=-10;
  if(drag){const q=drag.q,dx=q.x-ax,dy=q.y-ay,d=Math.hypot(dx,dy),mx=R+80;p=d>mx?{x:ax+dx/d*mx,y:ay+dy/d*mx}:{...q}}
  else{v.y+=2600*dt;p.x+=v.x*dt;p.y+=v.y*dt;
    const dx=p.x-ax,dy=p.y-ay,d=Math.hypot(dx,dy);
    if(d>R){const nx=dx/d,ny=dy/d;p.x=ax+nx*R;p.y=ay+ny*R;const vr=v.x*nx+v.y*ny;if(vr>0){v.x-=vr*nx;v.y-=vr*ny}}
    v.x*=.994;v.y*=.994;if(L.still){p={x:ax,y:ay+R};v={x:0,y:0}}}
  // day to night, and the bulb's warm-up when the lights go off
  const mt=root.dataset.mode==='night'?1:0;m+=(mt-m)*Math.min(1,dt*3.2);
  const bt=lerp(.55,1,m);b+=(bt*cl((s-.6)/.9)-b)*Math.min(1,dt*8);
  const K=L.dimK(b);

  c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);hnight.style.opacity=m;
  const Rv=Math.hypot(W,H);
  // at night the bulb adds its own warm pool over the photograph
  if(m>0){c.globalCompositeOperation='lighter';L.pool(c,p.x,p.y,Rv*.5,K,.3*b*m,1,1,.16)}
  // shadows of the letters, thrown away from the bulb
  c.globalCompositeOperation='source-over';c.font=FONT(fs);
  const cx=word.x+word.w/2,cy=word.y-fs*.35,dx=cx-p.x,dy=cy-p.y,d=Math.hypot(dx,dy)||1,len=fs*.55*(fs/(d*.55+fs*.45));
  for(let i=14;i>0;i--){const f=i/14;c.fillStyle=`rgba(${m>.5?'0,0,0':'60,50,40'},${lerp(.022,.06,m)*b*(1.2-f)})`;c.fillText('tehnii',word.x+dx/d*len*f,word.y+dy/d*len*f+len*f*.15)}
  // the letters: flat ink by day, lit from the bulb's side at night
  const lg=c.createRadialGradient(p.x,p.y,fs*.2,p.x,p.y,Math.max(word.w*1.1,fs*2));
  lg.addColorStop(0,mix('#2e2e2e','#fff0dc',m*b));lg.addColorStop(1,mix('#2e2e2e','#d8cab6',m));c.fillStyle=lg;c.fillText('tehnii',word.x,word.y);
  // the cord
  c.strokeStyle=m>.5?`rgba(220,200,175,${.35})`:'rgba(46,46,46,.45)';c.lineWidth=1;c.beginPath();c.moveTo(ax,ay);
  c.quadraticCurveTo(lerp(ax,p.x,.5)+(drag?0:v.x*.004),lerp(ay,p.y,.5),p.x,p.y-dotR);c.stroke();
  // the bulb
  c.globalCompositeOperation='lighter';L.pool(c,p.x,p.y,dotR*lerp(6,9,m),K+300,lerp(.5,.9,m)*b,1,1,.14);c.globalCompositeOperation='source-over';
  const g=c.createRadialGradient(p.x-dotR*.3,p.y-dotR*.3,0,p.x,p.y,dotR),lit=b*lerp(.6,1,m);
  g.addColorStop(0,mix('#f07a4a','#fff4e2',lit));g.addColorStop(.45,mix('#ea5a26','#ffa060',lit));g.addColorStop(1,'#e8501f');
  c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,dotR,0,7);c.fill();
  if(hero.getBoundingClientRect().bottom>0)requestAnimationFrame(heroFrame);else{heroOff=true}
}
let heroOff=false;requestAnimationFrame(heroFrame);
addEventListener('scroll',()=>{if(heroOff&&hero.getBoundingClientRect().bottom>0){heroOff=false;last=performance.now();requestAnimationFrame(heroFrame)}},{passive:true});

// ===== the room: scroll is the time of day and the camera pulling back, the slider is the lamp =====
const room=document.getElementById('room'),frame=document.getElementById('frame'),amb=[...room.querySelectorAll('.amb')],imgs=[...frame.querySelectorAll('img')],
  la=document.getElementById('lampA'),lb=document.getElementById('lampB'),dim=document.getElementById('dimmer'),
  hr=document.getElementById('hr'),line=document.getElementById('line'),rword=document.getElementById('rword'),rbar=document.getElementById('rbar');
const keys=[0,.3,.58,.82],STEPS=[[0,'Daylight','1 pm','Sun through the sheers. The globes rest, plain opal glass.'],
 [.22,'Golden','5 pm','The sun drops low and warm. The turned walnut catches it.'],
 [.48,'Dusk','7 pm','The globes come on, and the room gathers round the table.'],
 [.74,'Night','10 pm','Only the Virsa now, as bright as you want it.']];
const ease=t=>1-(1-t)**3;
function roomFrame(){
  const r=room.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const p=cl(-r.top/(r.height-innerHeight));
  amb.forEach((im,i)=>im.style.opacity=i?cl((p-keys[i]+.1)/.16):1);
  const on=L.warm((p-.5)/.08),night=cl((p-.7)/.14),I=dim.value/100,g=on*Math.min(1,I*5);
  // the lit frames crossfade over the room as the globes come on; the dimmer lowers their light and warms it, as a real dimmed bulb does
  la.style.opacity=g*(1-night);lb.style.opacity=g*night;
  const k=Math.min(1,(1-I)*1.6);la.style.filter=lb.style.filter=`brightness(${.12+.88*I**.8}) sepia(${.9*k}) saturate(${1+1.4*k}) hue-rotate(${-12*k}deg)`;
  // the camera starts close on the globes and pulls back; the day is washed out, the night is warm
  const z=L.still?1:lerp(1.75,1,ease(cl(p/.62)));
  frame.style.transform=`scale(${z})`;frame.style.filter=`saturate(${lerp(.5,1.08,cl(p/.6))}) contrast(1.06)`;
  const pos=innerWidth<innerHeight?`${38+24*p}% 50%`:'50% 52%';imgs.forEach(i=>i.style.objectPosition=pos);
  rbar.style.transform=`scaleX(${p})`;
  const st=STEPS.filter(s=>p>=s[0]).pop();
  if(rword.textContent!==st[1]){rword.textContent=st[1];hr.textContent=st[2];line.textContent=st[3];rword.classList.remove('swap');void rword.offsetWidth;rword.classList.add('swap')}
}
addEventListener('scroll',()=>requestAnimationFrame(roomFrame),{passive:true});dim.addEventListener('input',roomFrame);roomFrame();

// ===== the collection: every piece adrift in space, near ones large and quick, far ones small and slow =====
const field=document.getElementById('field'),chips=document.getElementById('chips'),ind=document.getElementById('ind'),tag=document.getElementById('tag');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
fetch('products.json').then(r=>r.json()).then(P=>{
  // a fixed seed, so the constellation is the same on every visit
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const order=P.map((x,i)=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  const pieces=order.map(x=>{const a=document.createElement('a');a.className='fp'+(x.cut?'':' arch');a.href=`product.html?id=${x.id}`;a.dataset.f=x.family;
    a.setAttribute('aria-label',`${x.name}, ${x.family.toLowerCase()}`);a.innerHTML=`<img src="${x.float.src}" alt="" loading="lazy" decoding="async" draggable="false">`;
    field.append(a);return{el:a,x,d:.45+rnd()*.55,ph:rnd()*6.3,sp:.1+rnd()*.12,jx:rnd(),jy:rnd(),s:1,ts:1}});
  pieces.forEach(q=>q.el.classList.toggle('near',q.d>.85&&q.x.cut));

  let W,cols,cell;
  function lay(){W=field.clientWidth;cols=W<560?2:W<1000?4:5;cell=W/cols;
    // calmer: fewer columns, more air between rows, a gentle offset on alternate rows instead of scatter
    const rows=Math.ceil(pieces.length/cols),ch=cell*(cols===2?1.25:1.05);field.style.height=rows*ch+cell*.6+'px';
    pieces.forEach((q,i)=>{const c=i%cols,r=Math.floor(i/cols),a=q.x.float.w/q.x.float.h;
      // size by depth; wide pieces get width, tall ones get height, so every piece reads at a similar weight
      const base=cell*(.3+.24*q.d)*(cols===2?1.25:1)*(q.x.cut?1:.85);q.w=Math.min(base*Math.sqrt(a),base*1.45);q.h=q.w/a;
      if(q.h>base*1.5){q.h=base*1.5;q.w=q.h*a}
      q.bx=c*cell+(cell-q.w)/2+(r%2?.18:-.18)*cell*(cols===2?.5:1)+(q.jx-.5)*cell*.12;q.by=r*ch+(ch-q.h)/2+(q.jy-.5)*ch*.12;q.el.style.width=q.w+'px'})}
  lay();new ResizeObserver(lay).observe(field);

  let mx=.5,my=.5,on=null,vis=false;
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;glow.style.visibility=vis?'':'hidden';if(vis)requestAnimationFrame(tick)}).observe(field);
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight},{passive:true});
  // at night the cursor is the only light in the room: lamps glow up as it passes them
  const glow=document.createElement('div');glow.className='glow';glow.setAttribute('aria-hidden','true');field.before(glow);
  let lx=innerWidth/2,ly=innerHeight/2;
  function tick(t){if(!vis)return;const s=t/1000,fr=field.getBoundingClientRect(),top=fr.top,night=root.dataset.mode==='night';
    const tx=fine.matches?mx*innerWidth:innerWidth/2,ty=fine.matches?my*innerHeight:innerHeight*.45;lx+=(tx-lx)*.1;ly+=(ty-ly)*.1;
    glow.style.transform=`translate(${lx}px,${ly}px)`;const R=Math.min(innerWidth,900)*.42;
    for(const q of pieces){const m=L.still?0:1,k=q.d-.5;
      q.s+=(q.ts-q.s)*.12;
      const x=q.bx+m*(Math.cos(s*q.sp+q.ph)*8*q.d-(mx-.5)*22*k),
            y=q.by+m*(Math.sin(s*q.sp*1.3+q.ph)*10*q.d-(top*.06*k)-(my-.5)*12*k),
            rot=m*Math.sin(s*q.sp*.8+q.ph)*.6;
      q.el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${q.s})`;
      const d=Math.hypot(fr.left+x+q.w/2-lx,top+y+q.h/2-ly)/R,o=night?.16+.84*Math.exp(-d*d):1;
      if(Math.abs((q.o??1)-o)>.01){q.o=o;q.el.firstChild.style.opacity=o}}
    if(on&&fine.matches)placeTag();requestAnimationFrame(tick)}

  function placeTag(){const r=on.el.getBoundingClientRect();tag.style.transform=`translate(${Math.min(r.right+14,innerWidth-220)}px,${r.top+r.height/2-20}px)`}
  function focus(q){if(on===q)return;if(on)on.ts=1;on=q;field.classList.toggle('focus',!!q);pieces.forEach(p=>p.el.classList.toggle('on',p===q));
    if(!q){tag.classList.remove('show');return}
    q.ts=cols===2?1.35:1.4;tag.querySelector('b').textContent=q.x.name;
    tag.querySelector('small').textContent=fine.matches?q.x.family.replace(' and installations',''):'Tap again to open';tag.classList.add('show');
}
  pieces.forEach(q=>{
    q.el.addEventListener('pointerenter',()=>{if(fine.matches)focus(q)});
    q.el.addEventListener('pointerleave',()=>{if(fine.matches&&on===q)focus(null)});
    q.el.addEventListener('focus',()=>focus(q));q.el.addEventListener('blur',()=>{if(on===q)focus(null)});
    // on touch the first tap brings a piece close, the second opens it
    q.el.addEventListener('click',e=>{if(!fine.matches&&on!==q){e.preventDefault();focus(q)}})});
  document.addEventListener('pointerdown',e=>{if(!fine.matches&&on&&!e.target.closest('.fp'))focus(null)});

  const fams=['All',...new Set(P.map(x=>x.family))];
  fams.forEach((f,i)=>{const bt=document.createElement('button');bt.type='button';bt.dataset.f=f;bt.setAttribute('aria-pressed',i===0);
    bt.innerHTML=`${f==='Chandeliers and installations'?'Chandeliers':f}<sup>${f==='All'?P.length:P.filter(x=>x.family===f).length}</sup>`;chips.append(bt)});
  const moveInd=()=>{const a=chips.querySelector('[aria-pressed=true]');ind.style.left=a.offsetLeft+'px';ind.style.width=a.offsetWidth+'px'};
  moveInd();new ResizeObserver(moveInd).observe(chips);
  chips.addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;
    chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===bt));moveInd();
    pieces.forEach(q=>{const show=bt.dataset.f==='All'||q.x.family===bt.dataset.f;q.el.classList.toggle('out',!show);q.ts=show?1:.6;q.el.tabIndex=show?0:-1})});

});


// ===== Umer: a slow camera move down the room to where he sits, and four lines in the light =====
const story=document.getElementById('umer'),sframe=document.getElementById('sframe'),slines=[...story.querySelectorAll('[data-at]')];
function storyFrame(){const r=story.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const p=cl(-r.top/(r.height-innerHeight));
  // a slow, small push-in, never a crop of him; the last stretch fades the room to black before the next section
  sframe.style.transform=`scale(${lerp(1.04,1,cl(p/.8))})`;
  sframe.parentElement.style.opacity=1-cl((p-.86)/.14);
  slines.forEach(l=>l.classList.toggle('in',p>=+l.dataset.at&&p<.86&&(l.tagName!=='P'||l.classList.contains('sfact')||p<+l.dataset.at+.22)))}
addEventListener('scroll',()=>requestAnimationFrame(storyFrame),{passive:true});addEventListener('resize',storyFrame);storyFrame();

// workshop film plays only while on screen, and not at all for reduced motion
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const vo=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});document.querySelectorAll('#wfilm,.proc video').forEach(v=>vo.observe(v))}
}

// ===== more rooms: the lamp comes on as each room crosses the middle of the screen =====
{const mrs=[...document.querySelectorAll('.mr')];
 const f=()=>mrs.forEach(m=>{const r=m.querySelector('.mrimg').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
   const p=Math.min(1,Math.max(0,(innerHeight*.78-r.top)/(innerHeight*.55)));m.querySelector('.mrn').style.opacity=L.still?1:p;m.classList.toggle('lit',p>.5)});
 addEventListener('scroll',()=>requestAnimationFrame(f),{passive:true});f()}
