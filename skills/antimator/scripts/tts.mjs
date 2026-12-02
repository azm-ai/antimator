// node <skill>/scripts/tts.mjs [sceneId ...]   (cwd = project folder)
// Reads script.json + GEMINI_API_KEY from .env, writes audio/<id>.wav per scene. Skips scenes that already have audio.
import fs from 'fs'; import path from 'path'; import {cwd,readJSON,env,sleep,pcmToWav} from './_util.mjs';
const E=env(), KEY=E.GEMINI_API_KEY; if(!KEY){console.log('NEED: GEMINI_API_KEY in .env');process.exit(1);}
const S=readJSON('script.json'); const only=process.argv.slice(2);
const base='https://generativelanguage.googleapis.com/v1beta';
async function models(){
  if(E.TTS_MODEL) return [E.TTS_MODEL];
  const r=await fetch(`${base}/models?pageSize=200&key=${KEY}`); const j=await r.json();
  if(j.error){console.log('KEY ERROR:',j.error.message);process.exit(1);}
  const m=j.models.filter(x=>/tts/i.test(x.name)&&(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace('models/',''));
  const score=n=>(/flash/.test(n)?0:10)+(/lite/.test(n)?1:0)+(/preview/.test(n)?0.5:0)-parseFloat((n.match(/(\d+\.\d+)/)||[0,0])[1]);
  return m.sort((a,b)=>score(a)-score(b));
}
const LANG={ur:'Urdu',en:'English','roman-ur':'Urdu',ar:'Arabic',pa:'Punjabi'};
const direction=`Read the following ${LANG[S.language]||S.language||'Urdu'} narration as a ${S.persona||'warm, confident documentary narrator'}. Tone: ${S.tone||'inspirational'}. Pace: ${S.pace||'calm and clear, medium-slow'}, natural pauses at full stops, slight emphasis on key words, correct native pronunciation${S.language==='ur'?' (English words in a natural Pakistani accent)':''}. Do not read these instructions aloud.\n\n`;
const list=await models(); if(!list.length){console.log('No TTS model available for this key.');process.exit(1);}
let mi=0; console.log('TTS models:',list.join(', '));
fs.mkdirSync(path.join(cwd,'audio'),{recursive:true});
for(const sc of S.scenes){
  if(!sc.say||(only.length&&!only.includes(sc.id)))continue;
  const out=path.join(cwd,'audio',sc.id+'.wav'); if(fs.existsSync(out)&&!only.includes(sc.id))continue;
  for(let tries=0;;tries++){
    const model=list[mi]; if(!model){console.log('All TTS models are out of quota. Try again later or use another key.');process.exit(2);}
    const body={contents:[{parts:[{text:direction+sc.say}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:S.voice||'Charon'}}}}};
    const r=await fetch(`${base}/models/${model}:generateContent?key=${KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json();
    if(r.ok){const part=j.candidates?.[0]?.content?.parts?.find(p=>p.inlineData);if(!part){console.log('No audio returned for',sc.id,'retrying');await sleep(4000);if(tries>3){mi++;}continue;}
      const buf=Buffer.from(part.inlineData.data,'base64');const rate=+((part.inlineData.mimeType||'').match(/rate=(\d+)/)||[0,24000])[1];
      fs.writeFileSync(out,buf.subarray(0,4).toString()==='RIFF'?buf:pcmToWav(buf,rate));console.log('ok',sc.id,model);await sleep(+(E.TTS_GAP_MS||6500));break;}
    const msg=j.error?.message||r.status; const retry=(JSON.stringify(j).match(/"retryDelay":"(\d+)/)||[])[1];
    if(r.status===429&&/PerDay|per day|limit: 0/i.test(JSON.stringify(j))){console.log('daily quota hit on',model,'switching');mi++;continue;}
    if(r.status===429||r.status>=500){const w=(retry?+retry+2:20)*1000;console.log(`wait ${w/1000}s (${r.status})`);await sleep(w);if(tries>5)mi++;continue;}
    console.log('TTS ERROR',sc.id,msg);process.exit(1);
  }
}
console.log('TTS DONE');
