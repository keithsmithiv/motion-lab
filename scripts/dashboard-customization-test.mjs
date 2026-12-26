import assert from 'node:assert/strict';
import vm from 'node:vm';
import {effects,deriveDashboardColors} from '../components/dashboard.mjs';

let count=0;
const equal=(a,b)=>{assert.equal(a,b);count++;};
const ok=(value,message)=>{assert.ok(value,message);count++;};
const byId = Object.fromEntries(effects.map(effect=>[effect.id,effect]));
const ratio=(a,b)=>{
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
    .reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const x=lum(a),y=lum(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
};
const mint={surface:'#F1F9F6',base:'#FFFFFF',ink:'#182D29',muted:'#405E55',accent:'#23CB91',support:'#D58C52'};
const glacier={surface:'#182536',base:'#101723',ink:'#F2F6FF',muted:'#B9CCE2',accent:'#73A8FF',support:'#D58C52'};
let minimum=Infinity;
let seed=1773;
const nextColor=()=> '#'+((seed=(Math.imul(seed,1664525)+1013904223)>>>0)&0xffffff).toString(16).padStart(6,'0');
const samples=[mint,glacier,{...mint,accent:'#ffffff',ink:'#ffffff',muted:'#ffffff',support:'#ffffff'}, {...glacier,accent:'#000000',ink:'#000000',muted:'#000000',support:'#000000'},...Array.from({length:1000},()=>Object.fromEntries(Object.keys(mint).map(k=>[k,nextColor()])))];
for(const sample of samples){
  const colors=deriveDashboardColors(sample);
  for(const fg of ['ink','muted','accent-text','support-text'])for(const bg of ['surface','panel','high','deep']){
    const value=ratio(colors[fg],colors[bg]);minimum=Math.min(minimum,value);ok(value>=4.5,fg+'/'+bg+' '+JSON.stringify(sample));
  }
  for(const [fill,fore] of [['accent','on-accent'],['accent-high','on-accent'],['accent-deep','on-accent'],['support','on-support'],['support-high','on-support'],['support-deep','on-support']])ok(ratio(colors[fill],colors[fore])>=4.5);
}
const a=deriveDashboardColors(mint), b=deriveDashboardColors(glacier);
ok(a.surface!==b.surface);ok(a.ink!==b.ink);ok(a.accent!==b.accent);ok(a.tone3!==b.tone3);
ok(deriveDashboardColors({...mint,accent:'#9420b0'}).accent!==a.accent);
ok(deriveDashboardColors({...mint,support:'#007cab'}).support!==a.support);
ok(deriveDashboardColors({...mint,base:'#a9d2ac'}).panel!==a.panel);
const expected=['dashboard-orbital-ops','dashboard-revenue-prism','dashboard-system-constellation','dashboard-vital-signs','dashboard-signal-matrix','dashboard-release-rail'];
equal(effects.map(e=>e.id).join('|'),expected.join('|'));
for(const e of effects){
  new vm.Script(e.js);
  equal(e.category,'Dashboards');
  for(const key of ['base','surface','ink','muted','support'])ok(e.colorSchema[key]?.token==='--'+key);
  for(const match of e.html.matchAll(/data-ml-text="([^"]+)"/g))ok(Object.hasOwn(e.textSchema,match[1]),e.id+' '+match[1]);
  for(const [key,row] of Object.entries(e.textSchema)){ok(row.initial.length<=row.limit,e.id+' length '+key);ok(!!row.label&&!!row.group);}
  for(const [key,row] of Object.entries(e.settingsSchema)){
    ok(!!row.label,e.id+' setting '+key);
    if(row.type==='number')ok(row.min<=row.initial&&row.initial<=row.max);
    else ok(row.options.some(option=>option.value===row.initial));
  }
  const art=e.css+e.html+e.js;
  for(const role of ['accent','support','surface','ink','muted'])ok(art.includes('var(--dash-'+role+')'),e.id+' '+role);
  ok(e.css.includes('var(--duration,.7s)'),e.id+' duration');
}

class Node {
  constructor(tag='div'){
    this.tag=tag;this.dataset={};this.attrs={};this.children=[];this.listeners={};this.lookup={};this.groups={};this.values={};
    this.style={setProperty:(key,value)=>this.values[key]=String(value)};
    this.classList={toggle:(key,value)=>this.attrs['class:'+key]=Boolean(value)};
    this.textContent='';this.title='';this.className='';
  }
  setAttribute(key,value){this.attrs[key]=String(value);}
  addEventListener(key,handler){this.listeners[key]=handler;}
  emit(key,detail={}){this.listeners[key]?.({preventDefault(){},target:this,...detail});}
  querySelector(selector){
    if(this.lookup[selector])return this.lookup[selector];
    const match=selector.match(/^\[data-cell="(\d+)"\]$/);
    if(match)return this.children.find(n=>String(n.dataset.cell)===match[1]);
    return this.lookup[selector]=new Node;
  }
  querySelectorAll(selector){
    return this.groups[selector] || (selector==='button'?this.children.filter(n=>n.tag==='button'):[]);
  }
  replaceChildren(...nodes){this.children=nodes;this.textContent=nodes.filter(n=>n.tag==='#text').map(n=>n.textContent).join('');}
  append(...nodes){this.children.push(...nodes);}
  closest(){return this;}
  focus(){this.focused=true;}
}
const buttons=(key,values)=>values.map(v=>{const b=new Node('button');b.dataset[key]=v;return b;});
function runtime(id,text,settings,groups={}){
  const root=new Node;
  Object.assign(root.groups,groups);
  const document={querySelector:()=>root,createElement:tag=>new Node(tag),createTextNode:value=>{const n=new Node('#text');n.textContent=String(value);return n;}};
  const context={document,getComputedStyle:()=>({getPropertyValue:key=>mint[key.replace(/^--/,'')]||''}),motionLabConfig:{text,settings}};
  vm.runInNewContext(byId[id].js,context);
  equal(root.values['--dash-surface'],a.surface);
  equal(root.values['--dash-accent'],a.accent);
  return root;
}
const literal='<img src=x onerror=alert(1)>';
{
  const filter=buttons('opsFilter',['All','Running','Review']);
  const root=runtime(expected[0],{task2Title:literal,task2Note:'Changed description',statusReview:'Needs a look'},{initialFilter:'Review',initialTask:'1',load2:20,load4:40},{'[data-ops-filter]':filter});
  equal(root.querySelector('[data-ops-count]').textContent,'02');
  equal(root.querySelector('[data-ops-attention]').textContent,'02');
  equal(root.querySelector('[data-ops-load]').textContent,'30%');
  equal(root.querySelector('[data-ops-title]').textContent,literal);
  equal(root.querySelector('[data-ops-note]').textContent,'Changed description');
  equal(root.querySelector('.ops-foot').textContent,'Needs a look');
  const queue=root.querySelector('.ops-items');
  equal(queue.children[0].children[1].textContent,literal);
  equal(queue.children[0].children[2].textContent,'Needs a look');
  filter[1].emit('click');
  equal(root.querySelector('[data-ops-count]').textContent,'03');
  equal(root.querySelector('[data-ops-title]').textContent,'Index refresh');
  queue.emit('click',{target:queue.children[2]});
  equal(root.querySelector('[data-ops-title]').textContent,'Model evaluation');
}
{
  const periods=buttons('prismPeriod',['Q1','Q2','Q3']);
  // Prime chart axis labels in our DOM double.
  const root=runtime(expected[1],{currency:'€',unit:'K',month1:literal,periodQ1:'Spring'}, {initialPeriod:'Q1',initialMonth:'0',value1:0,value2:50,value3:200,priorTotal:100},{'[data-prism-period]':periods,'.prism-grid span':[new Node,new Node,new Node,new Node]});
  equal(root.querySelector('.prism-total').textContent,'€250K');
  equal(root.querySelector('.prism-readout span').textContent,literal);
  equal(root.querySelector('.prism-readout strong').textContent,'€0K');
  equal(root.querySelector('.prism-change').textContent,'+150% vs prior Q4');
  const bars=root.querySelector('.prism-bars');
  equal(bars.children[0].dataset.zero,'true');
  equal(bars.children[0].values['--h'],'0%');
  equal(bars.children[0].children[0].textContent,literal);
  bars.emit('click',{target:bars.children[1]});
  equal(root.querySelector('.prism-readout strong').textContent,'€50K');
  periods[1].emit('click');
  equal(root.querySelector('.prism-total').textContent,'€284K');
  ok(root.querySelector('.prism-change').textContent.endsWith('Spring'));
}
{
  const nodes=buttons('node',['edge','api','worker','database','events']),links=buttons('link',['edge api','api worker']);
  const root=runtime(expected[2],{edgeTitle:literal,edgeNote:'Changed edge',latencyUnit:'ticks',availabilityLabel:'uptime'}, {initialNode:'edge',edgeLatency:123,edgeAvailability:55.5},{'[data-node]':nodes,'[data-link]':links});
  const box=root.querySelector('.constel-details');
  equal(box.querySelector('h3').textContent,literal);
  equal(box.querySelector('strong').textContent,'123');
  equal(box.querySelector('strong').children[1].textContent,'ticks');
  equal(box.querySelector('.constel-availability').textContent,'55.50% uptime');
  equal(box.querySelector('.constel-meter i').style.width,'55.5%');
  equal(box.querySelector('.constel-note').textContent,'Changed edge');
  equal(nodes[0].attrs['aria-pressed'],'true');
  equal(links[0].attrs['class:active'],true);
  nodes[1].emit('click');
  equal(box.querySelector('h3').textContent,'API gateway');
}
{
  const modes=buttons('load',['Baseline','Peak']),resources=[new Node,new Node,new Node];
  const root=runtime(expected[3],{peakState:literal,peakAdvice:'Sample status',latencyUnit:'ticks'}, {initialMode:'Peak',peakLoad:12,peakCompute:15,peakMemory:20,peakNetwork:25,peakLatency:99},{'[data-load]':modes,'.pulse-resource':resources});
  equal(root.querySelector('.pulse-state').textContent,literal);
  equal(root.querySelector('.pulse-advice').textContent,'Sample status');
  equal(root.querySelector('.pulse-arc').attrs['stroke-dasharray'],'12 100');
  equal(resources[1].querySelector('b').textContent,'20%');
  equal(resources[2].querySelector('.pulse-track i').style.width,'25%');
  equal(root.querySelector('.pulse-latency strong').textContent,'99ticks');
  modes[0].emit('click');
  equal(root.querySelector('.pulse-state').textContent,'HEALTHY');
}
{
  const weeks=buttons('matrixWeek',['0','1']);
  const root=runtime(expected[4],{day3:literal,hour3:'2 PM',measure:'visits'}, {initialWeek:'1',initialCell:22,week0Scale:0,week1Scale:200},{'[data-matrix-week]':weeks});
  const grid=root.querySelector('.matrix-grid');
  equal(grid.querySelectorAll('button').length,42);
  equal(root.querySelector('.matrix-detail strong').textContent,'296');
  equal(root.querySelector('.matrix-detail span').textContent,literal+' · 2 PM');
  equal(grid.querySelectorAll('button')[21].attrs['aria-label'],literal+' 2 PM, 296 visits');
  weeks[0].emit('click');
  equal(root.querySelector('.matrix-total').textContent,'0');
  grid.emit('keydown',{target:grid.querySelectorAll('button')[21],key:'ArrowRight'});
  equal(grid.querySelectorAll('button')[22].focused,true);
}
{
  const steps=buttons('phase',['0','1','2','3','4']);
  const root=runtime(expected[5],{phase2Label:'Quality',phase5Title:literal,blockedLabel:'Waiting',blockedEvidence:'Sample dependency waiting'},{completedGates:1,initialPhase:'4'},{'[data-phase]':steps});
  equal(root.querySelector('[data-release-gates]').textContent,1);
  equal(root.querySelector('.release-callout b').textContent,'Quality');
  equal(steps[0].attrs['class:done'],true);equal(steps[1].attrs['class:current'],true);
  equal(root.querySelector('.release-track').values['--completed-percent'],'25%');
  equal(root.querySelector('.release-detail h3').textContent,literal);
  equal(root.querySelector('.release-evidence strong').textContent,'Waiting');
  steps[0].emit('click');
  equal(root.querySelector('.release-evidence strong').textContent,'Passed');
}
console.log('Dashboard schema, contrast and exported simulated interactions:',count,'PASS; minimum measured text contrast',minimum.toFixed(4)+':1');
