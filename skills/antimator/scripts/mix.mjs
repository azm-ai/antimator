// node <skill>/scripts/mix.mjs out/video.mp4 out/final.mp4 [music.mp3]
// Builds the SFX track from out/cues.json, mixes VO (+ optional music ducked under the voice) and muxes the final video.
import fs from 'fs'; import path from 'path'; import {cwd,run,readWav,writeWav,ffprobeDur} from './_util.mjs';
const [vin='out/video.mp4',vout='out/final.mp4',music]=process.argv.slice(2);
const D=ffprobeDur(path.resolve(cwd,vin)), SR=44100; const cues=JSON.parse(fs.readFileSync(path.join(cwd,'out','cues.json'),'utf8'));
const kit={}; for(const f of fs.readdirSync(path.join(cwd,'sfx')))if(f.endsWith('.wav'))kit[f.replace('.wav','')]=readWav(path.join(cwd,'sfx',f)).x;
const tr=new Float32Array(Math.ceil(D*SR)); let last={};
for(const c of cues){const s=kit[c.type];if(!s)continue; if(c.type==='key'&&last.key&&c.t-last.key<.06)continue; last[c.type]=c.t;
  const o=Math.round(c.t*SR),g=c.gain??.35; for(let i=0;i<s.length&&o+i<tr.length;i++)if(o+i>=0)tr[o+i]+=s[i]*g;}
writeWav(path.join(cwd,'out','sfx_track.wav'),tr,SR);
const args=['-y','-loglevel','error','-i',vin,'-i','audio/vo.wav','-i','out/sfx_track.wav']; let fc;
if(music){args.push('-stream_loop','-1','-i',music);
  fc=`[1:a]loudnorm=I=-15:TP=-1.5,aresample=44100,asplit=2[vo][sc];[2:a]volume=0.85[fx];[3:a]atrim=0:${D},volume=0.35[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=500[md];[vo][fx][md]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[a]`;}
else fc=`[1:a]loudnorm=I=-15:TP=-1.5,aresample=44100[vo];[2:a]volume=0.85[fx];[vo][fx]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]`;
args.push('-filter_complex',fc,'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(D),vout);
const r=run('ffmpeg',args,{cwd}); if(r.status!==0){console.log(r.stderr);process.exit(1);} console.log('FINAL',vout);
