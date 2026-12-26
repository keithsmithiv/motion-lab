import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Script, runInNewContext } from 'node:vm';
import { effects } from '../components/experiences.mjs';
import { createSource } from './qa-source-helper.mjs';

const studies=effects.slice(0,9),byId=id=>studies.find(e=>e.id===id);
assert.equal(createHash('sha256').update(JSON.stringify(effects.slice(9).map(({css,...other})=>other))).digest('hex'),'e9a30970b77d9f3e6c44465a5faa8b3677a1edfb22b9a113014bf9a030f47223','RC1 independently reviewed widget geometry, markup, schemas and runtime remain byte-identical; RC2 changes targeted foreground CSS only');
assert.equal(createHash('sha256').update(JSON.stringify(effects.slice(9))).digest('hex'),'f56b792934c0ecd2349d35f1c00aebe43993d95ee7b0726dd417069c3051e60a','RC2 widget descriptors including reviewed contrast CSS');
let checks=0;
function check(test,msg){assert.ok(test,msg);checks++;}
for(const descriptor of studies){
  check(Object.keys(descriptor.textSchema).length>3,descriptor.id+' editable authored copy');
  check(Object.keys(descriptor.colorSchema).length>=6,descriptor.id+' real color roles');
  check(Object.keys(descriptor.settingsSchema).length>=1,descriptor.id+' persistent default settings');
  new Script(descriptor.js);checks++;
  for(const key of Object.keys(descriptor.textSchema))check(descriptor.html.includes('data-ml-text="'+key+'"')||descriptor.js.includes("'"+key+"'"),descriptor.id+' copy hook '+key);
  for(const [key,role] of Object.entries(descriptor.colorSchema))check(['base'].includes(key)||descriptor.css.includes(role.token)||descriptor.js.includes(role.token)||descriptor.html.includes(role.token),descriptor.id+' color hook '+key);
  for(const preset of ['mint-light','mint-dark','glacier-light','glacier-dark','graphite','paper','nocturne','coastal','mono']){
    const hostile='</script><img src=x onerror=alert(1)>',text=Object.fromEntries(Object.keys(descriptor.textSchema).map(key=>[key,hostile]));
    const colors=Object.fromEntries(Object.keys(descriptor.colorSchema).map((key,i)=>[key,i%2?'#000000':'#FFFFFF']));
    const source=createSource(descriptor,{preset,accent:'#000000',duration:700,text,colors,settings:{initialProgress:60,initialOpen:true,initialCard:'1',staggerMs:250}});
    check(!source.includes(hostile),descriptor.id+' escaped text payload');
    check(source.includes('globalThis.motionLabConfig='),descriptor.id+' standalone config');
    check(source.includes('--on-accent: #FFFFFF'),descriptor.id+' dark accent readable control');
    for(const [key,role] of Object.entries(descriptor.colorSchema))check(source.includes(role.token+': '+colors[key]+';'),descriptor.id+' actual exported token '+key);
    const script=source.match(/<script>([\s\S]*?)<\/script>/)?.[1];check(!!script,descriptor.id+' script present');new Script(script);checks++;
  }
}

