// Local, isolated Chrome QA. No active profile, network dependencies, or user clipboard.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=await mkdtemp(join(tmpdir(),'motion-lab-browser-'));
const chrome=process.env.CHROME_BIN|| (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'/usr/bin/chromium');
const processArgs=['--headless=new','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+join(dir,'chrome'),'--window-size=1400,1000','--enable-webgl','--disable-background-networking','about:blank'];
if(process.platform==='linux')processArgs.push('--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader');
const child=spawn(chrome,processArgs,{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errors=[],failures=[],passes=[],screens=[];
let socket,server;
function check(ok,name){if(ok)passes.push(name);else failures.push(name);}
try{
 let port;
 for(let i=0;i<100;i++){try{port=+(await readFile(join(dir,'chrome','DevToolsActivePort'),'utf8')).split('\n')[0];if(port)break;}catch{}await sleep(120);}
 assert.ok(port,'No isolated Chrome debug port');
 const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.addEventListener('open',r,{once:true});socket.addEventListener('error',j,{once:true});});
 const pending=new Map();let seq=0,external=0;
 socket.addEventListener('message',evt=>{const m=JSON.parse(evt.data);if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));else if(m.method==='Network.requestWillBeSent'&&/^https?:/.test(m.params.request.url)&&!m.params.request.url.startsWith('http://127.0.0.1:'))external++;});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},20000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
 const {effects: inter}=await import('../components/interactions.mjs'),{effects: nav}=await import('../components/navigation.mjs'),{effects: cinematic}=await import('../components/cinematic.mjs'),{effects: experiences}=await import('../components/experiences.mjs'),{effects: dash}=await import('../components/dashboard.mjs'),{effects: blenderTypography}=await import('../components/blender-typography.mjs'),{effects: calendars}=await import('../components/calendars.mjs');
 const effects=[...inter,...nav,...cinematic,...experiences,...blenderTypography,...dash,...calendars];
 // Serve local files with a temporary process. The gallery's actual standalone file is tested.
 const {createSource}=await import('./qa-source-helper.mjs');
 const exactExports=new Map();
 server=createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://127.0.0.1');
  if(u.pathname==='/'){res.setHeader('content-type','text/html');res.end(await readFile(join(root,'preview.html')));}
  else if(u.pathname==='/effect'){const e=effects.find(e=>e.id===u.searchParams.get('id'));if(!e){res.statusCode=404;return res.end();}res.setHeader('content-type','text/html');const extreme=u.searchParams.get('extreme');const same=extreme==='white'?'#FFFFFF':extreme==='black'?'#000000':null;const colors=same?Object.fromEntries(Object.entries(e.colorSchema||{}).filter(([key,rule])=>['--base','--surface','--ink','--muted','--studio-surface','--ribbon-scene'].includes(rule.token||key)).map(([key])=>[key,same])):{};const text=u.searchParams.has('longConstellation')?Object.fromEntries(['edgeLabel','apiLabel','workerLabel','databaseLabel','eventsLabel'].map(k=>[k,'ABCDEFGHIJKLMN'])):{};res.end(createSource(e,{preset:u.searchParams.get('preset')||'mint-light',accent:same||'#23CB91',duration:500,colors,text}));}
  else if(u.pathname==='/qa-export'&&exactExports.has(u.searchParams.get('id'))){res.setHeader('content-type','text/html');res.end(exactExports.get(u.searchParams.get('id')));}
  else{res.statusCode=404;res.end();}
 }catch(e){res.statusCode=500;res.end(String(e))}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const navTo=async url=>{await call('Page.navigate',{url});for(let i=0;i<80;i++){await sleep(50);if(await ev('document.readyState==="complete"'))break;}await sleep(150);};
 const click=async selector=>{await sleep(420);const rect=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;let r=e.getBoundingClientRect();if(r.y<0||r.bottom>innerHeight||r.x<0||r.right>innerWidth||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);if(!rect)throw Error('Missing '+selector);await call('Input.dispatchMouseEvent',{type:'mouseMoved',...rect});await call('Input.dispatchMouseEvent',{type:'mousePressed',...rect,button:'left',clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',...rect,button:'left',clickCount:1});await sleep(90);};
 const shot=async name=>{const result=await call('Page.captureScreenshot',{format:'png',fromSurface:true});const path=join(root,name+'.png');await writeFile(path,Buffer.from(result.data,'base64'));screens.push(path);};
 await call('Emulation.setDeviceMetricsOverride',{width:1400,height:900,deviceScaleFactor:1,mobile:false});
 await navTo(base+'/');
 check(await ev(`document.querySelectorAll('.effect-button').length===41&&document.querySelector('.effect-button').dataset.effect==='toggle-squash'&&document.querySelector('#total-count').textContent==='${effects.length}'&&document.querySelectorAll('iframe').length===1&&document.querySelector('#effect-title').textContent==='Tactile toggle'&&document.querySelector('[data-category="All"]').getAttribute('aria-pressed')==='true'`),'Default All/Tactile, 41 total and one isolated frame');
 check(await ev("document.body.classList.contains('light')"),'Light gallery default');
 await sleep(3300);
 check(await ev("document.querySelector('#hero-title-film').ended && document.querySelector('#hero-mark-loop').loop && document.querySelector('#hero-mark-loop').classList.contains('active-film')"),'2.5 second Blender arrival transitions to continuous rotation');
 check(await ev("document.querySelector('#hero-mark-loop').videoWidth===600 && document.querySelector('#hero-mark-loop').muted"),'Real muted Blender mark film decoded');
 await shot('qa-gallery-light');
 await click('#mark-motion');check(await ev("document.querySelector('#hero-mark-film').paused && document.querySelector('#hero-mark-loop').paused && document.querySelector('#mark-motion').getAttribute('aria-pressed')==='true'"),'Pause hero motion');
 await click('#mark-motion');await sleep(300);check(await ev("!document.querySelector('#hero-mark-loop').paused"),'Resume hero loop');
 await click('#theme-toggle');check(await ev("!document.body.classList.contains('light')"),'Dark gallery theme');await shot('qa-gallery-dark');
 await click('#theme-toggle');
 const initialEffectSource=await ev("document.querySelector('iframe').srcdoc");
 const approvedSchemes=[['mint',true,'#FFFFFF','#F1F9F6','#D9F8E8','#23CB91','#182D29'],['mint',false,'#101C1A','#172925','#28443B','#5CECB2','#F3FBF8'],['glacier',true,'#FFFFFF','#F3F7FC','#DDEEFF','#3E7AF7','#182A43'],['glacier',false,'#101723','#182536','#213B58','#73A8FF','#F2F6FF']];
 for(const [brand,light,...values] of approvedSchemes){
  await ev(`(()=>{const e=document.querySelector('#brand-select');e.value=${JSON.stringify(brand)};e.dispatchEvent(new Event('change',{bubbles:true}));if(document.body.classList.contains('light')!==${light})document.querySelector('#theme-toggle').click();})()`);
  const actual=await ev("['--paper','--surface','--soft','--accent','--ink'].map(n=>getComputedStyle(document.body).getPropertyValue(n).trim().toUpperCase())");
  check(actual.join(',')===values.join(','),'Exact approved gallery scheme '+brand+' '+(light?'light':'dark'));
  check(await ev("document.querySelector('iframe').srcdoc")==initialEffectSource,'Theme independent of effect '+brand+' '+light);
  await shot('qa-theme-'+brand+'-'+(light?'light':'dark'));
 }
 await ev("(()=>{const e=document.querySelector('#brand-select');e.value='mint';e.dispatchEvent(new Event('change',{bubbles:true}));if(!document.body.classList.contains('light'))document.querySelector('#theme-toggle').click()})()");
 check(await ev("!document.querySelector('#guide-dialog').open"),'Walkthrough does not auto-open');
 check(await ev("getComputedStyle(document.querySelector('#guide-open .guide-orbit i')).animationName==='guide-dimension'&&document.querySelector('#guide-open').getBoundingClientRect().height>=40"),'Dimensional Start Here cue is animated and substantial');
 check(await ev("document.querySelector('#guide-open').classList.contains('primary')&&document.querySelector('#guide-open').textContent.includes('START HERE')&&document.querySelector('#guide-open-hero').classList.contains('primary')&&document.querySelector('#guide-open-hero').textContent.includes('Walk me through it')&&document.querySelector('#guide-open-workspace').textContent.includes('Interactive walkthrough')&&document.querySelector('#hero-count').textContent==='41'"),'Walkthrough visually primary in hero and workspace, exact collection count');
 await click('#guide-open');
 check(await ev("document.querySelector('#guide-dialog').open&&document.activeElement.id==='guide-close'&&document.querySelector('#guide-back').disabled"),'User-started accessible walkthrough');
 await click('#guide-next');check(await ev("document.querySelector('#guide-progress').textContent==='STEP 2 OF 5'"),'Walkthrough Next');
 check(await ev("(()=>{const a=document.querySelector('#guide-announcement');return a.getAttribute('aria-live')==='polite'&&a.getAttribute('aria-atomic')==='true'&&a.textContent.includes('Step 2 of 5. Try something real')})()"),'Walkthrough announces new step via polite atomic status');
 await click('#guide-toggle');check(await ev("document.querySelector('#guide-toggle').getAttribute('aria-checked')==='true'"),'Guide practice switch works');
 await click('#guide-next');await ev("(()=>{for(const [id,val] of [['guide-accent','#3e7af7'],['guide-duration','350']]){const e=document.getElementById(id);e.value=val;e.dispatchEvent(new Event('input',{bubbles:true}))}})()");
 await click('#guide-replay-toggle');check(await ev("document.querySelector('#guide-toggle').getAttribute('aria-checked')==='false'&&document.querySelector('#guide-duration-value').textContent==='350 ms'&&document.querySelector('#guide-demo').style.getPropertyValue('--practice-accent')==='#3E7AF7'"),'Guide customization changes practice color and timing');
 await shot('qa-guide-customize');
 await click('#guide-next');await click('#guide-save');check(await ev("document.querySelector('#guide-save').getAttribute('aria-pressed')==='true'&&document.querySelector('#guide-save-summary').textContent.includes('#3E7AF7 · 350 ms')"),'Guide saves practice configuration');
 await click('#guide-next');await ev("(()=>{const e=document.querySelector('#guide-project');e.value='Practice portfolio';e.dispatchEvent(new Event('input',{bubbles:true}))})()");await click('#guide-generate');
 check(await ev("(()=>{const p=document.querySelector('#guide-prompt');return !p.hidden&&p.value.includes('Add this Motion Lab effect to my existing project')&&p.value.includes('Practice portfolio')&&p.value.includes('components/interactions.mjs')&&p.value.includes('#3E7AF7 · 350 ms')&&p.value.includes('actual file access')})()"),'Guide generates a real repository-aware practice brief');
 check(await ev("document.querySelector('#nav-count').textContent==='0'&&document.querySelector('#prompt-text').value===''&&document.querySelector('iframe').srcdoc")===initialEffectSource,'Guide leaves real collection and current effect unchanged');
 await shot('qa-guide-brief');
 await click('#guide-back');check(await ev("document.querySelector('#guide-progress').textContent==='STEP 4 OF 5'&&document.querySelector('#guide-save').getAttribute('aria-pressed')==='true'"),'Walkthrough Back preserves practice');
 await ev("document.querySelector('#guide-close').focus()");
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',modifiers:8});
 await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',modifiers:8});
 check(await ev("document.activeElement.id==='guide-next'"),'Walkthrough traps reverse Tab');
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
 await sleep(150);check(await ev("!document.querySelector('#guide-dialog').open&&document.activeElement.id==='guide-open'"),'Walkthrough Escape and focus restoration');
 await click('#guide-open');check(await ev("document.querySelector('#guide-progress').textContent==='STEP 1 OF 5'&&document.querySelector('#guide-save').getAttribute('aria-pressed')==='false'"),'Guide replay resets only practice');await click('#guide-skip');check(await ev("!document.querySelector('#guide-dialog').open"),'Walkthrough Skip');
 await click('#guide-open');for(let i=0;i<5;i++)await click('#guide-next');await sleep(600);
 check(await ev("!document.querySelector('#guide-dialog').open&&document.activeElement.id==='gallery-title'"),'Walkthrough final action lands at workspace');
 await ev("document.querySelector('.hero-actions a').click()");await sleep(800);
 check(await ev("(()=>{const mast=document.querySelector('.masthead').getBoundingClientRect();const ids=['panel-explore','studio','panel-customize','categories','viewport','add-effect','preset'];return ids.every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=mast.bottom-2&&r.bottom<=innerHeight+2&&r.height>0&&r.width>0})})()"),'All three workspace panels, live preview and save controls visible at 1400×900');
 check(await ev("(()=>{const r=document.querySelector('#add-effect').getBoundingClientRect();return document.querySelector('#add-effect').contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()"),'Save control unobstructed by sticky UI');
 await shot('qa-workspace-1400x900');
 // One end-to-end advanced configuration journey on the real gallery controls.
 check(await ev("!document.querySelector('#advanced-copy').hidden&&!document.querySelector('#advanced-colors').hidden&&!document.querySelector('#advanced-behavior').hidden"),'Initial tactile study has only its implemented advanced groups');
 await click('#advanced-copy summary');
 const copyKey=await ev("document.querySelector('#advanced-copy-fields input').id.replace('advanced-text-','')");
 await ev("(()=>{const e=document.querySelector('#advanced-copy-fields input');e.value='Review copy';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await click('#advanced-copy summary');await click('#advanced-colors summary');
 const colorKey=await ev("document.querySelector('#advanced-color-fields input').id.replace('advanced-colors-','')");
 await ev("(()=>{const e=document.querySelector('#advanced-color-fields input');e.value='#345678';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await click('#advanced-colors summary');await sleep(250);await click('#add-effect');
 const customSource=await ev("document.querySelector('iframe').srcdoc"),match=customSource.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/),runtime=match&&JSON.parse(match[1]);
 check(runtime?.text?.[copyKey]==='Review copy'&&runtime?.colors?.[colorKey]==='#345678','Actual advanced copy and color reach normalized preview runtime');
 check(await ev("document.querySelector('#prompt-text').value.includes('Review copy')&&document.querySelector('#prompt-text').value.includes('#345678')"),'Actual advanced copy and color appear in saved AI brief');
 await click('#clear-effects');await click('#reset-effect');

 // Beginner flow: save two effects, supply actual project goal, inspect generated brief.
 await click('[data-effect="button-to-progress"]');
 const scrollBeforeSave=await ev("scrollY");
 await click('#add-effect');
 check(await ev("document.querySelector('#feedback-message').textContent.includes('Saved to my collection')&&!document.querySelector('#feedback-view').hidden&&document.querySelector('#feedback-message').getAttribute('aria-live')==='polite'"),'Saved confirmation links to My collection');
 check(Math.abs((await ev("scrollY"))-scrollBeforeSave)<5,'Saving does not automatically leave the preview');
 const shortBrief=await ev("document.querySelector('#prompt-text').value");
 check(shortBrief.startsWith('Add this Motion Lab effect to my existing project:')&&shortBrief.trim().split(/\s+/).length<=100&&shortBrief.includes('actual file access'),'Single-effect default brief is concise and repository-aware');
 check(await ev("document.querySelector('#project-mode').value==='existing'&&document.querySelector('#new-project-type').hidden&&document.querySelector('#new-project-target').hidden"),'Existing-project default hides unnecessary new-build controls');
 await ev("(()=>{const e=document.querySelector('#project-mode');e.value='new';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 check(await ev("!document.querySelector('#new-project-type').hidden&&!document.querySelector('#new-project-target').hidden&&document.querySelector('#prompt-text').value.startsWith('I am building')"),'Optional new-project mode expands instructions and controls');
 await ev("(()=>{const e=document.querySelector('#project-mode');e.value='existing';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 check(await ev("document.querySelector('#prompt-text').value")===shortBrief,'Switching modes preserves effect settings and exact concise output');
 check(await ev("!document.querySelector('#to-build').hidden&&document.querySelector('#to-build').textContent.includes('Use my collection')&&document.querySelector('#feedback-view').textContent.includes('Use my collection')"),'Context-aware Use my collection is prominent after saving');
 await click('#feedback-view');check(await ev("document.activeElement.id==='build-title'&&document.querySelector('#feedback').dataset.visible==='false'"),'View my collection shortcut is actionable');
 await click('[data-category="All"]');
 await click('[data-effect="ceramic-knot"]');
 await click('#add-effect');
 await ev(`(()=>{const e=document.querySelector('#project-brief');e.value='Fictional architecture portfolio, with a bright palette.';e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 check(await ev("document.querySelector('#prompt-text').value.includes('button-to-progress')&&document.querySelector('#prompt-text').value.includes('ceramic-knot')&&document.querySelector('#prompt-text').value.includes('Fictional architecture portfolio')"),'Multi-effect brief includes exact IDs and user goal');
 check(await ev("document.querySelector('#prompt-text').value.includes('components/interactions.mjs')&&document.querySelector('#prompt-text').value.includes('components/sculpture.mjs')"),'Brief references exact source modules');
 check(await ev("document.querySelector('#nav-count').textContent.trim()==='2'"),'Two saved selections visible');
 await ev("document.querySelector('#build-title').scrollIntoView({block:'start',behavior:'instant'})");await sleep(350);await shot('qa-build-brief');
 const expectedBrief=await ev("document.querySelector('#prompt-text').value");
 check(await ev("document.querySelector('#prompt-text').getBoundingClientRect().height>0&&document.querySelector('#prompt-text').readOnly"),'Generated instructions visible without expanding a details control');
 await click('#prompt');await sleep(300);check(await ev("!document.querySelector('#copy-result').hidden&&(/Copied. Next:|Copy unavailable./).test(document.querySelector('#copy-result').textContent)"),'Copy reports truthful result in persistent inline status');
 const downloadDir=join(dir,'downloads');await mkdir(downloadDir);
 await call('Page.setDownloadBehavior',{behavior:'allow',downloadPath:downloadDir});
 await click('#download-prompt');
 let actualBrief;
 for(let i=0;i<40;i++){try{actualBrief=await readFile(join(downloadDir,'motion-lab-ai-instructions.txt'),'utf8');break}catch{}await sleep(100);}
 check(actualBrief===expectedBrief,'Actual downloaded AI instructions equal displayed brief');
 await click('#clear-effects');
 check(await ev("document.querySelector('#nav-count').textContent.trim()==='0'"),'Clear collection updates count');
 check(await ev("document.activeElement.id==='explore-more-effects'"),'Clear collection restores focus to Explore more effects');
 // Preview-only shared colors across domains, with exact preservation of an already saved brief.
 await click('[data-category="All"]');await click('[data-effect="toggle-squash"]');await click('#add-effect');
 const priorSharedBrief=await ev("document.querySelector('#prompt-text').value");
 await click('[data-effect="button-to-progress"]');
 await ev("(()=>{const p=document.querySelector('#preset');p.value='glacier-dark';p.dispatchEvent(new Event('change',{bubbles:true}));const a=document.querySelector('#accent');a.value='#456789';a.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await click('#keep-palette');check(await ev("document.querySelector('#keep-palette').getAttribute('aria-checked')==='true'"),'Optional palette carry enabled');
 await click('[data-category="Typography"]');await click('[data-effect="editorial-float"]');
 check(await ev("document.querySelector('#preset').value==='glacier-dark'&&document.querySelector('#accent').value==='#456789'&&document.querySelector('iframe').srcdoc.includes('--accent: #456789')"),'Shared palette and accent reach unsaved typography live preview');
 await click('[data-category="Dashboards"]');await click('[data-effect="dashboard-vital-signs"]');
 check(await ev("document.querySelector('#preset').value==='glacier-dark'&&!document.querySelector('#accent').disabled&&document.querySelector('#accent').value==='#456789'"),'Dashboard accent follows shared scheme');
 await click('[data-category="Typography"]');await click('[data-effect="kinetic-headline"]');
 check(await ev("document.querySelector('#accent').value==='#456789'"),'Dashboard preview did not overwrite carried color');
 await click('[data-category="Interaction"]');await click('[data-effect="toggle-squash"]');
 check(await ev("document.querySelector('#preset').value==='mint-light'&&document.querySelector('#accent').value.toUpperCase()==='#23CB91'&&document.querySelector('#prompt-text').value")===priorSharedBrief,'Saved effect retains exact originally saved palette and brief');
 await click('[data-effect="button-to-progress"]');await click('#restore-palettes');
 check(await ev("document.querySelector('#keep-palette').getAttribute('aria-checked')==='false'&&document.querySelector('#preset').value==='mint-light'&&document.querySelector('#prompt-text').value")===priorSharedBrief,'Restore original palettes turns carry off without touching saved brief');
 await click('#clear-effects');await click('[data-category="All"]');
 // Confirm original timing and fixed artwork controls reflect the actual component contract.
 const originalTiming=new Set(['eclipse-chapters','liquid-grain','hourglass-timer','orbital-timer','breathe-stress-ball']);
 const fixedArtwork=new Set();
 await click('[data-effect="eclipse-chapters"]');
 await click('#add-effect');
 check(await ev("document.querySelector('#duration').disabled&&document.querySelector('#duration-value').textContent==='Original'&&document.querySelector('#palette-label').textContent==='Color palette'&&document.querySelector('#prompt-text').value.includes('original timing')&&!document.querySelector('#prompt-text').value.includes('700 ms')"),'Original interactive timing and editable palette reflected in brief');
 await click('[data-selected-effect="eclipse-chapters"] button[aria-label="Remove Eclipse / Three Acts"]');
 check(await ev("document.activeElement.id==='explore-more-effects'"),'Removing the last effect restores focus to Explore more effects');
 await click('[data-effect="dashboard-vital-signs"]');
 await click('#add-effect');
 check(await ev("!document.querySelector('#accent').disabled&&!document.querySelector('#duration').disabled&&document.querySelector('#palette-label').textContent==='Color palette'&&document.querySelector('#prompt-text').value.includes('#23CB91')"),'Dashboard accent, palette and duration enabled in actual brief');
 await click('#clear-effects');

 // New functional studies: gallery capability and downloadable-byte integration.
 await click('[data-category="Timers & Focus"]');
 check(await ev("[...document.querySelectorAll('.effect-button')].map(el=>el.dataset.effect).join(',')==='hourglass-timer,orbital-timer,breathe-stress-ball'"),'Timers & Focus contains exactly three approved widgets');
 for(const id of ['hourglass-timer','orbital-timer','breathe-stress-ball','dimensional-step-tracker']){
   if(id==='dimensional-step-tracker')await click('[data-category="Interface Systems"]');
   await click('[data-effect="'+id+'"]');await click('#add-effect');
   const line=await ev(`document.querySelector('#prompt-text').value.split('\\n').find(x=>x.includes('(ID: ${id})'))`);
   check(typeof line==='string'&&line.includes('components/experiences.mjs')&&line.includes('palette')&&!line.includes('canvas palette')&&line.includes('#23CB91')&&(id!=='dimensional-step-tracker'?line.includes('original timing'):line.includes('700 ms')),'Widget exact source path and capability-aware brief '+id);
   const live=await ev("document.querySelector('iframe').srcdoc");
   await click('#download');let actual;
   for(let i=0;i<35;i++){try{actual=await readFile(join(downloadDir,'motion-lab-'+id+'.html'),'utf8');break}catch{}await sleep(100);}
   check(actual===live,'Widget actual downloaded bytes equal live preview '+id);
   if(actual===live)exactExports.set(id,actual);
 }
 await click('#clear-effects');await click('[data-category="All"]');
 // Validate custom typography through live srcdoc, the actual saved brief and exact downloaded file.
 await click('[data-effect="editorial-float"]');
 check(await ev("document.querySelector('#text-line1').value==='Make the'&&!document.querySelector('#typography-fields').hidden&&document.querySelector('#text-word').disabled"),'Editorial text fields/defaults');
 const editorialText='<b>Original & clear</b>',kineticText='MOVING WORD';
 await ev(`(()=>{const input=document.querySelector('#text-line1');input.value=${JSON.stringify(editorialText)};input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await sleep(350);await click('#add-effect');
 check(await ev(`document.querySelector('#prompt-text').value.includes(${JSON.stringify(editorialText)})`),'Editorial custom words included in actual prompt');
 const editorialSource=await ev("document.querySelector('iframe').srcdoc");
 check(!editorialSource.includes(editorialText)&&editorialSource.includes('node.textContent=values[key]'),'Editorial live source escapes markup and assigns text safely');
 await click('#download');
 let editorialDownload;
 for(let i=0;i<35;i++){try{editorialDownload=await readFile(join(downloadDir,'motion-lab-editorial-float.html'),'utf8');break}catch{}await sleep(100);}
 check(editorialDownload===editorialSource,'Editorial actual downloaded HTML matches live preview');
 if(editorialDownload===editorialSource)exactExports.set('editorial-float',editorialDownload);
 await click('[data-effect="kinetic-headline"]');
 check(await ev("document.querySelector('#text-word').value==='FORM.'&&document.querySelector('#text-line1').disabled"),'Kinetic text field/default');
 await ev(`(()=>{const input=document.querySelector('#text-word');input.value=${JSON.stringify(kineticText)};input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await sleep(350);await click('#add-effect');
 check(await ev(`document.querySelector('#prompt-text').value.includes(${JSON.stringify(kineticText)})`),'Kinetic custom words included in actual prompt');
 const kineticSource=await ev("document.querySelector('iframe').srcdoc");
 await click('#download');let kineticDownload;
 for(let i=0;i<35;i++){try{kineticDownload=await readFile(join(downloadDir,'motion-lab-kinetic-headline.html'),'utf8');break}catch{}await sleep(100);}
 check(kineticDownload===kineticSource,'Kinetic actual downloaded HTML matches live preview');
 if(kineticDownload===kineticSource)exactExports.set('kinetic-headline',kineticDownload);
 await click('[data-effect="editorial-float"]');check(await ev(`document.querySelector('#text-line1').value===${JSON.stringify(editorialText)}`),'Selected Editorial text survives switching effects');
 await click('#clear-effects');
 await click('[data-category="Typography"]');
 check(await ev("document.querySelectorAll('.effect-button').length===6"),'Six Typography studies available');
 for(const id of ['blender-cinematic-assembly','blender-chrome-sweep','blender-glass-sculpture','blender-rolling-reveal']){
   await click('[data-effect="'+id+'"]');
   check(await ev("!document.querySelector('#text-word').disabled&&!document.querySelector('#glyph-note').hidden&&!document.querySelector('#duration').disabled"),'Editable Blender typography and meaningful motion controls '+id);
   await ev("(()=>{const e=document.querySelector('#text-word');e.value='MADE';e.dispatchEvent(new Event('input',{bubbles:true}))})()");await sleep(250);await click('#add-effect');
   const src=await ev("document.querySelector('iframe').srcdoc");check((src.match(/window\.__motionLabGlyphKit=/g)||[]).length===1,'Single geometry kit in selected standalone '+id);
   check(await ev("document.querySelector('#prompt-text').value.includes('components/blender-typography.mjs')&&document.querySelector('#prompt-text').value.includes('MADE')"),'Blender type brief uses exact module and words '+id);
   await click('#download');let actual;for(let i=0;i<35;i++){try{actual=await readFile(join(downloadDir,'motion-lab-'+id+'.html'),'utf8');break}catch{}await sleep(100);}
   check(actual===src,'Blender typography download equals srcdoc '+id);if(actual===src)exactExports.set(id,actual);
 }
 await click('#clear-effects');await click('[data-category="All"]');
 await click('[data-effect="dashboard-vital-signs"]');check(await ev("!document.querySelector('#dashboard-note').hidden&&document.querySelector('#dashboard-note').textContent.includes('Sample data only')"),'Dashboard guidance truthfully labels sample data');
 await click('[data-effect="toggle-squash"]');check(await ev("document.querySelector('#dashboard-note').hidden"),'Dashboard guidance only on dashboards');
 // Calendar category, exact repository brief, and actual downloadable source.
 await click('[data-category="Calendars"]');
 check(await ev("[...document.querySelectorAll('.effect-button')].map(el=>el.dataset.effect).join(',')==='calendar-dimensional-month,calendar-spatial-week'"),'Calendars offers exactly the two approved interactive studies');
 for(const id of ['calendar-dimensional-month','calendar-spatial-week']){
   await click('[data-effect="'+id+'"]');await click('#add-effect');
   check(await ev("document.querySelector('#prompt-text').value.includes('components/calendars.mjs')&&!document.querySelector('#duration').disabled&&!document.querySelector('#accent').disabled"),'Calendar source path and visible customization contract '+id);
   const src=await ev("document.querySelector('iframe').srcdoc");await click('#download');let actual;
   for(let i=0;i<35;i++){try{actual=await readFile(join(downloadDir,'motion-lab-'+id+'.html'),'utf8');break}catch{}await sleep(100);}
   check(actual===src,'Calendar exact downloadable bytes equal preview '+id);if(actual===src)exactExports.set(id,actual);
 }
 await click('#clear-effects');await click('[data-category="All"]');
 const desktopSizes=new Map();
 // Confirm each real button selects the matching effect and selection outline remains inside its row.
 for(const e of effects){await ev(`document.querySelector('[data-effect="${e.id}"]').scrollIntoView({block:'nearest',behavior:'instant'})`);await click(`[data-effect="${e.id}"]`);check(await ev(`document.querySelector('#effect-title').textContent===${JSON.stringify(e.title)} && document.querySelector('[data-effect="${e.id}"]').getAttribute('aria-pressed')==='true' && document.querySelectorAll('iframe').length===1`),'Gallery selection '+e.id);check(await ev(`document.querySelector('#duration').disabled===${originalTiming.has(e.id)} && document.querySelector('#accent').disabled===false && document.querySelector('#palette-label').textContent===${JSON.stringify(fixedArtwork.has(e.id)?'Canvas palette':'Color palette')}`), 'Gallery capabilities '+e.id);desktopSizes.set(e.id,await ev("(()=>{const f=document.querySelector('iframe');return {width:Math.round(f.clientWidth),height:Math.round(f.clientHeight)}})()"));}
 // Exercise the actual downloaded HTML, not just the source representation.
 for(const [id,expected,key] of [['editorial-float',editorialText,'line1'],['kinetic-headline',kineticText,'word']]){
   if(!exactExports.has(id))continue;
   const size=desktopSizes.get(id);await call('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:1,mobile:false});
   await navTo(base+'/qa-export?id='+id);
   check(await ev(`(()=>{const nodes=[...document.querySelectorAll('[data-ml-text="${key}"]')];return nodes.length===${id==='kinetic-headline'?2:1}&&nodes.every(n=>n.textContent===${JSON.stringify(expected)})})()`),'Actual downloaded typography executes exact textContent '+id);
 }
 // Targeted runtime smoke tests on the user's actual downloaded widget files.
 for(const id of ['hourglass-timer','orbital-timer','breathe-stress-ball','dimensional-step-tracker']){
   if(!exactExports.has(id))continue;
   await call('Emulation.setDeviceMetricsOverride',{...desktopSizes.get(id),deviceScaleFactor:1,mobile:false});
   await navTo(base+'/qa-export?id='+id);
   if(id==='hourglass-timer'||id==='orbital-timer'){
     check(await ev("document.querySelector('[data-timer-remaining]').textContent==='0:15'&&document.querySelector('[data-timer-state]').textContent==='Ready'"),'Downloaded timer begins ready with 15-second default');
     await click('[data-timer-start]');check(await ev("document.querySelector('[data-timer-state]').textContent==='Running'"),'Downloaded timer actually starts');
     await click('[data-timer-reset]');check(await ev("document.querySelector('[data-timer-state]').textContent==='Ready'"),'Downloaded timer resets');
   }else if(id==='breathe-stress-ball'){
     check(await ev("!!document.querySelector('[data-breathe-ball]')&&!!document.querySelector('[data-breathe-start]')"),'Downloaded Breathe controls and ball present');
     await click('[data-breathe-start]');check(await ev("/inhale/i.test(document.querySelector('[data-breathe-phase]').textContent)"),'Downloaded Breathe starts inhale phase');
     await click('[data-breathe-reset]');
   }else{
     check(await ev("document.querySelector('[data-step-current]').textContent==='Step 1 of 5: Plan'"),'Downloaded tracker starts at first step');
     await click('[data-step-next]');check(await ev("document.querySelector('[data-step-current]').textContent==='Step 2 of 5: Design'"),'Downloaded tracker advances');
     await click('[data-step-reset]');check(await ev("document.querySelector('[data-step-current]').textContent==='Step 1 of 5: Plan'"),'Downloaded tracker resets');
   }
   await shot('qa-export-'+id);
 }
 // Exercise actual round-trip navigation in downloaded calendar HTML.
 for(const [id,prefix] of [['calendar-dimensional-month','calendar'],['calendar-spatial-week','week']]){
   if(!exactExports.has(id))continue;
   await call('Emulation.setDeviceMetricsOverride',{...desktopSizes.get(id),deviceScaleFactor:1,mobile:false});
   await navTo(base+'/qa-export?id='+id);
   const title=()=>ev("document.querySelector('[data-"+prefix+"-title]').textContent");
   const first=await title();
   await click('[data-'+prefix+'-next]');check((await title())!==first,'Downloaded calendar next navigates '+id);
   await click('[data-'+prefix+'-prev]');check((await title())===first,'Downloaded calendar previous restores period '+id);
   await click('[data-'+prefix+'-next]');await click('[data-'+prefix+'-reset]');check((await title())===first,'Downloaded calendar reset restores configured default '+id);
   await shot('qa-export-'+id);
 }
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await navTo(base+'/');check(await ev('document.documentElement.scrollWidth<=innerWidth'),'Gallery phone width');
 check(await ev("(()=>{const b=document.querySelector('#guide-open'),r=b.getBoundingClientRect();return getComputedStyle(b).display!=='none'&&r.left>=0&&r.right<=innerWidth&&r.height>=40&&b.textContent.includes('START HERE')})()"),'Persistent primary Start Here visible in mobile header');await shot('qa-gallery-phone');
 await ev("document.querySelector('#gallery-title').scrollIntoView({block:'start',behavior:'instant'})");
 check(await ev("getComputedStyle(document.querySelector('#panel-explore')).display!=='none'&&getComputedStyle(document.querySelector('#studio')).display==='none'&&document.querySelector('#tab-explore').getAttribute('aria-selected')==='true'"),'Mobile Explore tab shows only catalog');
 const tabVisible=()=>ev("(()=>{const a=document.querySelector('#workspace-tabs').getBoundingClientRect(),m=document.querySelector('.masthead').getBoundingClientRect();return a.top>=m.bottom-2&&a.bottom<=innerHeight&&a.height>0})()");
 await click('#show-preview');
 check(await tabVisible(),'Mobile Open Preview returns tab header above sticky navigation');
 check(await ev("document.activeElement.id==='tab-preview'"),'Mobile Open Preview focuses selected tab');
 await click('#tab-explore');
 await click('[data-effect="button-to-progress"]');
 check(await ev("document.body.dataset.workspaceTab==='preview'&&getComputedStyle(document.querySelector('#studio')).display!=='none'"),'Choosing on mobile opens Preview');
 check(await tabVisible(),'Mobile effect selection returns tab header into view');
 await ev("window.__qaFrame=document.querySelector('iframe')");
 await click('#show-customize');check(await ev("document.body.dataset.workspaceTab==='customize'&&getComputedStyle(document.querySelector('#panel-customize')).display!=='none'&&document.querySelector('iframe')===window.__qaFrame"),'Mobile Customize tab preserves the existing iframe');
 check(await tabVisible(),'Mobile Customize returns tab header into view');
 check(await ev("document.activeElement.id==='tab-customize'&&getComputedStyle(document.querySelector('#mobile-preview-cue')).display!=='none'&&document.querySelector('#back-preview').getAttribute('aria-describedby')==='mobile-preview-cue'"),'Mobile Customize cue and focus visible');
 await shot('qa-mobile-customize');
 await click('#back-preview');check(await ev("document.body.dataset.workspaceTab==='preview'&&document.querySelector('iframe')===window.__qaFrame"),'Mobile Back to Preview');
 check(await tabVisible(),'Mobile Back to Preview returns tab header into view');
 check(await ev("document.activeElement.id==='tab-preview'"),'Mobile Back to Preview focuses selected tab');
 await click('#show-customize');
 check(await ev("document.querySelector('#keep-palette').getBoundingClientRect().width>0&&document.querySelector('#keep-palette').getBoundingClientRect().height>=32"),'Shared palette control visible and touch-friendly in mobile Customize');
 await click('#keep-palette');check(await ev("document.querySelector('#keep-palette').getAttribute('aria-checked')==='true'"),'Shared palette switch works on mobile');await click('#restore-palettes');await click('#back-preview');
 await click('#tab-explore');check(await ev("document.body.dataset.workspaceTab==='explore'&&document.querySelector('#tab-explore').tabIndex===0"),'Mobile Explore tab focus state');

 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await navTo(base+'/');check(await ev("getComputedStyle(document.querySelector('#guide-open .guide-orbit i')).animationName==='none'"),'Reduced motion leaves Start Here icon static');check(await ev("document.querySelector('#hero-title-film').paused&&document.querySelector('#hero-mark-film').paused&&document.querySelector('#hero-mark-loop').paused"),'Reduced motion hero uses static posters');
 await ev("document.querySelector('#guide-open').click()");await click('#guide-next');
 check(await ev("(()=>{const d=document.querySelector('#guide-dialog'),r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&getComputedStyle(document.querySelector('#guide-toggle span')).transitionDuration==='0s'})()"),'Mobile guide fits viewport and respects reduced motion');
 await click('#guide-toggle');await click('#guide-next');await shot('qa-guide-mobile');await click('#guide-skip');
 // Independently load exact exported source at mobile and desktop sizes.
 for(const e of effects){
  await navTo(base+'/effect?id='+e.id);
  check(await ev('document.documentElement.scrollWidth<=innerWidth && document.querySelector(".stage")!==null'),'Mobile reduced-motion '+e.id);
  await call('Emulation.setDeviceMetricsOverride',{...desktopSizes.get(e.id),deviceScaleFactor:1,mobile:false});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await navTo(base+'/effect?id='+e.id);
  check(await ev("document.documentElement.scrollHeight<=innerHeight+2"),'Complete wide preview fits without outer scrollbar '+e.id);
  check(await ev("(()=>{const controls=[...document.querySelectorAll('button,input:not([type=hidden]),select,[role=button]')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.height&&!el.closest('[hidden],[inert],.mn-collapse-scroll,.ec-scroll')&&getComputedStyle(el).visibility!=='hidden'});return controls.every(el=>{const r=el.getBoundingClientRect();return r.top>=-2&&r.bottom<=innerHeight+2&&r.left>=-2&&r.right<=innerWidth+2})})()"),'Visible wide controls fit actual canvas bounds '+e.id);
  const containsCanvas=await ev('!!document.querySelector("canvas")');
  if(['ceramic-knot','silk-ribbon','helix-loop'].includes(e.id)){
    await sleep(350);
    check(await ev('document.querySelector(".sculpture").classList.contains("rendered")'),'Real WebGL smooth mesh '+e.id);
    await shot('qa-'+e.id);
  }
  if(e.category==='Dashboards'||['Interaction','Storytelling'].includes(e.category))await shot('qa-'+e.id);
  const control=await ev('!!document.querySelector("button:not([disabled])")');
  if(control){try{await click('button:not([disabled])')}catch(e){failures.push('First enabled control '+e.id+': '+e.message);}}
  check(await ev('document.documentElement.scrollWidth<=innerWidth'),'Desktop source '+e.id);
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 }
 // Extreme same-color choices retain raw colors while actual functional labels use contrast tokens.
 await call('Emulation.setDeviceMetricsOverride',{width:850,height:650,deviceScaleFactor:1,mobile:false});
 const contrastCases=[['ceramic-knot','.sculpture-controls button'],['kinetic-watch','.ap-tools button'],['nav-floating-pill','.mn-note'],['toggle-squash','.ml-caption'],['hourglass-timer','.timer-fields input'],['breathe-stress-ball','.widget-kicker']];
 for(const [id,selector] of contrastCases)for(const theme of ['white','black']){
  await navTo(base+'/effect?id='+id+'&extreme='+theme);
  const actual=await ev("(()=>{const r=getComputedStyle(document.documentElement),n=document.querySelector("+JSON.stringify(selector)+");return {ink:r.getPropertyValue('--ink').trim().toUpperCase(),muted:r.getPropertyValue('--muted').trim().toUpperCase(),safe:r.getPropertyValue('--readable-muted').trim().toUpperCase(),computed:n?getComputedStyle(n).color:null}})()");
  const raw=theme==='white'?'#FFFFFF':'#000000',safe=theme==='white'?'#000000':'#FFFFFF',expected=theme==='white'?'rgb(0, 0, 0)':'rgb(255, 255, 255)';
  check(actual.ink===raw&&actual.muted===raw&&actual.safe===safe&&actual.computed===expected,'Actual extreme configured colors and readable functional foreground '+id+' '+theme);
 }
 // Maximum-length custom node labels must remain within the graph and controls on mobile.
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await navTo(base+'/effect?id=dashboard-system-constellation&longConstellation=1');
 check(await ev("(()=>{const graph=document.querySelector('.constel-graph').getBoundingClientRect();return [...document.querySelectorAll('.constel-graph .node span')].every(n=>{const r=n.getBoundingClientRect();const b=n.parentElement.getBoundingClientRect();return n.textContent==='ABCDEFGHIJKLMN'&&r.left>=graph.left-1&&r.right<=graph.right+1&&r.left>=b.left-1&&r.right<=b.right+1&&n.scrollWidth<=n.clientWidth+1})})()"),'Constellation maximum-length node labels wrap without horizontal clipping at 390');
 await shot('qa-constellation-long-labels-390');
 check(errors.length===0,'No uncaught JavaScript exceptions');
 check(external===0,'No external page requests');
 const report={passed:passes.length,failed:failures.length,failures,errors,externalRequests:external,checks:passes,screenshots:screens};
 await writeFile(join(root,'qa-browser-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(failures.length||errors.length)process.exitCode=1;
}finally{
 if(socket)socket.close();if(server)server.close();child.kill();await sleep(250);await rm(dir,{recursive:true,force:true}).catch(()=>{});
}
