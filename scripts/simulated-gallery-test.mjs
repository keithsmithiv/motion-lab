// Simulated DOM: functional logic, not browser rendering or system clipboard proof.
import assert from 'node:assert/strict';
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};this.style={setProperty:(key,value)=>{this.style[key]=value}};this.classList={toggle:(key,on)=>{this[key]=on}};this.value='';this.textContent='';}
 append(...children){this.children.push(...children);children.forEach(child=>child.parent=this)}
 replaceChildren(...children){this.children=[];this.append(...children)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null} removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,fn){this.listeners[k]=fn}
 querySelectorAll(q){return this.children.filter(c=>q==='.effect-button'&&c.className==='effect-button')}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
 click(){return this.listeners.click?.()}focus(options){globalThis.focused=this;document.activeElement=this;this.focusOptions=options}showModal(){this.open=true}close(){this.open=false;this.listeners.close?.()}scrollIntoView(options){globalThis.scrolled=this;this.scrollOptions=options}select(){}
}
const selectors=new Map();const recipes=['identity','product','systems'].map(key=>{const e=new Element('button');e.dataset.recipe=key;return e;});
globalThis.document={querySelector(key){if(!selectors.has(key))selectors.set(key,new Element(key));return selectors.get(key)},createElement(tag){return new Element(tag)},querySelectorAll(q){return q==='.recipe'?recipes:[]},body:new Element('body')};
Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:async x=>{globalThis.clipboard=x}}}});
let saved,downloadName;URL.createObjectURL=blob=>{saved=blob;return 'blob:fake'};URL.revokeObjectURL=()=>{};
const get=k=>document.querySelector(k);
get('#project-mode').value='existing';
get('#project-type').value='A personal or professional portfolio';
get('#target').value='Responsive desktop and mobile browsers';document.body.dataset.brand='mint';

