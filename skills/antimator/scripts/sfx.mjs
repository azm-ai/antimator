// node <skill>/scripts/sfx.mjs  (cwd = project folder). Synthesizes a small original SFX kit into sfx/ (no downloads, no license issues).
import fs from 'fs'; import path from 'path'; import {cwd,writeWav} from './_util.mjs';
const SR=44100, dir=path.join(cwd,'sfx'); fs.mkdirSync(dir,{recursive:true});
let s=1; const rn=()=>{s=(s*16807)%2147483647;return s/2147483647*2-1;};
const buf=sec=>new Float32Array(Math.round(sec*SR));
const lp=(x,a)=>{let y=0;for(let i=0;i<x.length;i++){y+=a*(x[i]-y);x[i]=y;}return x;};
const norm=(x,p=.9)=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]*=p/(m||1);return x;};
const K={};
K.whoosh=(()=>{const x=buf(.7);let y=0;for(let i=0;i<x.length;i++){const t=i/x.length;const a=Math.sin(Math.PI*t)**2;const c=.02+.25*Math.sin(Math.PI*t);y+=c*(rn()-y);x[i]=y*a;}return norm(x,.8);})();
K.swipe=(()=>{const x=buf(.32);let y=0;for(let i=0;i<x.length;i++){const t=i/x.length;const c=.05+.5*t;y+=c*(rn()-y);x[i]=y*Math.sin(Math.PI*t)**1.5;}return norm(x,.7);})();
K.click=(()=>{const x=buf(.08);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(Math.sin(2*Math.PI*2200*t)*.6+rn()*.4)*Math.exp(-t*90);}return norm(x,.8);})();
K.key=(()=>{const x=buf(.05);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(rn()*.7+Math.sin(2*Math.PI*3400*t)*.3)*Math.exp(-t*140);}return norm(x,.6);})();
K.pop=(()=>{const x=buf(.18);let ph=0;for(let i=0;i<x.length;i++){const t=i/SR;ph+=2*Math.PI*(900-2600*t)/SR;x[i]=Math.sin(ph)*Math.exp(-t*28);}return norm(x,.8);})();
K.impact=(()=>{const x=buf(1.6);let ph=0,y=0;for(let i=0;i<x.length;i++){const t=i/SR;ph+=2*Math.PI*(42+110*Math.exp(-t*22))/SR;y+=.08*(rn()-y);x[i]=Math.sin(ph)*Math.exp(-t*3.2)+y*Math.exp(-t*9)*1.5;}return norm(x,.95);})();
K.riser=(()=>{const x=buf(1.6);let ph=0,y=0;for(let i=0;i<x.length;i++){const t=i/x.length;ph+=2*Math.PI*(220*2**(2.5*t))/SR;y+=(.02+.4*t)*(rn()-y);x[i]=(Math.sin(ph)*.35+y)*t**2;}return norm(x,.75);})();
K.ding=(()=>{const x=buf(1.2);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=(Math.sin(2*Math.PI*1318*t)+.5*Math.sin(2*Math.PI*1976*t))*Math.exp(-t*3.5);}return norm(x,.6);})();
for(const [k,x] of Object.entries(K))writeWav(path.join(dir,k+'.wav'),x,SR);
console.log('SFX kit:',Object.keys(K).join(', '));
