import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
import { spawn } from 'child_process';
import path from 'path';
const args=Object.fromEntries(process.argv.slice(2).map(a=>a.replace(/^--/,'').split('=')));
const FPS=30, DUR=+(args.dur||25);
const b=await chromium.launch();
const p=await b.newPage({viewport:{width:+(args.w||1920),height:+(args.h||1080)},deviceScaleFactor:+(args.scale||1)});
await p.goto('file://'+path.resolve('ad.html')+'?w='+(args.w||1920)+'&h='+(args.h||1080));
await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(300);
if(args.stills){
  for(const t of args.stills.split(',')){
    await p.evaluate(t=>render(t),+t);
    await p.screenshot({path:`stills/s_${t}.jpg`,type:'jpeg',quality:85});
  }
}else{
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-i',(args.audio||'audio_final.wav'),
    '-filter_complex','[1:a]adelay=0|0,apad[a]','-map','0:v','-map','[a]','-t',String(DUR),
    '-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r',String(FPS),'-c:a','aac','-b:a','192k','-movflags','+faststart',args.out||'out.mp4'],{stdio:['pipe','inherit','inherit']});
  const N=Math.round(FPS*DUR);
  for(let i=0;i<N;i++){
    await p.evaluate(t=>render(t),i/FPS);
    const buf=await p.screenshot({type:'jpeg',quality:95});
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
    if(i%75===0) console.log('frame',i);
  }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r));
}
await b.close();
