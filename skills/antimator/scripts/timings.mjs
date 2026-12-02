// node <skill>/scripts/timings.mjs   (cwd = project folder)
// Joins audio/<id>.wav in script order into audio/vo.wav and writes timings.js (+ timings.json) with exact scene and phrase times.
import fs from 'fs'; import path from 'path'; import {cwd,readJSON,run,readWav,writeWav} from './_util.mjs';
const S=readJSON('script.json'); const GAP=S.gap??0.35, SR=24000;
let t=0.4; const scenes={}; const chunks=[new Float32Array(Math.round(t*SR))];
for(const sc of S.scenes){
  const f=path.join(cwd,'audio',sc.id+'.wav'); let dur, phrases=[];
  if(sc.say&&fs.existsSync(f)){
    const tmp=path.join(cwd,'audio','_'+sc.id+'.wav'); run('ffmpeg',['-y','-loglevel','error','-i',f,'-ac','1','-ar',String(SR),'-c:a','pcm_s16le',tmp]);
    // trim leading/trailing silence
    const w=readWav(tmp); const x=w.x; let a=0,b=x.length-1; const th=0.01; while(a<b&&Math.abs(x[a])<th)a++; while(b>a&&Math.abs(x[b])<th)b--;
    a=Math.max(0,a-Math.round(.05*SR)); b=Math.min(x.length-1,b+Math.round(.12*SR)); const y=x.slice(a,b); dur=y.length/SR;
    writeWav(tmp,y,SR);
    const sd=run('ffmpeg',['-i',tmp,'-af',`silencedetect=n=-38dB:d=${S.pauseSec??0.18}`,'-f','null','-']).stderr;
    const st=[...sd.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]), en=[...sd.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]);
    let s0=0; st.forEach((s,i)=>{if(s-s0>0.12)phrases.push([+(t+s0).toFixed(3),+(t+s).toFixed(3)]);s0=en[i]??dur;}); if(dur-s0>0.12)phrases.push([+(t+s0).toFixed(3),+(t+dur).toFixed(3)]);
    chunks.push(y); fs.unlinkSync(tmp);
    if(sc.hold){chunks.push(new Float32Array(Math.round(sc.hold*SR)));dur+=sc.hold;}
  } else { dur=sc.dur||3; chunks.push(new Float32Array(Math.round(dur*SR))); }
  scenes[sc.id]={start:+t.toFixed(3),dur:+dur.toFixed(3),phrases};
  t+=dur; const g=sc.gap??GAP; chunks.push(new Float32Array(Math.round(g*SR))); t+=g;
}
const tail=S.tail??0.6; chunks.push(new Float32Array(Math.round(tail*SR))); t+=tail;
const all=new Float32Array(chunks.reduce((n,c)=>n+c.length,0)); let o=0; for(const c of chunks){all.set(c,o);o+=c.length;}
writeWav(path.join(cwd,'audio','vo.wav'),all,SR);
const TM={total:+t.toFixed(3),scenes}; fs.writeFileSync(path.join(cwd,'timings.json'),JSON.stringify(TM,null,1)); fs.writeFileSync(path.join(cwd,'timings.js'),'window.TIMINGS='+JSON.stringify(TM)+';');
for(const [id,v] of Object.entries(scenes))console.log(id.padEnd(8),v.start.toFixed(2).padStart(7),v.dur.toFixed(2).padStart(6),'phrases:',v.phrases.map(p=>p[0].toFixed(2)).join(' '));
console.log('TOTAL',TM.total);