// Small DOM/runtime harness: test actual exported component scripts with an
// opaque configuration object. No WebGL/real rendering is asserted here.
function node(initial={}){
  const n={properties:{},attributes:{},events:{},value:0,hidden:false,textContent:'',children:[],clientHeight:300,clientWidth:500,scrollHeight:40,scrollWidth:100,
    style:{setProperty(k,v){n.properties[k]=String(v);},getPropertyValue(k){return n.properties[k]||'';}},
    setAttribute(k,v){this.attributes[k]=String(v)},getAttribute(k){return this.attributes[k]||''},
    addEventListener(k,v){this.events[k]=v},querySelector(k){return this.children[k]??null},querySelectorAll(){return []},
    replaceChildren(...args){this.textContent=args.map(x=>x.textContent??'').join('')},
    classList:{toggle(){}},getBoundingClientRect(){return{width:640,height:300}}};
  return Object.assign(n,initial);
}
function runtime(id,root,config,css={}){
  const common={'--surface':'#F1F9F6','--base':'#FFFFFF','--ink':'#182D29','--accent':'#23CB91','--duration':'700ms'};
  const tokens={...common,...css},events={},state={};
  const win={addEventListener(k,v){events[k]=v}};
  const doc={querySelector:()=>root,createTextNode:text=>({textContent:text}),createElement:()=>({textContent:'\n'})};
  root.querySelectorAll??=()=>[];
  const context={document:doc,window:win,globalThis:null,matchMedia:()=>({matches:false}),getComputedStyle:()=>({getPropertyValue:k=>tokens[k]??'',fontSize:'36',paddingTop:'42',paddingBottom:'27'}),cancelAnimationFrame(){},requestAnimationFrame(){return 1},performance:{now:()=>0},ResizeObserver:class{constructor(fn){this.fn=fn}observe(){}disconnect(){}},devicePixelRatio:1};
  context.globalThis={motionLabConfig:config};runInNewContext(byId(id).js,context);return {root,events,state};
}
for(const id of ['threshold-curtain','prism-portal']){
  const root=node(),s=node(),a=node(),b=node(),stage=node(),button=node();
  root.children={input:s,button,'.copy-a':a,'.copy-b':b,'.curtain':stage,'.portal-stage':stage,'.exp-stage':stage};
  runtime(id,root,{settings:{initialProgress:60}},{'--scene-a':'#253478','--scene-b':'#F2F2F2','--light-b':'#DDBB99','--scene-copy':'#000000'});
  check(s.value===60,id+' saved timeline applied');check(a.attributes['aria-hidden']==='true'&&b.attributes['aria-hidden']==='false',id+' exact chapter handoff');
  check(stage.properties[id==='threshold-curtain'?'--p':'--r']!==undefined,id+' material transition progress applied');
  check(/^#[0-9a-f]{6}$/i.test(root.properties['--scene-copy-readable']),id+' computed contrast-safe copy');
  for(let p=0;p<=100;p++){s.value=p;s.events.input();check(!(Number(a.style.opacity)>0&&Number(b.style.opacity)>0),id+' no overlapping text at '+p);}
}
{
  const root=node(),input=node(),button=node(),path=node({getPointAtLength:n=>({x:n,y:n}),getTotalLength:()=>100}),bead=node(),chapter=node(),stage=node(),count=node();
  chapter.children={small:node(),strong:node(),span:node()};root.children={input,button,'.trace':path,'.bead':bead,'.chapter':chapter,'.ribbon-progress':count,'.exp-stage':stage};
  runtime('ribbon-story',root,{text:{chapterB:'MY CHAPTER',titleB:'New title',detailB:'Custom detail'},settings:{initialProgress:45}});
  check(input.value===45&&path.style.strokeDashoffset===55,'ribbon start progress and reveal');check(chapter.children.small.textContent==='MY CHAPTER','ribbon custom dynamic chapter');check(chapter.children.strong.textContent==='New title'&&chapter.children.span.textContent==='Custom detail','ribbon custom dynamic copy');
  input.value=100;input.events.input();check(chapter.children.strong.textContent==='Arrive.'&&count.textContent==='03 / 03','ribbon still scrubs to final chapter');
}
{
  const root=node(),input=node(),button=node(),stage=node(),b=node(),small=node();root.children={input,button,'.life-stage':stage,'.life-orb b':b,'.life-orb small':small};
  runtime('request-lifecycle',root,{text:{stage3:'Prepared',stagePrefix:'PHASE'},settings:{initialProgress:60}},{'--life-scene':'#FFFFFF','--life-glow':'#0B1513','--scene-copy':'#FFFFFF'});
  check(b.textContent==='Prepared'&&small.textContent==='PHASE 03 / 04','lifecycle editable generated state');check(stage.properties['--step']==='60%','lifecycle initial progress applied');
  input.value=100;input.events.input();check(b.textContent==='Delivered','lifecycle runtime transitions preserved');
}
{
  const root=node(),button=node(),address=node(),label=node(),reset=node(),stage=node();button.children={span:label};root.children={'.contact-button':button,'.contact-address':address,'[data-close]':reset,'.exp-stage':stage};
  runtime('liquid-contact',root,{text:{cta:'Ask me',revealed:'Now shown'},settings:{initialOpen:true}},{'--contact-scene':'#111111','--contact-copy':'#111111','--accent':'#000000'});
  check(!address.hidden&&label.textContent==='Now shown','contact initial open and custom expanded copy');button.events.click();check(address.hidden&&label.textContent==='Ask me','contact click and custom collapsed copy');
  button.events.click();reset.onclick();check(address.hidden&&button.attributes['aria-expanded']==='false','contact reset semantics preserved');
  check(root.properties['--contact-ink-readable']!=='#111111','contact contrast adjustment applied');
}
{
  const root=node(),g=node(),status=node(),reset=node();const cards=[0,1,2].map(i=>node({children:{b:node({textContent:'Custom '+i}),small:node({textContent:'Details '+i})}}));g.querySelectorAll=()=>cards;root.children={'.focus-grid':g,'.exp-tools span':status,'[data-reset]':reset};
  runtime('focus-cards',root,{text:{prompt:'Choose one'},settings:{initialCard:'1'}},{'--focus-card':'#111111','--focus-card-text':'#111111'});
  check(cards[1].attributes['aria-pressed']==='true'&&status.textContent==='Custom 1: Details 1','focus custom initial card and labels');cards[2].events.click();check(cards[2].attributes['aria-pressed']==='true','focus interactive selection remains');reset.onclick();check(cards.every(c=>c.attributes['aria-pressed']==='false')&&status.textContent==='Choose one','focus custom reset prompt');
}
{
  const root=node(),stage=node(),word=node(),input=node(),button=node();word.children={'[data-ml-text="word"]':node({textContent:'CUSTOM TYPE'})};root.children={'.typeform-stage':stage,'.typeform-word':word,input,button};
  runtime('kinetic-headline',root,{settings:{initialProgress:80}},{'--type-scene':'#FFFFFF','--type-scene-end':'#F0F0F0','--type-letter':'#111111','--type-letter-accent':'#FF0011'});
  check(stage.properties['--depth']==='23px'&&input.value===80,'kinetic persisted initial depth');check(stage.properties['--type-face-mid']!==undefined&&stage.properties['--type-background-a']!==undefined,'kinetic actual letter and scene palette');input.value=20;input.events.input();check(stage.properties['--depth']==='8px','kinetic scrub unchanged');
}
{
  const root=node(),stage=node(),word=node(),button=node();root.children={'.editorial-stage':stage,'.editorial-word':word,button};
  runtime('editorial-float',root,{settings:{staggerMs:250}},{'--type-scene':'#FFFFFF','--type-scene-end':'#F0F0F0','--type-letter':'#444444','--type-letter-accent':'#AE2121'});
  check(stage.properties['--editorial-stagger']==='250ms'&&stage.properties['--editorial-delay']==='500ms','editorial saved stagger applied');check(stage.properties['--type-accent']!==undefined,'editorial actual letter accent');
}
{
  function simulate(wall){
    const root=node(),stage=node(),canvas=node(),input=node(),button=node(),copy=node(),label=node(),pixels=[];
    const ctx={setTransform(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){pixels.push(this.fillStyle)},stroke(){pixels.push(this.strokeStyle)},fillRect(){pixels.push(this.fillStyle)},createRadialGradient(){return {addColorStop:(n,c)=>pixels.push(c)}},createLinearGradient(){return {addColorStop:(n,c)=>pixels.push(c)}}};
    canvas.getContext=()=>ctx;root.children={canvas,input,button,'.tunnel-copy strong':copy,'.tunnel-position':label,'.exp-stage':stage};
    runtime('architectural-tunnel',root,{text:{titleB1:'Custom',titleB2:'vault',canvasLabel:'My custom visual'},settings:{initialProgress:50}},{'--tunnel-wall':wall,'--tunnel-floor':'#394455','--tunnel-stone':'#AAAABB','--tunnel-fog':'#DDDDEE','--tunnel-light':'#99AAFF','--tunnel-shadow':'#222333'});
    check(input.value===50&&copy.textContent==='Custom\nvault'&&canvas.attributes['aria-label']==='My custom visual','tunnel custom dynamic chapter and accessible label');check(label.value==='9.9 m','tunnel actual initial camera distance');return pixels;
  }
  const a=simulate('#FF0000'),b=simulate('#0000FF');check(a.length>100&&b.length===a.length,'tunnel projected geometry draws same primitive count');check(a.some((value,i)=>value!==b[i]),'tunnel material color changes actual canvas draw commands');
}
console.log(`PASS: ${checks} markup, schema, safe standalone export, contrast-token, and configured-runtime checks for nine experiences; four widget descriptors unchanged except reviewed contrast CSS. Actual browser visual QA remains required.`);
