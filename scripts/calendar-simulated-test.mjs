import assert from 'node:assert/strict';
import vm from 'node:vm';
import {effects,calendarMath} from '../components/calendars.mjs';
import {calendarArtwork} from '../components/generated/calendar-media.mjs';

let checks=0;
const eq=(actual,expected)=>{assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected);checks++;};
const ok=(value,message)=>{assert.ok(value,message);checks++;};
const m=calendarMath();
for(const [year,days] of [[1900,28],[1904,29],[1999,28],[2000,29],[2027,28],[2028,29],[2100,28]]){
  eq(m.daysInMonth(year,2),days);
  eq(m.normalize(year,2,31),{year,month:2,day:days});
}
eq(m.shiftMonth({year:2028,month:1,day:31},1),{year:2028,month:2,day:29});
eq(m.shiftMonth({year:2027,month:12,day:31},1),{year:2028,month:1,day:31});
eq(m.shiftMonth({year:2027,month:1,day:31},-1),{year:2026,month:12,day:31});
eq(m.shiftDays({year:2028,month:2,day:28},2),{year:2028,month:3,day:1});
eq(m.shiftDays({year:1900,month:1,day:1},-50),{year:1900,month:1,day:1});
eq(m.shiftDays({year:2100,month:12,day:31},50),{year:2100,month:12,day:31});
eq(m.normalize(NaN,Infinity,-20),{year:2027,month:1,day:1});
eq(m.normalize(3000,99,100),{year:2100,month:12,day:31});
eq(m.normalize('',0.1,2.9),{year:2027,month:1,day:3});
eq(m.key(m.startOfWeek({year:2027,month:1,day:12},'monday')),'2027-01-11');
eq(m.key(m.startOfWeek({year:2027,month:1,day:12},'sunday')),'2027-01-10');
eq(m.weekGrid({year:2027,month:1,day:1},'monday').map(m.key),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
for(let year=1900;year<=2100;year++)for(let month=1;month<=12;month++)for(const weekStart of ['monday','sunday']){
  const date={year,month,day:1},grid=m.monthGrid(date,weekStart);
  eq(grid.length,42);eq(m.weekday(grid[0]),weekStart==='monday'?1:0);
  eq(grid.filter(value=>m.sameMonth(value,date)).length,m.daysInMonth(year,month));
  ok(grid.every((value,i)=>i===0||m.stamp(value)-m.stamp(grid[i-1])===86400000));
}
const sample=[{id:'a',day:31,hour:10,minute:0},{id:'b',day:29,hour:8,minute:30}];
eq(m.monthEvents({year:2028,month:2,day:29},{year:2028,month:2,day:1},sample,false).map(e=>e.id),['b','a']);
eq(m.monthEvents({year:2028,month:2,day:29},{year:2028,month:1,day:1},sample,false),[]);
eq(m.monthEvents({year:2028,month:2,day:29},{year:2028,month:1,day:1},sample,true).map(e=>e.id),['b','a']);
eq(m.time(3,5),'03:05');
eq(m.weekEvents({year:2027,month:1,day:12},{year:2027,month:1,day:12},[{id:1,day:2,hour:9,minute:0}],false,'monday').map(e=>e.id),[1]);
eq(m.weekEvents({year:2027,month:1,day:19},{year:2027,month:1,day:12},[{id:1,day:2}],false,'monday'),[]);
eq(m.weekEvents({year:2027,month:1,day:19},{year:2027,month:1,day:12},[{id:1,day:2}],true,'monday').map(e=>e.id),[1]);

// Execute the descriptor's exact serialized runtime in a minimal DOM mock.
// This checks live event handlers and emitted durable defaults, not rendering.
const nameFor=value=>value.replace(/-([a-z])/g,(_,x)=>x.toUpperCase());
let focused;
class Node{
  constructor(tag='div'){
    this.tag=tag;this.dataset={};this.attributes={};this.children=[];this.listeners={};this.static={};this.groups={};this.textContent='';this.isConnected=true;
    this.style={setProperty:(k,v)=>{this.style[k]=String(v);}};this.tabIndex=0;this.hidden=false;this.disabled=false;
  }
  setAttribute(key,value){this.attributes[key]=String(value);}
  addEventListener(key,fn){this.listeners[key]=fn;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  focus(){focused=this;}
  emit(key,properties={}){const e={target:this,preventDefault(){this.prevented=true;},...properties};this.listeners[key]?.(e);return e;}
  matches(selector){
    const match=selector.match(/^\[data-([\w-]+)(?:="([^"]+)")?\]$/);
    if(!match)return false;const k=nameFor(match[1]);
    return Object.hasOwn(this.dataset,k)&&(match[2]===undefined||String(this.dataset[k])===match[2]);
  }
  closest(selector){return this.matches(selector)?this:null;}
  querySelectorAll(selector){
    if(this.groups[selector])return this.groups[selector];
    return this.children.flatMap(node=>[...(node.matches(selector)?[node]:[]),...node.querySelectorAll(selector)]);
  }
  querySelector(selector){return this.static[selector]||this.querySelectorAll(selector)[0]||null;}
}
function setup(id,settings={},text={}){
  const effect=effects.find(item=>item.id===id),root=new Node,updates=[];
  const month=id==='calendar-dimensional-month';
  const selectors=month
    ?['[data-calendar-grid]','[data-calendar-events]','[data-calendar-event-detail]','[data-calendar-repeat]','[data-calendar-event-title]','[data-calendar-event-note]','[data-calendar-selected]','[data-calendar-count]','[data-calendar-empty]','[data-calendar-title]','[data-calendar-prev]','[data-calendar-next]','[data-calendar-reset]']
    :['[data-week-days]','[data-week-events]','[data-week-event-detail]','[data-week-repeat]','.week-filters','[data-week-event-title]','[data-week-event-note]','[data-week-event-time]','[data-week-selected]','[data-week-count]','[data-week-empty]','[data-week-title]','[data-week-prev]','[data-week-next]','[data-week-reset]'];
  for(const selector of selectors)root.static[selector]=new Node;
  const controls=(key,values)=>values.map(value=>{const b=new Node('button');b.dataset[key]=value;return b;});
  if(month)root.groups['[data-calendar-week-start]']=controls('calendarWeekStart',['monday','sunday']);
  else{
    root.groups['[data-week-start]']=controls('weekStart',['monday','sunday']);
    root.groups['[data-week-filter]']=controls('weekFilter',['all','focus','shared']);
  }
  // Match original role colors to avoid running asynchronous image decode here.
  const art=calendarArtwork[month?'month':'week'];
  const context={
    document:{querySelector:()=>root,createElement:tag=>new Node(tag)},
    getComputedStyle:()=>({getPropertyValue:key=>({'--surface':'#F1F9F6','--base':'#FFFFFF','--ink':'#182D29','--muted':'#405E55','--accent':'#23CB91','--support':'#D58C52'})[key]||''}),
    motionLabConfig:{settings,text,colors:{artTint:art.original[0],artSurface:art.original[1],artMetal:art.original[2]}},
    motionLabUpdateDefaults:patch=>updates.push(JSON.parse(JSON.stringify(patch)))
  };
  vm.runInNewContext(effect.js,context);
  return {root,updates,get:selector=>root.querySelector(selector),group:selector=>root.querySelectorAll(selector)};
}
{
  const r=setup('calendar-dimensional-month',{year:2028,month:'2',day:31,event1Day:31,event1Hour:7,event1Minute:5,event1Duration:25},{event1Title:'<b>Literal</b>',event1Note:'Custom note',month2:'Custom February'});
  eq(r.get('[data-calendar-title]').textContent,'Custom February 2028');
  eq(r.get('[data-calendar-grid]').querySelectorAll('[data-calendar-date]').length,42);
  const grid=r.get('[data-calendar-grid]'),selected=grid.querySelector('[data-calendar-date="2028-02-29"]');
  eq(selected.attributes['aria-pressed'],'true');eq(selected.tabIndex,0);
  eq(r.get('[data-calendar-event-title]').textContent,'<b>Literal</b>');
  eq(r.get('[data-calendar-event-note]').textContent,'Custom note');
  eq(r.get('[data-calendar-events]').children[0].children[0].children[1].textContent,'07:05 · 25 min · primary');
  eq(grid.emit('keydown',{target:selected,key:'ArrowRight'}).prevented,true);
  eq(r.get('[data-calendar-title]').textContent,'March 2028');
  eq(focused.dataset.calendarDate,'2028-03-01');
  eq(r.get('[data-calendar-empty]').hidden,false);
  r.get('[data-calendar-reset]').emit('click');eq(r.get('[data-calendar-title]').textContent,'Custom February 2028');
  r.group('[data-calendar-week-start]')[1].emit('click');eq(r.updates.at(-1),{settings:{weekStart:'sunday'}});
  eq(grid.querySelectorAll('[data-calendar-date]')[0].dataset.calendarDate,'2028-01-30');
  r.get('[data-calendar-next]').emit('click');eq(r.get('[data-calendar-title]').textContent,'March 2028');
  r.get('[data-calendar-prev]').emit('click');eq(r.get('[data-calendar-title]').textContent,'Custom February 2028');
}
{
  const r=setup('calendar-dimensional-month',{year:1900,month:'1',day:1});
  eq(r.get('[data-calendar-prev]').disabled,true);
  eq(r.get('[data-calendar-grid]').querySelectorAll('[data-calendar-date]').filter(b=>b.tabIndex===0).length,1);
}
{
  const r=setup('calendar-dimensional-month',{year:2100,month:'12',day:31,weekStart:'sunday'});
  eq(r.get('[data-calendar-next]').disabled,true);
  ok(r.get('[data-calendar-grid]').querySelectorAll('[data-calendar-date]').some(b=>b.disabled));
}
{
  const r=setup('calendar-spatial-week',{year:2027,month:'1',day:12,event2Hour:13,event2Minute:15,event2Duration:75},{event2Title:'<b>Focus example</b>',event2Note:'Literal note',focus:'Solo'});
  eq(r.get('[data-week-title]').textContent,'January 11 – 17, 2027');
  const days=r.get('[data-week-days]'),day=days.querySelector('[data-week-date="2027-01-12"]');
  eq(days.querySelectorAll('[data-week-date]').length,7);
  eq(day.attributes['aria-pressed'],'true');eq(day.tabIndex,0);
  eq(r.get('[data-week-count]').textContent,'2 events');
  eq(r.get('[data-week-event-title]').textContent,'<b>Focus example</b>');
  eq(r.get('[data-week-event-time]').textContent,'13:15 · 75 min · Solo');
  r.group('[data-week-filter]')[2].emit('click');eq(r.get('[data-week-count]').textContent,'1 event');
  eq(r.get('[data-week-event-title]').textContent,'Concept exchange');
  eq(r.updates.at(-1),{settings:{initialFilter:'shared'}});
  r.group('[data-week-filter]')[1].emit('click');eq(r.get('[data-week-event-title]').textContent,'<b>Focus example</b>');
  eq(days.emit('keydown',{target:days.querySelector('[data-week-date="2027-01-12"]'),key:'ArrowRight'}).prevented,true);
  eq(focused.dataset.weekDate,'2027-01-13');
  eq(r.get('[data-week-empty]').hidden,false);
  r.get('[data-week-reset]').emit('click');eq(r.get('[data-week-event-note]').textContent,'Literal note');
  r.get('[data-week-next]').emit('click');eq(r.get('[data-week-title]').textContent,'January 18 – 24, 2027');
  eq(r.get('[data-week-count]').textContent,'0 events');
  r.get('[data-week-prev]').emit('click');eq(r.get('[data-week-title]').textContent,'January 11 – 17, 2027');
  r.group('[data-week-start]')[1].emit('click');eq(r.get('[data-week-title]').textContent,'January 10 – 16, 2027');
  eq(r.updates.at(-1),{settings:{weekStart:'sunday'}});
}
{
  const r=setup('calendar-spatial-week',{year:2027,month:'1',day:1,repeat:true});
  eq(r.get('[data-week-title]').textContent,'December 28, 2026 – January 3, 2027');
  r.get('[data-week-next]').emit('click');eq(r.get('[data-week-title]').textContent,'January 4 – 10, 2027');
  eq(r.get('[data-week-count]').textContent,'1 event');
}
for(const effect of effects){
  new vm.Script(effect.js);
  eq(effect.category,'Calendars');
  ok(effect.html.includes('Fictional sample')&&effect.html.includes('no calendar connected'));
  ok(effect.css.includes('prefers-reduced-motion:reduce')&&effect.css.includes('var(--duration'));
  for(const tag of effect.html.matchAll(/data-ml-text="([^"]+)"/g))ok(Object.hasOwn(effect.textSchema,tag[1]),tag[1]);
  for(const [name,rule] of Object.entries(effect.textSchema))ok(rule.initial.length<=rule.limit,name);
  for(const [name,rule] of Object.entries(effect.settingsSchema)){
    if(rule.type==='number')ok(rule.initial>=rule.min&&rule.initial<=rule.max,name);
    else if(rule.type==='select')ok(rule.options.some(option=>option.value===rule.initial),name);
  }
  const art=calendarArtwork[effect.id.includes('month')?'month':'week'];
  ok(effect.html.includes(art.image));ok(effect.js.includes(art.mask));
  for(const uri of [art.image,art.mask])eq(Buffer.from(uri.split(',')[1],'base64').subarray(0,4).toString(),'RIFF');
}
console.log('Calendar date-only arithmetic, schema and exact simulated runtime:',checks,'PASS');
