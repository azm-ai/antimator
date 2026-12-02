import fs from 'fs'; import path from 'path'; import {spawnSync} from 'child_process';
export const cwd=process.cwd();
export const run=(cmd,args,opt={})=>{const r=spawnSync(cmd,args,{encoding:'utf8',maxBuffer:1<<28,...opt});if(r.error)throw r.error;return r;};
export const ffprobeDur=f=>parseFloat(run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).stdout);
export const readJSON=f=>JSON.parse(fs.readFileSync(path.resolve(cwd,f),'utf8'));
export const env=()=>{const e={};const f=path.join(cwd,'.env');if(fs.existsSync(f))for(const l of fs.readFileSync(f,'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);if(m)e[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}return {...e,...process.env};};
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// minimal WAV io (16-bit PCM)
export function readWav(f){const b=fs.readFileSync(f);let p=12,fmt,data;while(p<b.length-8){const id=b.toString('ascii',p,p+4),sz=b.readUInt32LE(p+4);if(id==='fmt ')fmt={ch:b.readUInt16LE(p+10),sr:b.readUInt32LE(p+12)};if(id==='data'){data=b.subarray(p+8,p+8+Math.min(sz,b.length-p-8));break;}p+=8+sz+(sz&1);}
  const n=data.length/2/fmt.ch|0,out=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let c=0;c<fmt.ch;c++)s+=data.readInt16LE((i*fmt.ch+c)*2);out[i]=s/fmt.ch/32768;}return {sr:fmt.sr,x:out};}
export function writeWav(f,x,sr,ch=1){const n=x.length/ch|0,b=Buffer.alloc(44+n*ch*2);b.write('RIFF',0);b.writeUInt32LE(36+n*ch*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(ch,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*ch*2,28);b.writeUInt16LE(ch*2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*ch*2,40);
  for(let i=0;i<n*ch;i++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(x[i]*32767))),44+i*2);fs.writeFileSync(f,b);}
export function pcmToWav(buf,sr=24000){const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+buf.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(buf.length,40);return Buffer.concat([h,buf]);}
