// Invoke from the existing isolated Chrome/CDP browser-qa harness after
// local /qa-export route, exactExports Map and download directory are set up.
// This verifies actual gallery input events, downloaded bytes, and browser
// controls. It sends no requests to external services and never uses the
// active Chrome profile or clipboard.
import {readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';

const cases=[
 ['dashboard-orbital-ops',
  {task2Title:'<b>Literal & review</b>',task2Note:'Custom review description',statusReview:'Needs a look'},
  {initialFilter:'Review',initialTask:'1',load2:20,load4:40},
  {'[data-ops-title]':'<b>Literal & review</b>','[data-ops-count]':'02','[data-ops-load]':'30%','.ops-foot':'Needs a look'},
  ['.ops-ring','backgroundImage'],['.ops-item[data-state="Review"] i','backgroundColor'],['[data-ops-filter="Running"]','[data-ops-count]','03'],'filterAll'],
 ['dashboard-revenue-prism',
  {currency:'€',unit:'K',month1:'<b>Literal</b>',periodQ1:'Spring'},
  {initialPeriod:'Q1',initialMonth:'1',value1:0,value2:50,value3:200,priorTotal:100},
  {'.prism-total':'€250K','.prism-readout strong':'€50K','.prism-change':'+150% vs prior Q4'},
  ['.prism-bar:not([data-zero="true"]):not([aria-pressed="true"])','backgroundImage'],['.prism-bar[aria-pressed="true"]','backgroundImage'],['[data-prism-period="Q2"]','.prism-total','€284K'],'periodQ3'],
 ['dashboard-system-constellation',
  {edgeTitle:'<b>Literal edge</b>',edgeNote:'Sample edge description',latencyUnit:'ticks',availabilityLabel:'uptime'},
  {initialNode:'edge',edgeLatency:123,edgeAvailability:55.5},
  {'.constel-details h3':'<b>Literal edge</b>','.constel-availability':'55.50% uptime','.constel-note':'Sample edge description'},
  ['.constel-links path.active','stroke'],['.node[aria-pressed="true"] i','backgroundImage'],['[data-node="api"]','.constel-details h3','API gateway'],'workerLabel'],
 ['dashboard-vital-signs',
  {peakState:'<b>Literal state</b>',peakAdvice:'Custom sample status',latencyUnit:'ticks',modePeak:'PeakLoad'},
  {initialMode:'Peak',peakLoad:12,peakCompute:15,peakMemory:20,peakNetwork:25,peakLatency:99},
  {'.pulse-state':'<b>Literal state</b>','.pulse-latency strong':'99ticks','[data-resource="memory"] b':'20%'},
  ['#pulse-spectrum stop','stopColor'],['#pulse-spectrum stop:last-child','stopColor'],['[data-load="Baseline"]','.pulse-state','HEALTHY'],'modeBaseline'],
 ['dashboard-signal-matrix',
  {day3:'Thursday',hour3:'2 PM',measure:'visits',week1:'WeekTwo'},
  {initialWeek:'1',initialCell:22,week0Scale:0,week1Scale:200},
  {'.matrix-detail strong':'296','.matrix-detail span':'Thursday · 2 PM'},
  ['.matrix-cell','backgroundColor'],['.matrix-legend i:nth-child(5)','backgroundColor'],['[data-matrix-week="0"]','.matrix-total','0'],'week0'],
 ['dashboard-release-rail',
  {phase2Label:'Quality',phase5Title:'<b>Literal release</b>',blockedLabel:'Waiting',blockedEvidence:'Sample dependency waiting'},
  {completedGates:1,initialPhase:'4'},
  {'[data-release-gates]':'1','.release-callout b':'Quality','.release-detail h3':'<b>Literal release</b>','.release-evidence strong':'Waiting'},
  ['.release-track .done i','backgroundImage'],['.release-track .current i','backgroundImage'],['[data-phase="0"]','.release-evidence strong','Passed'],'phase3Label']
];
const colors={surface:'#20304C',base:'#10243A',ink:'#F4F0E9',muted:'#B0C7D8',support:'#DCA65D'},accent='#FA5FA0';
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const q=JSON.stringify;
const textAt=selector=>'document.querySelector('+q(selector)+')?.textContent.trim()';

// Runner contract matches browser-qa.mjs. check(boolean,name) must record
// failed assertions rather than suppress them. exactExports maps route IDs to
// authentic HTML strings. shot(name) is optional, screenshots stay private.
export async function runDashboardBrowserAcceptance({
  call,ev,click,navTo,check,base,exactExports,downloadDir,shot,effects,sleep=delay
}){
  const viewport=async(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
  const motion=async value=>call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
  const settle=async()=>{await ev('document.fonts.ready.then(()=>true)');await sleep(350);};
  const set=async(selector,value,event='input')=>ev('(()=>{const field=document.querySelector('+q(selector)+');if(!field||field.disabled)return false;field.value='+q(String(value))+';field.dispatchEvent(new Event('+q(event)+',{bubbles:true}));return true;})()');
  const signature=async(shape,support)=>ev('(()=>{const s=getComputedStyle(document.querySelector(".ml-dash"));const read=([selector,property])=>{const e=document.querySelector(selector);return e?getComputedStyle(e)[property]:null};return {surface:s.getPropertyValue("--dash-surface").trim().toLowerCase(),ink:s.getPropertyValue("--dash-ink").trim(),accent:s.getPropertyValue("--dash-accent").trim(),support:s.getPropertyValue("--dash-support").trim(),background:s.backgroundImage+"|"+s.backgroundColor,shape:read('+q(shape)+'),secondary:read('+q(support)+')};})()');
  const layout=()=>ev('(()=>{const root=document.querySelector(".ml-dash"),b=root.getBoundingClientRect(),clipped=[],outside=[],small=[];const shown=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=="none"&&s.visibility!=="hidden"&&r.width>0&&r.height>0};const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(!n.textContent.trim()||!shown(n.parentElement))continue;const range=document.createRange();range.selectNodeContents(n);for(const r of range.getClientRects())if(r.width>0&&(r.left<b.left-2||r.right>b.right+2||r.top<b.top-2||r.bottom>b.bottom+2))clipped.push(n.textContent.slice(0,60));}const controls=[...root.querySelectorAll("button")].filter(shown).map(el=>({el,r:el.getBoundingClientRect()}));const spacingViolations=[];for(const {el,r} of controls){if(r.left<b.left-1||r.right>b.right+1)outside.push(el.textContent.slice(0,30));if(r.width>=24&&r.height>=24)continue;const text=el.textContent.slice(0,18),x=r.x+r.width/2,y=r.y+r.height/2;small.push({text,w:r.width,h:r.height});const overlap=controls.some(({el:other,r:o})=>{if(other===el)return false;if(o.width<24||o.height<24)return Math.hypot(x-o.x-o.width/2,y-o.y-o.height/2)<24-.5;const dx=Math.max(o.left-x,0,x-o.right),dy=Math.max(o.top-y,0,y-o.bottom);return Math.hypot(dx,dy)<12-.5;});if(overlap)spacingViolations.push(text);}return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,rootScroll:root.scrollWidth,rootClient:root.clientWidth,clipped:[...new Set(clipped)],outside,small,spacingViolations};})()');
  const keyboard=async(selector,key='Enter')=>{
    const code=key==='ArrowRight'?'ArrowRight':'Enter',number=key==='ArrowRight'?39:13;
    await ev('document.querySelector('+q(selector)+').focus()');
    await call('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:number,nativeVirtualKeyCode:number});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:number,nativeVirtualKeyCode:number});
    await sleep(200);
  };
  const collect=async(path)=>{
    for(let n=0;n<45;n++){try{return await readFile(path,'utf8');}catch{}await sleep(100);}
    throw Error('No actual download: '+path);
  };
  for(const [id,text,settings,expected,shape,support,keyCheck,buttonKey] of cases){
    const effect=effects.find(effect=>effect.id===id);
    if(!effect){check(false,'Missing '+id);continue;}
    await viewport(1400,900);await motion('no-preference');await navTo(base+'/');
    await click('[data-category="Dashboards"]');await click('[data-effect="'+id+'"]');
    check(await ev("!document.querySelector('#accent').disabled&&!document.querySelector('#duration').disabled&&document.querySelector('#palette-label').textContent==='Color palette'"),id+' genuine controls enabled');
    await sleep(350);const original=await ev("document.querySelector('iframe').srcdoc");
    exactExports.set(id+'-baseline',original);
    check(await set('#preset','glacier-dark','change'),id+' dark preset');
    check(await set('#accent',accent),id+' accent');
    check(await set('#duration',850),id+' duration');
    await click('#advanced-colors summary');
    for(const [key,value] of Object.entries(colors))check(await set('#advanced-colors-'+key,value),id+' role '+key);
    await click('#advanced-colors summary');await click('#advanced-copy summary');
    const headline='W'.repeat(Math.min(44,effect.textSchema.headline.limit));
    check(await set('#advanced-text-headline',headline),id+' long headline');
    check(await set('#advanced-text-'+buttonKey,'W'.repeat(effect.textSchema[buttonKey].limit)),id+' long compact control label');
    for(const [key,value] of Object.entries(text))check(await set('#advanced-text-'+key,value),id+' wording '+key);
    await click('#advanced-copy summary');await click('#advanced-behavior summary');
    for(const [key,value] of Object.entries(settings)){
      const rule=effect.settingsSchema[key],v=rule.type==='select'?rule.options.findIndex(o=>o.value===value):value;
      check(await set('#advanced-settings-'+key,v,'change'),id+' setting '+key);
    }
    await click('#advanced-behavior summary');await sleep(400);
    const live=await ev("document.querySelector('iframe').srcdoc");
    check(typeof live==='string'&&live!==original&&live.includes('globalThis.motionLabConfig='),id+' changed actual live HTML');
    await click('#add-effect');const brief=await ev("document.querySelector('#prompt-text').value");
    check(brief.includes('(ID: '+id+')')&&brief.includes('components/dashboard.mjs')&&brief.includes(accent)&&brief.includes(colors.support)&&brief.includes('setting ')&&brief.includes('850 ms')&&brief.includes(headline),id+' exact collection handoff includes custom values');
    const file=join(downloadDir,'motion-lab-'+id+'.html');await rm(file,{force:true});
    await click('#download');const exported=await collect(file);check(exported===live,id+' actual downloaded bytes equal live srcdoc');exactExports.set(id,exported);

    await viewport(390,844);await sleep(300);await click('#tab-customize');await click('#advanced-colors summary');
    check(await ev("(()=>{const a=document.querySelector('#advanced-colors'),e=document.querySelector('#advanced-colors-support'),r=e.getBoundingClientRect();return a.open&&r.width>0&&r.left>=0&&r.right<=innerWidth+2})()"),id+' phone Advanced Colors reachable');
    await click('#advanced-colors summary');await click('#tab-preview');
    check(await ev("document.body.dataset.workspaceTab==='preview'"),id+' phone preview restored');

    await viewport(1400,900);await navTo(base+'/qa-export?id='+encodeURIComponent(id+'-baseline'));await settle();
    const before=await signature(shape,support);
    for(const [w,h,label] of [[1400,900,'desktop'],[390,844,'phone']]){
      await viewport(w,h);await motion(w===390?'reduce':'no-preference');
      await navTo(base+'/qa-export?id='+encodeURIComponent(id));await settle();
      const after=await signature(shape,support);
      check(after.surface===colors.surface.toLowerCase(),id+' '+label+' selected surface rendered');
      check(after.background!==before.background&&after.accent!==before.accent&&after.ink!==before.ink,id+' '+label+' actual palette visual changes');
      check(after.shape!==null&&after.shape!==before.shape,id+' '+label+' actual primary chart color '+q({before:before.shape,after:after.shape}));
      check(after.secondary!==null&&after.secondary!==before.secondary,id+' '+label+' actual supporting chart color '+q({before:before.secondary,after:after.secondary}));
      check(await ev(textAt('[data-ml-text="headline"]'))===headline,id+' '+label+' long literal title');
      for(const [selector,value] of Object.entries(expected))check(await ev(textAt(selector))===value,id+' '+label+' rendered '+selector);
      check(await ev("!!document.querySelector('.demo-label')?.textContent.match(/demo|sample|simulat|synthetic|fictional|no live/i)&&!document.querySelector('.ml-dash script,.ml-dash img[src],.ml-dash b[data-ml-text] b')"),id+' '+label+' sample disclaimer and inert user text');
      const geometry=await layout();
      check(geometry.documentWidth<=geometry.width+2&&geometry.rootScroll<=geometry.rootClient+2&&geometry.clipped.length===0&&geometry.outside.length===0,id+' '+label+' unclipped layout '+q(geometry));
      // A sub-24px target is acceptable only if the measured 24px-circle
      // spacing exception passes; keep small-target measurements as evidence.
      check(geometry.spacingViolations.length===0,id+' '+label+' pointer target spacing '+q({small:geometry.small,violations:geometry.spacingViolations}));
      if(shot)await shot('dash-'+id.replace('dashboard-','')+'-'+label);
      await keyboard(keyCheck[0]);check(await ev(textAt(keyCheck[1]))===keyCheck[2],id+' '+label+' real keyboard data update');
      if(id==='dashboard-signal-matrix'){await keyboard('[data-cell="21"]','ArrowRight');check(await ev("document.activeElement.dataset.cell==='22'"),id+' '+label+' physical heatmap arrow');}
      if(w===390)check(await ev("matchMedia('(prefers-reduced-motion: reduce)').matches&&[...document.querySelectorAll('.ml-dash *')].every(e=>{const s=getComputedStyle(e);return s.animationName==='none'&&s.transitionDuration.split(',').every(v=>parseFloat(v)===0)})"),id+' phone reduced-motion computed styles');
    }
  }
  await viewport(1400,900);await motion('no-preference');await navTo(base+'/');
}
