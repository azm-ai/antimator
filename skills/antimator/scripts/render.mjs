// node <skill>/scripts/render.mjs out/video.mp4            full render (silent video) + out/cues.json
// node <skill>/scripts/render.mjs --stills 1.2,3.4,5.6      contact sheet out/stills.png
import fs from 'fs'; import path from 'path'; import {spawn} from 'child_process'; import {createRequire} from 'module'; import {cwd,run} from './_util.mjs'; import {pathToFileURL} from 'url';
const req=createRequire(path.join(cwd,'package.json')); const {chromium}=req('playwright');
const a=process.argv.slice(2); const si=a.indexOf('--stills'); const stills=si>=0?a[si+1].split(',').map(Number):null; const out=path.resolve(cwd,a.find((x,i)=>!x.startsWith('--')&&i!==si+1)||'out/video.mp4');
const P=fs.readFileSync(path.join(cwd,'project.js'),'utf8'); const r169=/ratio:\s*["']16:9/.test(P); const W=r169?1920:1080,H=r169?1080:1920, FPS=30;
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--allow-file-access-from-files','--disable-web-security','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text());});
await p.goto(pathToFileURL(path.join(cwd,'index.html')).href);
if(!await p.evaluate(()=>typeof window.seek==='function')){console.log('PAGE ERROR (fix scenes.js):\n'+errs.join('\n'));await b.close();process.exit(1);}
await p.evaluate(()=>window.ready); if(errs.length)console.log('PAGE ISSUES:\n'+errs.join('\n'));
const dur=await p.evaluate(()=>window.DUR);
fs.mkdirSync(path.join(cwd,'out'),{recursive:true});
if(stills){const dir=path.join(cwd,'out','stills');fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<stills.length;i++){await p.evaluate(t=>window.seek(t),stills[i]);await p.screenshot({path:path.join(dir,`s${String(i).padStart(2,'0')}.png`)});}
  await b.close(); const cols=Math.min(stills.length,r169?3:6),rows=Math.ceil(stills.length/cols); const tw=r169?640:270,th=r169?360:480;
  run('ffmpeg',['-y','-loglevel','error','-i',path.join(dir,'s%02d.png'),'-vf',`scale=${tw}:${th},drawtext=text='%{n}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.5,tile=${cols}x${rows}`,'-frames:v','1',path.join(cwd,'out','stills.png')]);
  console.log('STILLS out/stills.png  times:',stills.join(', ')); process.exit(0);}
const n=Math.round(dur*FPS), tmp=out.replace(/\.mp4$/,'.part.mp4');
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',tmp]);
const t0=Date.now();
for(let i=0;i<n;i++){await p.evaluate(t=>window.seek(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
  if(i%150===0)console.log(`frame ${i}/${n}  ${((Date.now()-t0)/1000).toFixed(0)}s`);}
ff.stdin.end(); await new Promise((res,rej)=>ff.on('close',c=>c===0?res():rej(new Error('ffmpeg '+c))));
fs.renameSync(tmp,out); fs.writeFileSync(path.join(cwd,'out','cues.json'),JSON.stringify(await p.evaluate(()=>window.CUES)));
await b.close(); console.log('RENDERED',out,dur.toFixed(2)+'s');
