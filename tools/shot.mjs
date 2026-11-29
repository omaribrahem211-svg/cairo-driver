import puppeteer from 'puppeteer-core';import {spawn} from 'child_process';import fs from 'fs';
const srv=spawn('python3',['-m','http.server','8765'],{cwd:'/downloads/cairo-proto',stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.setViewport({width:960,height:540});
p.on('console',m=>console.log('console',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:8765/index.html?step=1&auto=${process.env.AUTO??1}&demo=1&lm=${encodeURIComponent(process.env.LM||'')}&back=${process.env.BACK||35}&top=${process.env.TOP||0}&hgt=${process.env.HGT||300}`);await p.waitForFunction('window.__ready===true',{timeout:60000});
const N=+process.argv[2]||1;const SK=+process.argv[3]||0;if(SK)await p.evaluate(`window.__step(1/15,${SK})`);fs.mkdirSync('/tmp/fr',{recursive:true});
const t0=Date.now();
for(let i=0;i<N;i++){const r=await p.evaluate('window.__step(1/15,1)');if(i%24===0||i===N-1)console.log(i,JSON.stringify(r),(Date.now()-t0)/1000+'s');
 await p.screenshot({path:`/tmp/fr/f${String(i+SK).padStart(5,"0")}.jpg`,type:'jpeg',quality:82});}
await b.close();srv.kill();
