// node <skill>/scripts/setup.mjs <projectFolder>
// Copies the template, installs packages and the Chromium renderer, checks ffmpeg.
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; import {spawnSync} from 'child_process';
const here=path.dirname(fileURLToPath(import.meta.url));
const dest=path.resolve(process.argv[2]||'antimator-video');
const ok=(c,a)=>{const r=spawnSync(c,a,{encoding:'utf8',shell:process.platform==='win32'});return r.status===0;};
const major=+process.versions.node.split('.')[0];
if(major<18){console.log('NEED: Node.js 18+ (found '+process.version+'). Install from https://nodejs.org');process.exit(1);}
if(!ok('ffmpeg',['-version'])||!ok('ffprobe',['-version'])){console.log('NEED: ffmpeg. Windows: run  winget install Gyan.FFmpeg  then restart the terminal/IDE.');process.exit(1);}
fs.mkdirSync(dest,{recursive:true});
fs.cpSync(path.join(here,'..','resources','template'),dest,{recursive:true,force:false,errorOnExist:false});
for(const d of ['assets','audio','out','sfx'])fs.mkdirSync(path.join(dest,d),{recursive:true});
const gi=path.join(dest,'.gitignore');if(!fs.existsSync(gi))fs.writeFileSync(gi,'.env\nnode_modules\nout\naudio\n');
console.log('Installing packages...');
if(!ok('npm',['install','--prefix',dest,'--no-audit','--no-fund'])){console.log('npm install failed');process.exit(1);}
if(!process.env.CHROME_PATH){console.log('Installing Chromium for rendering...');ok('npx',['--prefix',dest,'playwright','install','chromium']);}
spawnSync(process.execPath,[path.join(here,'sfx.mjs')],{cwd:dest,stdio:'inherit'});
console.log('READY '+dest);