const {createSource,receiveDefaultsMessage}=await import('../gallery.mjs');
const allCount=(await Promise.all(['interactions','navigation','cinematic','experiences','blender-typography','dashboard','calendars'].map(name=>import('../components/'+name+'.mjs')))).reduce((n,m)=>n+m.effects.length,0);
assert.equal(allCount,41);assert.equal(get('#effect-list').children.length,41);assert.equal(get('#effect-list').children[0].dataset.effect,'toggle-squash');assert.equal(get('#effect-title').textContent,'Tactile toggle');
assert.equal(get('#viewport').children.length,1);assert.equal(get('#viewport').children[0].attrs.sandbox,'allow-scripts');
assert.equal(get('#total-count').textContent,String(allCount));assert.equal(get('#hero-count').textContent,String(allCount));
assert.match(get('#viewport').children[0].srcdoc,/--accent: #23CB91/);
assert.match(get('#viewport').children[0].srcdoc,/--surface: #F1F9F6/);
assert.equal(get('#prompt').disabled,true);assert.equal(get('#nav-count').textContent,'0');assert.equal(get('#to-build').hidden,true);assert.equal(get('#use-collection-mobile').hidden,true);assert.match(get('#settings-note').textContent,/Not saved yet/);
const categories=get('#categories').children;
assert.deepEqual(categories.map(x=>x.dataset.category),['All','Interaction','Navigation','Cinematic 3D','Page Transitions','Storytelling','Typography','Interface Systems','Dashboards','Timers & Focus','Calendars']);
assert.equal(categories[0].attrs['aria-pressed'],'true');assert.equal(categories[1].attrs['aria-pressed'],'false');
await categories[2].click();assert.equal(get('#effect-list').children.length,4);assert.match(get('#effect-title').textContent,/Floating pill/);
await categories[3].click();assert.equal(get('#effect-list').children.length,7);assert.match(get('#effect-title').textContent,/Porcelain Orbit/);
await get('#add-effect').click();assert.equal(get('#nav-count').textContent,'1');assert.equal(get('#prompt').disabled,false);assert.match(get('#prompt-text').value,/components\/sculpture\.mjs/);
const concise=get('#prompt-text').value;assert.match(concise,/Add this Motion Lab effect to my existing project/);assert.ok(concise.split(/\s+/).length>=60&&concise.split(/\s+/).length<=100);assert.match(concise,/actual file access/);assert.match(concise,/avoid unrelated changes/);assert.equal(get('#new-project-type').hidden,true);assert.equal(get('#new-project-target').hidden,true);
get('#project-mode').value='new';get('#project-mode').listeners.change();assert.equal(get('#new-project-type').hidden,false);assert.equal(get('#new-project-target').hidden,false);assert.match(get('#prompt-text').value,/I am building A personal or professional portfolio/);assert.match(get('#prompt-text').value,/Target: Responsive desktop and mobile browsers/);assert.doesNotMatch(get('#prompt-text').value,/skills\/cinematic-ui/);assert.ok(get('#prompt-text').value.length>concise.length);
get('#project-mode').value='existing';get('#project-mode').listeners.change();assert.equal(get('#prompt-text').value,concise);assert.equal(get('#nav-count').textContent,'1');assert.equal(get('#new-project-type').hidden,true);
assert.equal(get('#feedback').dataset.visible,'true');assert.match(get('#feedback-message').textContent,/Saved to my collection/);assert.equal(get('#feedback-view').hidden,false);assert.equal(get('#to-build').hidden,false);assert.equal(get('#use-collection-mobile').hidden,false);assert.equal(get('#mobile-saved-count').textContent,'(1)');assert.match(get('#settings-note').textContent,/update your saved effect/);
get('#feedback-view').listeners.click({preventDefault(){}});assert.equal(get('#feedback').dataset.visible,'false');assert.equal(focused,get('#build-title'));

get('#accent').value='#123456';get('#accent').listeners.input();get('#duration').value='450';get('#duration').listeners.input();assert.match(get('#prompt-text').value,/#123456 · 450 ms/);
await categories[1].click();assert.equal(get('#effect-list').children.length,5);await get('#add-effect').click();assert.equal(get('#nav-count').textContent,'2');assert.match(get('#prompt-text').value,/components\/interactions\.mjs/);assert.match(get('#prompt-text').value,/components\/sculpture\.mjs/);
get('#project-brief').value='Original <studio> & design; no stock template.';get('#project-brief').listeners.input();assert.match(get('#prompt-text').value,/Original <studio> & design/);assert.match(get('#prompt-text').value,/actual file access/);
await get('#prompt').click();assert.equal(clipboard,get('#prompt-text').value);assert.equal(get('#copy-result').hidden,false);assert.match(get('#copy-result').textContent,/Copied. Next: open your own project/);assert.match(get('#prompt').textContent,/Copied/);await get('#download-prompt').click();assert.equal(await saved.text(),clipboard);get('#project-brief').value='New brief';get('#project-brief').listeners.input();assert.equal(get('#copy-result').hidden,true);assert.match(get('#prompt').textContent,/Copy my AI instructions/);
await categories[3].click();assert.equal(get('#accent').value,'#123456');assert.equal(get('#duration').value,'450');
await get('#copy').click();let preview=get('#viewport').children[0].srcdoc;assert.equal(clipboard,preview);assert.match(preview,/#123456/);await get('#download').click();assert.equal(await saved.text(),preview);
await get('#mobile').click();assert.equal(get('#viewport').phone,true);assert.equal(get('#mobile').attrs['aria-pressed'],'true');assert.equal(get('#viewport').children[0].srcdoc,preview);
await get('#desktop').click();assert.equal(get('#viewport').phone,false);await get('#restart').click();assert.equal(get('#viewport').children[0].srcdoc,preview);
await get('#selected-list').children[0].children[1].children[1].click();assert.equal(get('#nav-count').textContent,'1');assert.doesNotMatch(get('#prompt-text').value,/components\/sculpture\.mjs/);
const scrollBeforeRecipe=scrolled;await recipes[2].click();assert.equal(scrolled,scrollBeforeRecipe);assert.equal(get('#feedback-view').hidden,false);assert.equal(get('#nav-count').textContent,'5');assert.match(get('#prompt-text').value,/dashboard-release-rail/);await recipes[2].click();assert.equal(get('#nav-count').textContent,'5');
await get('#clear-effects').click();assert.equal(get('#nav-count').textContent,'0');assert.equal(get('#prompt').disabled,true);assert.equal(get('#prompt-text').value,'');assert.equal(focused,get('#explore-more-effects'));
await categories[0].click();assert.equal(get('#effect-list').children.length,allCount);get('#search').value='no-such-effect';get('#search').listeners.input();assert.equal(get('#copy').disabled,true);assert.match(get('#effect-title').textContent,/No results/);
get('#search').value='toggle';get('#search').listeners.input();assert.equal(get('#effect-list').children.length,1);assert.equal(get('#copy').disabled,false);
get('#preset').value='coastal';get('#preset').listeners.change();assert.match(get('#viewport').children[0].srcdoc,/--surface: #E7EFF7/);await get('#reset-effect').click();assert.match(get('#viewport').children[0].srcdoc,/--surface: #F1F9F6/);
await get('#theme-toggle').click();assert.equal(document.body.light,false);await get('#theme-toggle').click();assert.equal(document.body.light,true);
// Gallery brand and light/dark are independent of selected effect art direction.
const unchangedSource=get('#viewport').children[0].srcdoc;
get('#brand-select').value='glacier';get('#brand-select').listeners.change();assert.equal(document.body.dataset.brand,'glacier');
await get('#theme-toggle').click();assert.equal(document.body.light,false);assert.equal(get('#viewport').children[0].srcdoc,unchangedSource);
get('#brand-select').value='mint';get('#brand-select').listeners.change();await get('#theme-toggle').click();assert.equal(document.body.light,true);assert.equal(get('#viewport').children[0].srcdoc,unchangedSource);
for(const [preset,accent,surface] of [['mint-light','#23CB91','#F1F9F6'],['mint-dark','#5CECB2','#172925'],['glacier-light','#3E7AF7','#F3F7FC'],['glacier-dark','#73A8FF','#182536']]){
 get('#preset').value=preset;get('#preset').listeners.change();assert.match(get('#viewport').children[0].srcdoc,new RegExp('--accent: '+accent));assert.match(get('#viewport').children[0].srcdoc,new RegExp('--surface: '+surface));
}
await get('#reset-effect').click();assert.match(get('#viewport').children[0].srcdoc,/--accent: #23CB91/);
// Responsive tab transitions must not recreate the interactive preview or change a selection.
const initialTabSource=get('#viewport').children[0];
assert.equal(document.body.dataset.workspaceTab,'explore');await get('#show-preview').click();assert.equal(document.body.dataset.workspaceTab,'preview');await get('#show-customize').click();assert.equal(document.body.dataset.workspaceTab,'customize');assert.equal(get('#tab-customize').attrs['aria-selected'],'true');
await get('#back-preview').click();assert.equal(document.body.dataset.workspaceTab,'preview');get('#tab-preview').listeners.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(document.body.dataset.workspaceTab,'customize');assert.equal(get('#viewport').children[0],initialTabSource);
// Simulate the narrow breakpoint after import (without activating hero media).
globalThis.matchMedia=()=>({matches:true});
for(const [button,tab] of [['#show-preview','preview'],['#show-customize','customize'],['#back-preview','preview']]){
 await get(button).click();
 assert.equal(document.body.dataset.workspaceTab,tab);
 assert.equal(scrolled,get('#workspace-tabs'));
 assert.deepEqual(scrolled.scrollOptions,{block:'start',inline:'nearest',behavior:'instant'});
 assert.equal(focused,get('#tab-'+tab));assert.equal(focused.focusOptions.preventScroll,true);
 assert.equal(get('#viewport').children[0],initialTabSource);
}
delete globalThis.matchMedia;

// A hands-on, isolated tutorial: try, adjust, save, generate and copy the same production brief.
assert.equal(get('#guide-dialog').open,undefined);
const realSource=get('#viewport').children[0].srcdoc,realPrompt=get('#prompt-text').value;
await get('#guide-open').click();assert.equal(get('#guide-dialog').open,true);assert.equal(get('#guide-progress').textContent,'STEP 1 OF 5');assert.equal(focused,get('#guide-close'));assert.equal(get('#guide-back').disabled,true);
await get('#guide-next').click();assert.equal(get('#guide-progress').textContent,'STEP 2 OF 5');assert.match(get('#guide-announcement').textContent,/Step 2 of 5\. Try something real/);assert.equal(get('#guide-back').disabled,false);
await get('#guide-toggle').click();assert.equal(get('#guide-toggle').attrs['aria-checked'],'true');
await get('#guide-next').click();assert.equal(get('#guide-panel-1').hidden,false);assert.equal(get('#guide-panel-2').hidden,false);
get('#guide-accent').value='#3e7af7';get('#guide-accent').listeners.input();get('#guide-duration').value='350';get('#guide-duration').listeners.input();assert.equal(get('#guide-duration-value').textContent,'350 ms');
await get('#guide-replay-toggle').click();assert.equal(get('#guide-toggle').attrs['aria-checked'],'false');
await get('#guide-next').click();await get('#guide-save').click();assert.equal(get('#guide-save').attrs['aria-pressed'],'true');assert.match(get('#guide-save-summary').textContent,/#3E7AF7 · 350 ms/);
await get('#guide-next').click();assert.equal(get('#guide-progress').textContent,'STEP 5 OF 5');get('#guide-project').value='Practice <portfolio>';get('#guide-project').listeners.input();await get('#guide-generate').click();assert.match(get('#guide-prompt').value,/Practice <portfolio>/);assert.match(get('#guide-prompt').value,/Add this Motion Lab effect to my existing project/);assert.match(get('#guide-prompt').value,/components\/interactions\.mjs/);assert.match(get('#guide-prompt').value,/#3E7AF7 · 350 ms/);assert.match(get('#guide-prompt').value,/actual file access/);await get('#guide-copy').click();assert.equal(clipboard,get('#guide-prompt').value);
assert.equal(get('#viewport').children[0].srcdoc,realSource);assert.equal(get('#prompt-text').value,realPrompt);assert.equal(get('#nav-count').textContent,'0');
await get('#guide-back').click();assert.equal(get('#guide-progress').textContent,'STEP 4 OF 5');assert.equal(get('#guide-save').attrs['aria-pressed'],'true');
get('#guide-close').focus();get('#guide-dialog').listeners.keydown({key:'Tab',shiftKey:true,preventDefault(){}});assert.equal(focused,get('#guide-next'));get('#guide-dialog').listeners.keydown({key:'Tab',shiftKey:false,preventDefault(){}});assert.equal(focused,get('#guide-close'));
get('#guide-dialog').listeners.cancel({preventDefault(){}});assert.equal(get('#guide-dialog').open,false);assert.equal(focused,get('#guide-open'));
await get('#guide-open-hero').click();assert.equal(get('#guide-progress').textContent,'STEP 1 OF 5');assert.equal(get('#guide-save').attrs['aria-pressed'],'false');assert.equal(get('#guide-prompt').value,'');
for(let i=0;i<5;i++)await get('#guide-next').click();assert.equal(get('#guide-dialog').open,false);assert.equal(focused,get('#gallery-title'));assert.equal(document.body.dataset.workspaceTab,'explore');
await get('#guide-open-workspace').click();await get('#guide-skip').click();assert.equal(get('#guide-dialog').open,false);assert.equal(focused,get('#guide-open-workspace'));
console.log('PASS: five-step hands-on tutorial, real practice switch/settings/save, production brief generator and clipboard, preserved real collection, replay/reset, atomic step announcements, Escape, cyclic Tab and focus restoration.');
// Typography fields are effect-specific, bounded, safely serialized, saved and exact-exported.
await categories[6].click();
assert.equal(get('#effect-title').textContent,'Editorial Entrance');
assert.equal(get('#typography-fields').hidden,false);
assert.equal(get('#text-line1').value,'Make the');assert.equal(get('#text-line2').value,'ordinary');assert.equal(get('#text-line3').value,'remarkable.');assert.equal(get('#text-word').disabled,true);
const customLine='<b>My & story</b>';
get('#text-line1').value=customLine;get('#text-line1').listeners.input();
get('#text-line2').value='Design';get('#text-line2').listeners.input();
get('#text-line3').value='x'.repeat(30);get('#text-line3').listeners.input();assert.equal(get('#text-line3').value.length,24);
await get('#add-effect').click();assert.match(get('#prompt-text').value,/line1: "<b>My & story<\/b>"/);assert.match(get('#prompt-text').value,/line2: "Design"/);
await get('#copy').click();const typedSource=get('#viewport').children[0].srcdoc;assert.equal(clipboard,typedSource);assert.doesNotMatch(typedSource,/<b>My & story<\/b>/);
const embedded=typedSource.match(/const values=(\{[^;]+\});document.querySelectorAll/);
assert.equal(JSON.parse(embedded[1]).line1,customLine);assert.equal(JSON.parse(embedded[1]).line3.length,24);
assert.match(typedSource,/node\.textContent=values\[key\]/);
await get('#download').click();assert.equal(await saved.text(),typedSource);
await get('#effect-list').children.find(row=>row.dataset.effect==='kinetic-headline').click();
assert.equal(get('#text-line1').disabled,true);assert.equal(get('#text-word').disabled,false);assert.equal(get('#text-word').value,'FORM.');
get('#text-word').value='UNIQUE & NEW';get('#text-word').listeners.input();await get('#add-effect').click();
assert.match(get('#prompt-text').value,/word: "UNIQUE & NEW"/);await get('#copy').click();assert.equal(JSON.parse(get('#viewport').children[0].srcdoc.match(/const values=(\{[^;]+\});document.querySelectorAll/)[1]).word,'UNIQUE & NEW');
await get('#effect-list').children.find(row=>row.dataset.effect==='editorial-float').click();assert.equal(get('#text-line1').value,customLine);
await get('#reset-effect').click();assert.equal(get('#text-line1').value,'Make the');assert.doesNotMatch(get('#prompt-text').value,/line1: "Make the"/);assert.match(get('#prompt-text').value,/Use source defaults except listed overrides/);assert.equal(JSON.parse(get('#viewport').children[0].srcdoc.match(/const values=(\{[^;]+\});document.querySelectorAll/)[1]).line1,'Make the');
await get('#clear-effects').click();
await categories[8].click();assert.equal(get('#dashboard-note').hidden,false);assert.equal(get('#typography-fields').hidden,true);
await categories[1].click();assert.equal(get('#dashboard-note').hidden,true);
await categories[9].click();assert.deepEqual(get('#effect-list').children.map(x=>x.dataset.effect),['hourglass-timer','orbital-timer','breathe-stress-ball']);assert.equal(get('#duration').disabled,true);assert.equal(get('#accent').disabled,false);
await categories[10].click();assert.deepEqual(get('#effect-list').children.map(x=>x.dataset.effect),['calendar-dimensional-month','calendar-spatial-week']);assert.equal(get('#duration').disabled,false);assert.equal(get('#accent').disabled,false);
console.log('PASS: editable Editorial and Kinetic text, caps, safe JSON/textContent injection, exact copy/download, cross-effect saved text and reset, saved toast link, dashboard guidance.');
// Capability contract: disabled controls, truthful summaries and exact exports.
const originalTiming=new Set(['eclipse-chapters','liquid-grain','hourglass-timer','orbital-timer','breathe-stress-ball']);
const fixedArtwork=new Set();
await categories[0].click();
for(const button of [...get('#effect-list').children]){
  const id=button.dataset.effect;await get('#effect-list').children.find(row=>row.dataset.effect===id).click();
  assert.equal(get('#duration').disabled,originalTiming.has(id),id+' duration');
  assert.equal(get('#accent').disabled,false,id+' accent');
  assert.equal(get('#palette-label').textContent,fixedArtwork.has(id)?'Canvas palette':'Color palette',id+' palette');
  if(originalTiming.has(id)){assert.equal(get('#duration-value').textContent,'Original');assert.match(get('#settings-note').textContent,/original timing|own controls for timing/);}
  if(fixedArtwork.has(id))assert.match(get('#settings-note').textContent,/Canvas colors change/);
  await get('#add-effect').click();
  const line=get('#prompt-text').value.split('\n').find(line=>line.includes('(ID: '+id+')'));
  const card=get('#selected-list').children.find(row=>row.dataset.selectedEffect===id).children[0].children[1].textContent;
  if(originalTiming.has(id)){assert.match(line,/original timing/);assert.match(card,/original timing/);assert.doesNotMatch(line,/\d+ ms/);assert.doesNotMatch(card,/\d+ ms/);}
  else assert.match(line,/700 ms/);
  if(fixedArtwork.has(id)){assert.match(line,/canvas palette \(original artwork\)/);assert.match(card,/canvas palette/);}
  const source=get('#viewport').children[0].srcdoc;
  await get('#copy').click();assert.equal(clipboard,source);await get('#download').click();assert.equal(await saved.text(),source);
  await get('#selected-list').children[0].children[1].children[1].click();assert.equal(get('#nav-count').textContent,'0');assert.equal(focused,get('#explore-more-effects'));
}
console.log('PASS: all 41 capability flags and exact effect exports, five original-timing effects, all 41 palettes editable, all accents editable, saved summary and prompt omit unsupported values, last-item focus fallback.');
// Shared preview colors never mutate earlier saved configurations.
await categories[0].click();const choose=async id=>get('#effect-list').children.find(row=>row.dataset.effect===id).click();
await choose('toggle-squash');assert.equal(get('#keep-palette').attrs['aria-checked'],'false');await get('#add-effect').click();const originalSaved=get('#prompt-text').value;
await choose('button-to-progress');get('#preset').value='glacier-dark';get('#preset').listeners.change();get('#accent').value='#456789';get('#accent').listeners.input();await get('#keep-palette').click();assert.equal(get('#keep-palette').attrs['aria-checked'],'true');
await choose('editorial-float');assert.equal(get('#preset').value,'glacier-dark');assert.equal(get('#accent').value,'#456789');assert.equal(get('#duration').value,'700');get('#text-line1').value='Custom words';get('#text-line1').listeners.input();get('#duration').value='900';get('#duration').listeners.input();
await choose('dashboard-vital-signs');assert.equal(get('#preset').value,'glacier-dark');assert.equal(get('#accent').disabled,false);assert.equal(get('#accent').value,'#456789');
await choose('kinetic-headline');assert.equal(get('#accent').value,'#456789');assert.equal(get('#duration').value,'700');assert.equal(get('#text-word').value,'FORM.');await get('#add-effect').click();
const savedBoth=get('#prompt-text').value;assert.match(savedBoth,/#456789/);assert.match(savedBoth,/toggle-squash.*#23CB91/);
await choose('toggle-squash');assert.equal(get('#preset').value,'mint-light');assert.equal(get('#accent').value,'#23CB91');assert.match(get('#settings-note').textContent,/only this saved effect/);assert.equal(get('#prompt-text').value,savedBoth);
await choose('editorial-float');get('#text-line1').value='Keep these words';get('#text-line1').listeners.input();get('#duration').value='900';get('#duration').listeners.input();await get('#restore-palettes').click();assert.equal(get('#keep-palette').attrs['aria-checked'],'false');assert.equal(get('#preset').value,'mint-light');assert.equal(get('#accent').value,'#23CB91');assert.equal(get('#duration').value,'900');assert.equal(get('#text-line1').value,'Keep these words');assert.equal(get('#prompt-text').value,savedBoth);
await choose('kinetic-headline');assert.equal(get('#preset').value,'glacier-dark');assert.equal(get('#accent').value,'#456789');await get('#restore-palettes').click();assert.equal(get('#prompt-text').value,savedBoth);assert.equal(get('#preset').value,'glacier-dark');
await choose('button-to-progress');assert.equal(get('#preset').value,'mint-light');assert.equal(get('#accent').value,'#23CB91');await get('#keep-palette').click();get('#preset').value='nocturne';get('#preset').listeners.change();get('#accent').value='#abcdef';get('#accent').listeners.input();await choose('editorial-float');assert.equal(get('#preset').value,'nocturne');assert.equal(get('#accent').value,'#ABCDEF');await get('#keep-palette').click();await choose('button-to-progress');assert.equal(get('#preset').value,'mint-light');assert.equal(get('#prompt-text').value,savedBoth);await get('#clear-effects').click();
console.log('PASS: optional shared palette color/accent across unsaved effects, dashboard recoloring preserves shared preference, saved choices unchanged, independent duration/words, restore and toggle-off, exact saved brief.');
// Generic schema normalization and script-safe config test, synthetic descriptor is test-only.
const mockSchema={id:'schema-fixture',title:'Fixture',html:'<p data-ml-text="headline"></p>',css:'',js:'',textSchema:{headline:{initial:'Hello',limit:35,label:'Headline'}},colorSchema:{base:{initial:'base',token:'--base',label:'Background'},surface:{initial:'surface',token:'--surface',label:'Surface'},material:{initial:'accent',token:'--ml-material',label:'Material'},invalid:{initial:'#123456',token:'--bad; color:red',label:'Invalid token'}},settingsSchema:{size:{type:'number',initial:10,min:5,max:20,step:5,label:'Size'},style:{type:'select',initial:'a',options:[{value:'a',label:'A'},{value:'b',label:'B'}]},enabled:{type:'toggle',initial:false}}};
const hostile='</script><b> & Unicode ✨';
const source=createSource(mockSchema,{preset:'glacier-dark',accent:'#456789',duration:800,text:{headline:hostile,unknown:'x'},colors:{surface:'#123456',unknown:'#999999'},settings:{size:999,style:'unapproved',enabled:true,unknown:'x'}});
const injected=source.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/);
assert.ok(injected);const cfg=JSON.parse(injected[1]);assert.deepEqual(cfg.text,{headline:hostile});assert.deepEqual(cfg.colors,{base:'#101723',surface:'#123456',material:'#456789',invalid:'#123456'});assert.deepEqual(cfg.settings,{size:20,style:'a',enabled:true});assert.doesNotMatch(source,/<\/script><b>/);assert.doesNotMatch(source,/--bad; color:red:/);assert.match(source,/--surface: #123456/);assert.match(source,/background:var\(--base,var\(--surface\)\)/);assert.match(source,/--on-accent: #FFFFFF/);const extreme=createSource({...mockSchema,colorSchema:{surface:{initial:'#FFFFFF',token:'--surface'},ink:{initial:'#FFFFFF',token:'--ink'}}},{preset:'mint-light',accent:'#FFFFFF',colors:{surface:'#FFFFFF',ink:'#FFFFFF'}});assert.match(extreme,/--on-accent: #000000/);assert.match(extreme,/--readable-ink: #000000/);assert.match(extreme,/--focus-ring: #000000/);new Function(source.slice(source.indexOf('<script>')+8,source.lastIndexOf('</script>')));
const realType=await import('../components/blender-typography.mjs'),glyphIds=['blender-cinematic-assembly','blender-chrome-sweep','blender-glass-sculpture','blender-rolling-reveal'];
assert.deepEqual(realType.effects.map(x=>x.id),glyphIds);
await categories[6].click();assert.equal(get('#effect-list').children.length,6);
for(const id of glyphIds){
 await choose(id);assert.equal(get('#text-word').disabled,false);assert.equal(get('#glyph-note').hidden,false);get('#text-word').value='CRAFT & ✨';get('#text-word').listeners.input();await get('#add-effect').click();
 assert.match(get('#prompt-text').value,/components\/blender-typography\.mjs/);assert.match(get('#prompt-text').value,/word: "CRAFT & ✨"/);
 await get('#copy').click();const exact=get('#viewport').children[0].srcdoc;assert.equal(clipboard,exact);assert.equal((exact.match(/window\.__motionLabGlyphKit=/g)||[]).length,1);await get('#download').click();assert.equal(await saved.text(),exact);
}
await get('#clear-effects').click();await categories[0].click();await choose('toggle-squash');assert.doesNotMatch(get('#viewport').children[0].srcdoc,/window\.__motionLabGlyphKit=/);assert.equal(get('#glyph-note').hidden,true);
console.log('PASS: safe declarative copy/color/number/select/toggle normalization; four editable Blender typography descriptors use shared kit only in their exact exports.');
// Exercise actual declared fields and exact selected settings across integrated components.
const schemaModules=await Promise.all(['interactions','navigation','cinematic','experiences','blender-typography','dashboard','calendars'].map(name=>import('../components/'+name+'.mjs')));
const mapped=schemaModules.flatMap(m=>m.effects).filter(e=>e.textSchema||e.colorSchema||e.settingsSchema);
for(const effect of mapped){
 await categories[0].click();await choose(effect.id);
 const extra=Object.entries(effect.textSchema||{}).filter(([key])=>!['line1','line2','line3','word'].includes(key));
 if(extra.length){
  assert.equal(get('#advanced-copy').hidden,false);
  const [key,rule]=extra[0],row=get('#advanced-copy-fields').children.find(x=>x.dataset.customField==='text:'+key);
  assert.ok(row,effect.id+' actual copy field');const field=row.children.at(-1);field.value='Q<&>';field.listeners.input();
 }
 const colors=Object.entries(effect.colorSchema||{});
 if(colors.length){
  assert.equal(get('#advanced-colors').hidden,false);const [key]=colors[0],row=get('#advanced-color-fields').children.find(x=>x.dataset.customField==='colors:'+key);assert.ok(row);const field=row.children.at(-1);field.value='#345678';field.listeners.input();
 }
 const behavior=Object.entries(effect.settingsSchema||{}).filter(([,r])=>['number','select','toggle'].includes(r.type));
 if(behavior.length){
  assert.equal(get('#advanced-behavior').hidden,false);const [key,rule]=behavior[0],row=get('#advanced-behavior-fields').children.find(x=>x.dataset.customField==='settings:'+key);assert.ok(row);const field=row.children.at(-1);if(rule.type==='toggle')field.checked=!field.checked;else if(rule.type==='number')field.value=String(rule.max??100);else if(rule.options.length>1)field.value=String(field.value==='0'?1:0);field.listeners.change();
 }
 await get('#add-effect').click();await get('#copy').click();const exact=get('#viewport').children[0].srcdoc;
 const raw=exact.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/);assert.ok(raw,effect.id+' runtime config');
 const cfg=JSON.parse(raw[1]);if(extra.length)assert.equal(cfg.text[extra[0][0]],'Q<&>'.slice(0,extra[0][1].limit||120));if(colors.length)assert.equal(cfg.colors[colors[0][0]],'#345678');
 assert.ok(get('#prompt-text').value.includes('(ID: '+effect.id+')'));await get('#download').click();assert.equal(await saved.text(),exact);
 await choose(effect.id==='toggle-squash'?'button-to-progress':'toggle-squash');await choose(effect.id);await get('#copy').click();assert.equal(clipboard,exact,effect.id+' saved config reconstructs exact export');await get('#clear-effects').click();
}
console.log('PASS: actual descriptor-backed advanced fields save, export and restore exact configured values across '+mapped.length+' declared studies.');
// Durable preview bridge rejects foreign/stale/invalid messages and never recreates current runtime.
await categories[0].click();await choose('ceramic-knot');await get('#add-effect').click();
const liveFrame=get('#viewport').children[0],ownWindow={};liveFrame.contentWindow=ownWindow;
const bridge=(source,effectId,settings,version=1)=>receiveDefaultsMessage({source,data:{type:'motion-lab:defaults',version,effectId,patch:{settings}}});
const bridgeBefore=get('#prompt-text').value;
assert.equal(bridge({},'ceramic-knot',{finish:'2'}),false);
assert.equal(bridge(ownWindow,'silk-ribbon',{finish:'2'}),false);
assert.equal(bridge(ownWindow,'ceramic-knot',{finish:'2'},99),false);
assert.equal(bridge(ownWindow,'ceramic-knot',{finish:'2',elapsed:500}),false);
assert.equal(bridge(ownWindow,'ceramic-knot',{finish:'99'}),false);
assert.equal(get('#prompt-text').value,bridgeBefore);
assert.equal(bridge(ownWindow,'ceramic-knot',{finish:'2'}),true);
assert.equal(get('#viewport').children[0],liveFrame);assert.match(get('#prompt-text').value,/setting finish: "2"/);
await get('#copy').click();const updatedSource=clipboard,updatedConfig=JSON.parse(updatedSource.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/)[1]);assert.equal(updatedConfig.settings.finish,'2');assert.match(updatedSource,/motionLabUpdateDefaults/);
await get('#download').click();assert.equal(await saved.text(),updatedSource);
await choose('toggle-squash');assert.equal(bridge(ownWindow,'ceramic-knot',{finish:'1'}),false);await choose('ceramic-knot');await get('#copy').click();assert.equal(clipboard,updatedSource);await get('#clear-effects').click();
console.log('PASS: active-frame durable defaults bridge validates version/ID, rejects foreign/unknown/invalid values, keeps live runtime while regenerating exact future exports.');
// Required authored copy and extreme foreground/surface safety: preserve raw color choices, never blank essential labels.
const contrastFixture={id:'contrast-fixture',title:'Fixture',html:'<button data-ml-text="action">Play</button>',css:'',js:'',textSchema:{action:{initial:'Play',limit:30,label:'Action'},optional:{initial:'Optional',limit:30,label:'Optional',optional:true}},colorSchema:{surface:{initial:'surface',token:'--surface'},ink:{initial:'ink',token:'--ink'},muted:{initial:'muted',token:'--muted'},scene:{initial:'#000000',token:'--studio-surface'}}};
for(const same of ['#FFFFFF','#000000']){
 const expected=same==='#FFFFFF'?'#000000':'#FFFFFF';
 const standalone=createSource(contrastFixture,{preset:'mint-light',accent:same,text:{action:'  ',optional:''},colors:{surface:same,ink:same,muted:same,scene:same}});
 const config=JSON.parse(standalone.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/)[1]);
 assert.equal(config.text.action,'Play');assert.equal(config.text.optional,'');assert.equal(config.colors.ink,same);assert.equal(config.colors.muted,same);
 for(const token of ['readable-ink','readable-muted','focus-ring','on-accent','readable-on-studio-surface'])assert.ok(standalone.includes('--'+token+': '+expected),token+' same-color contrast');
}
for(const id of ['hold-to-confirm','button-to-progress','nav-floating-pill','nav-slide-over','liquid-contact','hourglass-timer','breathe-stress-ball','blender-cinematic-assembly']){
 const effect=schemaModules.flatMap(m=>m.effects).find(e=>e.id===id);
 const blank=Object.fromEntries(Object.keys(effect.textSchema).map(key=>[key,'   ']));
 const cfg=JSON.parse(createSource(effect,{text:blank}).match(/globalThis\.motionLabConfig=(\{[^\n]+\});/)[1]);
 for(const [key,rule] of Object.entries(effect.textSchema))if(rule.optional!==true)assert.equal(cfg.text[key],rule.initial,id+' essential default '+key);
}
await categories[0].click();await choose('hold-to-confirm');
const required=get('#advanced-copy-fields').children[0].children.at(-1);required.focus();required.value='';required.listeners.input();assert.equal(required.value,'');await get('#copy').click();
const blankExport=JSON.parse(clipboard.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/)[1]);assert.ok(Object.values(blankExport.text).every(v=>v.trim().length));required.listeners.blur();assert.ok(required.value.trim());
const cappedBlank=createSource(contrastFixture,{text:{action:' '.repeat(30)+'X'}});
assert.equal(JSON.parse(cappedBlank.match(/globalThis\.motionLabConfig=(\{[^\n]+\});/)[1]).text.action,'Play');
console.log('PASS: required blank/whitespace copy fallback keeps actual controls named, active empty draft remains editable until blur, and same-color ink/muted/accent/scene preserve raw tokens while functional text tokens are legible.');
// Cinematic media playback and reduced motion require real browser QA.
console.log('PASS: context-aware Use my collection links, visible instructions, persistent actual copy feedback reset on edits, and recipe adds without jumping.');
console.log('PASS: 41 effects, bright default, collection filters, search, empty states, single sandboxed iframe, cross-category saved settings, remove/clear, recipe idempotence, exact source paths, project brief, matching prompt clipboard/download, exact HTML export, preview viewport, replay, reset, theme; cinematic playback reserved for real browser.');
for(const module of ['interactions','navigation','cinematic','experiences','blender-typography','dashboard','calendars']){
 const {effects}=await import('../components/'+module+'.mjs');for(const effect of effects){const html=createSource(effect,{preset:'nocturne',accent:'#abcdef',duration:850});assert.match(html,/--accent: #ABCDEF/);assert.match(html,originalTiming.has(effect.id)?/--duration: 700ms/:/--duration: 850ms/);assert.match(html,/<meta http-equiv="Content-Security-Policy"/);new Function(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))}
}
console.log('PASS: all 41 standalone templates contain settings, network isolation policy and compilable scripts.');
process.exit(0);
