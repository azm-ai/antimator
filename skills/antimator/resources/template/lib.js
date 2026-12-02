/* Antimator engine. Agents: don't edit this file, write scenes in scenes.js. See resources/API.md. */
(function(){
const P=window.PROJECT||{}, TM=window.TIMINGS||{total:10,scenes:{}};
const R169=P.ratio==='16:9', W=R169?1920:1080, H=R169?1080:1920;
document.body.classList.add(P.style||'navy', R169?'r169':'r916');
const ST=document.getElementById('stage'); ST.style.width=W+'px'; ST.style.height=H+'px';
document.documentElement.style.width=W+'px'; document.documentElement.style.height=H+'px';
const T=gsap.timeline({paused:true}); const CUES=[]; const VIDS=[];
const mk=(html,parent=ST)=>{const d=document.createElement('div');d.innerHTML=html.trim();const n=d.firstChild;parent.appendChild(n);return n;};
const cue=(type,t,gain)=>CUES.push({type,t:+t.toFixed(3),gain});
let seed=7; const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
const css=v=>getComputedStyle(document.body).getPropertyValue(v).trim();

/* worlds + background */
const L=mk('<div class="world light"></div>'), D=mk('<div class="world dark"></div>');
gsap.set(D,{yPercent:100});
const FX=mk('<div class="bgfx"></div>');
const style=P.style||'navy';
const fx=[];
function addFx(){
  const n=style==='mono'?0:(style==='royal'?2:3);
  for(let i=0;i<n;i++) fx.push(mk(`<div class="blob" style="width:${620+i*160}px;height:${620+i*160}px;opacity:.32"></div>`,FX));
  if(style==='navy'||style==='neon') fx.push(mk(`<div class="ring" style="width:560px;height:560px;opacity:.28"></div>`,FX));
  if(style==='navy'){ for(let i=0;i<2;i++){ const leaves=Array.from({length:9},(_,k)=>`<path d="M200 380 Q${150+k*12} ${300-k*30} ${60+k*30} ${40+k*8} Q${170+k*8} ${250-k*20} 200 380Z" fill="${css('--shape')}" opacity=".9"/>`).join('');
    fx.push(mk(`<svg class="frond" width="340" height="340" style="opacity:.35" viewBox="0 0 420 420"><g transform="rotate(${i*140} 210 210)">${leaves}<path d="M200 400 Q210 220 380 60" stroke="${css('--shape')}" stroke-width="8" fill="none"/></g></svg>`,FX)); } }
}
addFx();
const LAYOUTS=[[[-.25,-.12],[.75,.62],[.62,-.2],[-.3,.7],[.85,.15],[.1,.9]],[[.7,-.15],[-.3,.55],[.2,.85],[.8,.4],[-.2,-.1],[.6,.95]],[[-.2,.75],[.6,-.1],[.8,.7],[-.1,.05],[.3,1.0],[.95,.5]],[[.55,.8],[-.25,.0],[.9,.05],[.25,-.18],[-.15,.95],[.7,.4]]];
function placeFx(li,t,d){ fx.forEach((e,i)=>{const p=LAYOUTS[li%4][i%6]; T.to(e,{x:p[0]*W-e.offsetWidth/2,y:p[1]*H-e.offsetHeight/2,duration:d,ease:'power2.inOut'},t);}); }
fx.forEach((e,i)=>{const p=LAYOUTS[0][i%6]; gsap.set(e,{x:p[0]*W-e.offsetWidth/2,y:p[1]*H-e.offsetHeight/2});});

/* chrome */
const CH=mk(`<div class="chrome"><div class="handle">${P.handle||''}</div><div class="side l">${P.sideLeft||''}</div><div class="side r">${P.sideRight||''}</div><div class="brk a"></div><div class="brk b"></div><div class="brk c"></div><div class="brk d"></div></div>`);
mk('<div class="vig"></div>'); const FL=mk('<div class="flash"></div>');
// grain
const gc=document.createElement('canvas');gc.width=gc.height=256;const gx=gc.getContext('2d');const id=gx.createImageData(256,256);
for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}
gx.putImageData(id,0,0);const GR=mk(`<div class="grain" style="background-image:url(${gc.toDataURL()});opacity:.04"></div>`);
// dust
const DUST=[];for(let i=0;i<40;i++){const s=2+rnd()*4;DUST.push([mk(`<div class="dust" style="width:${s}px;height:${s}px;left:${rnd()*W}px;top:${rnd()*H}px;opacity:0"></div>`),rnd(),rnd()]);}

let lastWorld='light', sceneIx=0;
function setWorld(w,t){
  if(w===lastWorld) return;
  if(w==='dark'){T.set(D,{yPercent:100},Math.max(0,t-.36));T.to(D,{yPercent:0,duration:.7,ease:'power3.inOut'},t-.35);}
  else T.to(D,{yPercent:-100,duration:.7,ease:'power3.inOut'},t-.35);
  T.to(CH,{color:w==='dark'?'#ffffff':css('--l-ink'),duration:.4},t-.2);
  T.to(GR,{opacity:w==='dark'?.07:.03,duration:.4},t-.2);
  DUST.forEach(([d])=>T.to(d,{opacity:w==='dark'?.35:0,duration:.6},t-.2));
  cue('whoosh',t-.35,.4); lastWorld=w;
}
gsap.set(CH,{color:css('--l-ink')});

/* ------------- scene API ------------- */
const A=window.A={W,H,T,cue,rnd};
A.scene=function(id,opts,build){
  if(typeof opts==='function'){build=opts;opts={};}
  const tm=TM.scenes[id]; if(!tm){console.warn('no timing for',id);return;}
  const t0=tm.start, t1=tm.start+tm.dur, world=opts.world||'light';
  const root=mk(`<div class="scene ${world}" data-id="${id}"></div>`);
  root.style.zIndex=10;
  if(sceneIx===0){ gsap.set(D,{yPercent:world==='dark'?0:100}); lastWorld=world; T.to(CH,{color:world==='dark'?'#fff':css('--l-ink'),duration:.01},0);} else setWorld(world,t0);
  if(sceneIx>0) placeFx(sceneIx,t0-.35,.8);
  const enter=opts.enter||'blur';
  if(enter==='slide') T.fromTo(root,{opacity:0,y:H*.25},{opacity:1,y:0,duration:.6,ease:'expo.out'},t0);
  else if(enter==='zoom') T.fromTo(root,{opacity:0,scale:1.25,filter:'blur(20px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:.6,ease:'expo.out'},t0);
  else T.fromTo(root,{opacity:0},{opacity:1,duration:.25},t0);
  if(!opts.keep) T.to(root,{opacity:0,filter:'blur(10px)',duration:.3,ease:'power2.in'},Math.max(t0+.3,t1-.3));
  const ph=tm.phrases&&tm.phrases.length?tm.phrases:[[t0,t1]];
  const S={id,t0,t1,dur:tm.dur,root,world,
    p:i=>ph[Math.min(i,ph.length-1)][0], pe:i=>ph[Math.min(i,ph.length-1)][1], n:ph.length,
    el:(html,parent)=>mk(html,parent||root),
    abs:(html,x,y)=>{const n=mk(html,root);n.style.position='absolute';n.style.left=x+'px';n.style.top=y+'px';return n;}};
  Object.keys(H_).forEach(k=>S[k]=(...a)=>H_[k](S,...a));
  build(S); sceneIx++;
};
const words=(t,cls='')=>t.split(' ').map(w=>`<span class="w ${cls}">${w}</span>`).join(' ');
const ws=n=>n.classList&&n.classList.contains('w')?[n]:[...n.querySelectorAll('.w')];
const flat=n=>Array.isArray(n)?n.flatMap(ws):ws(n);

/* ------------- helpers (all times are GLOBAL seconds) ------------- */
const H_={
  head:(S,text,o={})=>{const g=o.g&&css('--grad')!=='none'?' g':'';
    if(o.small||o.box){const n=S.el(`<div class="trick">${o.box!==false?'<div class="dash"><i></i><i></i><i></i><i></i></div>':''}${o.small&&o.small[0]?`<div class="mini tl">${words(o.small[0])}</div>`:''}<div class="head${g}" style="${o.size?`font-size:${o.size}px`:''}">${words(text)}</div>${o.small&&o.small[1]?`<div class="mini br">${words(o.small[1])}</div>`:''}</div>`);return n;}
    return S.el(`<div class="head${g}" style="${o.size?`font-size:${o.size}px`:''}">${words(text)}</div>`);},
  sub:(S,text,o={})=>S.el(`<div class="sub${o.caps?' caps':''}" style="${o.size?`font-size:${o.size}px`:''}">${words(text)}</div>`),
  punch:(S,text,o={})=>S.el(`<div class="punch${o.g&&css('--grad')!=='none'?' g':''}" style="${o.size?`font-size:${o.size}px`:''}">${words(text)}</div>`),
  body:(S,text)=>S.el(`<div class="body">${words(text)}</div>`),
  tiny:(S,text)=>S.el(`<div class="tiny">${text}</div>`),
  pill:(S,text)=>S.el(`<div class="pill"><span class="pt">${text}</span></div>`),
  dlabel:(S,text)=>S.el(`<div class="dlabel">${words(text)}</div>`),
  row:(S,...nodes)=>{const r=S.el('<div style="display:flex;gap:24px;align-items:center;justify-content:center"></div>');nodes.forEach(n=>r.appendChild(n));return r;},
  card:(S,o={})=>S.el(`<div class="cardwrap"><div class="card"><div class="top"><div class="av" style="${o.avatar?`background-image:url(${o.avatar})`:''}"></div>${o.user||P.handle||''}</div><div class="ph" style="${o.img?`background-image:url(${o.img})`:''}"></div><div class="bot"><div class="icons">♥ ◯ ➤</div><b>${o.likes||'2,018'} likes</b><div>${o.caption||''}</div></div></div></div>`),
  glass:(S,list=[])=>{const g=S.el('<div class="glass"></div>');list.forEach(c=>mk(`<div class="cmt"><div class="av"></div><div><b>${c.name}</b>${c.text}</div></div>`,g));return g;},
  cut:(S,src,o={})=>S.el(`<div class="cut">${o.grid?'<div class="grid"></div>':''}${o.halo!==false?'<div class="halo"></div>':''}<img class="${o.white?'white':''}" src="${src}" style="${o.h?`max-height:${o.h}px`:''}"></div>`),
  photo:(S,src,o={})=>{const isV=/\.(mp4|webm|mov)$/i.test(src);const n=S.el(`<div class="photo" style="width:${o.w||620}px;height:${o.h||420}px;transform:rotate(${o.rot||0}deg)">${isV?`<video src="${src}" muted playsinline preload="auto"></video>`:`<img src="${src}">`}</div>`);if(isV)VIDS.push({v:n.querySelector('video'),t0:S.t0,t1:S.t1,off:o.offset||0,rate:o.rate||1});return n;},
  full:(S,src,o={})=>{const isV=/\.(mp4|webm|mov)$/i.test(src);const n=S.el(`<div class="full">${isV?`<video src="${src}" muted playsinline preload="auto"></video>`:`<img src="${src}">`}${o.scrim!==false?'<div class="scrim"></div>':''}</div>`);n.style.zIndex=-1;
    if(isV)VIDS.push({v:n.querySelector('video'),t0:S.t0,t1:S.t1,off:o.offset||0,rate:o.rate||1});
    T.fromTo(n.firstChild,{scale:1.0},{scale:o.zoom||1.08,duration:S.dur,ease:'none'},S.t0);return n;},
  /* animations */
  rise:(S,n,t,o={})=>{T.fromTo(flat(n),{y:50,opacity:0,filter:'blur(14px)'},{y:0,opacity:1,filter:'blur(0px)',duration:o.dur||.6,stagger:o.stagger??.09,ease:'power3.out'},t);},
  type:(S,n,t,dur)=>{const tgt=n.querySelector('.head')||n;const txt=[...tgt.querySelectorAll('.w')];txt.forEach(w=>{const s=w.textContent;w.innerHTML=[...s].map(c=>`<span class="ch">${c}</span>`).join('');});
    const ch=[...tgt.querySelectorAll('.ch')];const d=dur||Math.min(1.2,ch.length*.07);T.set(flat(n),{opacity:1},t);T.fromTo(ch,{opacity:0},{opacity:1,duration:.01,stagger:d/ch.length},t);
    ch.forEach((c,i)=>{if(i%2===0)cue('key',t+i*d/ch.length,.25);});
    const dash=n.querySelector&&n.querySelector('.dash'); if(dash) T.fromTo(dash,{scaleX:0,opacity:0},{scaleX:1,opacity:.55,duration:.35,ease:'power3.out'},t-.25);
    n.querySelectorAll&&n.querySelectorAll('.mini .w').forEach((m,i)=>T.fromTo(m,{opacity:0,y:20},{opacity:1,y:0,duration:.3},t+d+.05*i));},
  pop:(S,n,t,o={})=>{T.fromTo(n,{scale:0,opacity:0},{scale:1,opacity:1,duration:.5,ease:'back.out(2.2)'},t);T.set(flat(n),{opacity:1},t);cue('pop',t,.4);},
  slam:(S,n,t)=>{T.fromTo(n,{scale:2.2,opacity:0,filter:'blur(30px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:.35,ease:'power4.in'},t-.3);T.set(flat(n),{opacity:1},t-.3);T.fromTo(FL,{opacity:.35},{opacity:0,duration:.6,immediateRender:false},t+.05);T.to(ST,{x:'+=10',yoyo:true,repeat:5,duration:.035},t+.05);cue('impact',t,.5);},
  fly3d:(S,n,t)=>{const c=n.querySelector('.card')||n;T.fromTo(c,{rotationX:35,rotationY:-40,z:-600,y:300,opacity:0},{rotationX:6,rotationY:-10,z:0,y:0,opacity:1,duration:.9,ease:'back.out(1.4)'},t);T.to(c,{rotationY:6,rotationX:-3,y:-14,duration:2.6,ease:'sine.inOut',yoyo:true,repeat:3},t+.9);cue('whoosh',t,.45);},
  stack:(S,g,t)=>{T.fromTo(g,{scale:.85,opacity:0,filter:'blur(20px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:.6,ease:'expo.out'},t);T.fromTo(g.children,{y:120,opacity:0},{y:0,opacity:1,duration:.5,stagger:.22,ease:'back.out(1.6)'},t+.25);[...g.children].forEach((c,i)=>cue('swipe',t+.25+i*.22,.3));},
  click:(S,target,t)=>{const cur=S.el(`<svg class="cursor" viewBox="0 0 24 24"><path d="M3 2 L20 12 L12 13.5 L8.5 21 Z" fill="${css('--accent')}" stroke="#fff" stroke-width="1.2"/></svg>`);const rip=S.el('<div class="ripple"></div>');
    T.call(()=>{},null,t);T.fromTo(cur,{x:W*.8,y:H*.85,opacity:0},{opacity:1,duration:.2},t-.7);
    T.to(cur,{x:()=>{const r=target.getBoundingClientRect(),s=ST.getBoundingClientRect();return r.right-s.left-40;},y:()=>{const r=target.getBoundingClientRect(),s=ST.getBoundingClientRect();return r.bottom-s.top-30;},duration:.6,ease:'power3.inOut'},t-.65);
    T.to(cur,{scale:.8,duration:.08,yoyo:true,repeat:1},t);
    T.fromTo(rip,{x:()=>gsap.getProperty(cur,'x')+8,y:()=>gsap.getProperty(cur,'y')+4,scale:.3,opacity:.9},{scale:3,opacity:0,duration:.5},t);
    T.to(cur,{opacity:0,duration:.3},t+.7);cue('click',t,.45);},
  whip:(S,nOut,nIn,t)=>{if(nOut)T.to(nOut,{x:-W*.9,filter:'blur(24px)',opacity:0,duration:.28,ease:'power3.in'},t-.14);T.fromTo(nIn,{x:W*.9,filter:'blur(24px)',opacity:0},{x:0,filter:'blur(0px)',opacity:1,duration:.32,ease:'power3.out'},t);T.set(flat(nIn),{opacity:1},t);cue('swipe',t,.4);},
  swap:(S,pill,text,t)=>{const s=pill.querySelector('.pt')||pill;T.to(s,{opacity:0,y:-20,duration:.15},t-.15);T.call(()=>{s.textContent=text;},null,t);T.fromTo(s,{opacity:0,y:20},{opacity:1,y:0,duration:.2,immediateRender:false},t);cue('pop',t,.3);},
  counter:(S,n,from,to,t,dur=1.2)=>{const o={v:from};const tg=n.querySelector('.w')||n;T.to(o,{v:to,duration:dur,ease:'expo.out',onUpdate:()=>{tg.textContent=Math.round(o.v).toLocaleString();}},t);},
  out:(S,n,t,o={})=>{T.to(n,{opacity:0,y:-30,filter:'blur(12px)',duration:o.dur||.35,ease:'power2.in'},t);},
  show:(S,n,t,o={})=>{T.fromTo(n,{opacity:0,y:o.y??40,scale:o.scale??1},{opacity:1,y:0,scale:1,duration:o.dur||.6,ease:'expo.out'},t);T.set(flat(n),{opacity:1},t);},
  drift:(S,n,o={})=>{T.fromTo(n,{y:o.from??10},{y:o.to??-25,duration:S.dur,ease:'none'},S.t0);},
};
/* end card: big word, title, 4 corner credits */
A.endCard=function(id,big,title,credits=[]){A.scene(id,{world:style==='mono'?'light':'dark',enter:'blur',keep:true},S=>{
  const b=S.punch(big,{size:R169?220:260});const ti=S.head(title,{g:true,size:R169?120:140});
  T.fromTo(b,{scale:2.4,opacity:0,filter:'blur(30px)'},{scale:1,opacity:1,filter:'blur(0px)',duration:.6,ease:'expo.out'},S.t0+.05);T.set(flat(b),{opacity:1},S.t0);
  T.to(b,{opacity:0,scale:.9,filter:'blur(14px)',duration:.3},S.t0+Math.min(1.2,S.dur*.4));
  H_.whip(S,null,ti,S.t0+Math.min(1.45,S.dur*.45));
  const pos=[[110,R169?120:300],[W-110,R169?120:300],[110,H-(R169?120:430)],[W-110,H-(R169?120:430)]];
  credits.slice(0,4).forEach((c,i)=>{const n=S.abs(`<div class="sub" style="font-size:28px;white-space:nowrap;transform:translateX(${i%2?'-100%':'0'})">${c}</div>`,pos[i][0],pos[i][1]);T.fromTo(n,{opacity:0},{opacity:.8,duration:.6},S.t0+1.6+i*.1);});
  T.to(GR,{opacity:.11,duration:.4},S.t0);cue('riser',S.t0-1.2,.35);cue('impact',S.t0+.1,.5);
});};

/* constant drift */
fx.forEach((e,i)=>T.to(e,{rotation:(i%2?1:-1)*25,scale:1.1,duration:TM.total+2,ease:'none'},0));
DUST.forEach(([d,a,b])=>T.to(d,{x:(a-.5)*160,y:-120-b*260,duration:TM.total+2,ease:'none'},0));

A.finish=function(){
  const DUR=TM.total;window.DUR=DUR;window.CUES=CUES.filter(c=>c.t>=0&&c.t<DUR).sort((a,b)=>a.t-b.t);
  window.seek=async t=>{T.seek(t,false);GR.style.backgroundPosition=`${Math.floor(t*30*37)%256}px ${Math.floor(t*30*91)%256}px`;
    const ps=[];for(const o of VIDS){if(t>=o.t0-.05&&t<=o.t1){const want=Math.max(0,(t-o.t0)*o.rate+o.off);if(Math.abs(o.v.currentTime-want)>.001){ps.push(new Promise(r=>{o.v.addEventListener('seeked',r,{once:true});setTimeout(r,3000);}));o.v.currentTime=want;}}}
    await Promise.all(ps);};
  window.ready=(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r;})));
    await Promise.all(VIDS.map(o=>o.v.readyState>=1?1:new Promise(r=>{o.v.onloadedmetadata=o.v.onerror=r;setTimeout(r,5000);})));return true;})();
};
})();
