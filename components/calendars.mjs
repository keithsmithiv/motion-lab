// Motion Lab calendars are date-only, local interactive studies.
// All events are invented examples; no account/calendar API, network or storage.
import { deriveDashboardColors } from './dashboard.mjs';
import { recolorMaterialPixels } from './experiences.mjs';
import { calendarArtwork } from './generated/calendar-media.mjs';

// Kept separate from rendering so date arithmetic has a deterministic contract.
// Years are deliberately bounded to a well-supported four-digit civil range.
export function calendarMath(){
  const minimumYear=1900,maximumYear=2100,dayMs=86400000;
  const integer=(value,fallback)=>Number.isFinite(Number(value))&&String(value).trim()!==''?Math.round(Number(value)):fallback;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const daysInMonth=(year,month)=>new Date(Date.UTC(year,month,0)).getUTCDate();
  function normalize(year,month,day){
    const y=clamp(integer(year,2027),minimumYear,maximumYear),m=clamp(integer(month,1),1,12);
    return {year:y,month:m,day:clamp(integer(day,12),1,daysInMonth(y,m))};
  }
  const stamp=date=>Date.UTC(date.year,date.month-1,date.day);
  const fromStamp=value=>{const date=new Date(value);return {year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate()};};
  const lower=stamp({year:minimumYear,month:1,day:1}),upper=stamp({year:maximumYear,month:12,day:31});
  const valid=date=>stamp(date)>=lower&&stamp(date)<=upper;
  const same=(a,b)=>stamp(a)===stamp(b);
  const sameMonth=(a,b)=>a.year===b.year&&a.month===b.month;
  const key=date=>[date.year,String(date.month).padStart(2,'0'),String(date.day).padStart(2,'0')].join('-');
  const weekday=date=>new Date(stamp(date)).getUTCDay();
  const offset=(date,weekStart)=>(weekday(date)-(weekStart==='sunday'?0:1)+7)%7;
  const rawShift=(date,days)=>fromStamp(stamp(date)+days*dayMs);
  const shiftDays=(date,delta)=>fromStamp(Math.max(lower,Math.min(upper,stamp(date)+integer(delta,0)*dayMs)));
  function shiftMonth(date,delta){
    const index=clamp(date.year*12+date.month-1+integer(delta,0),minimumYear*12,maximumYear*12+11);
    return normalize(Math.floor(index/12),index%12+1,date.day);
  }
  const startOfWeek=(date,weekStart)=>rawShift(date,-offset(date,weekStart));
  const weekGrid=(date,weekStart)=>Array.from({length:7},(_,i)=>rawShift(startOfWeek(date,weekStart),i));
  function monthGrid(date,weekStart){
    const first={year:date.year,month:date.month,day:1};
    const start=startOfWeek(first,weekStart);
    return Array.from({length:42},(_,i)=>rawShift(start,i));
  }
  const monthFormat=new Intl.DateTimeFormat('en-US',{month:'long',timeZone:'UTC'});
  const dayFormat=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'UTC'});
  const monthName=date=>monthFormat.format(new Date(stamp(date)));
  const weekdayName=date=>dayFormat.format(new Date(stamp(date)));
  function monthEvents(date,reference,samples,repeat){
    if(!valid(date)||(!repeat&&!sameMonth(date,reference)))return [];
    return samples.filter(event=>Math.min(event.day,daysInMonth(date.year,date.month))===date.day)
      .sort((a,b)=>a.hour*60+a.minute-(b.hour*60+b.minute));
  }
  function weekEvents(date,reference,samples,repeat,weekStart){
    if(!valid(date))return [];
    if(!repeat&&!same(startOfWeek(date,weekStart),startOfWeek(reference,weekStart)))return [];
    return samples.filter(event=>event.day===weekday(date))
      .sort((a,b)=>a.hour*60+a.minute-(b.hour*60+b.minute));
  }
  const time=(hour,minute)=>String(clamp(integer(hour,0),0,23)).padStart(2,'0')+':'+String(clamp(integer(minute,0),0,59)).padStart(2,'0');
  return {minimumYear,maximumYear,normalize,daysInMonth,stamp,fromStamp,same,sameMonth,key,weekday,offset,valid,shiftDays,shiftMonth,startOfWeek,weekGrid,monthGrid,monthName,weekdayName,monthEvents,weekEvents,time};
}

const colorSchema = {
  base: {initial: 'base', token: '--base', label: 'Canvas background', group: 'Calendar colors'},
  surface: {initial: 'surface', token: '--surface', label: 'Panel surface', group: 'Calendar colors'},
  ink: {initial: 'ink', token: '--ink', label: 'Primary text', group: 'Calendar colors'},
  muted: {initial: 'muted', token: '--muted', label: 'Secondary text', group: 'Calendar colors'},
  support: {initial: '#D58C52', token: '--support', label: 'Supporting event color', group: 'Calendar colors'},
  artTint: {initial: 'accent', token: '--calendar-art-tint', label: 'Blender accent material', group: 'Dimensional artwork'},
  artSurface: {
    initial: '#E5E8EA',
    token: '--calendar-art-surface',
    label: 'Blender ceramic/glass material',
    group: 'Dimensional artwork'
  },
  artMetal: {initial: '#B4BEC8', token: '--calendar-art-metal', label: 'Blender polished metal', group: 'Dimensional artwork'}
};
const words = (rows) => Object.fromEntries(rows.map(([key, label, initial, limit = 45, group = 'Calendar wording']) => [key, {initial, limit, label, group}]));
const number = (initial, label, min, max, group = 'Calendar defaults') => ({initial, label, type: 'number', min, max, step: 1, group});
const choice = (initial, label, options, group = 'Calendar defaults', persistFromPreview = false) => ({initial, label, type: 'select', options, group, persistFromPreview});
const toggle = (initial, label, group = 'Calendar defaults') => ({initial, label, type: 'toggle', group});
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const calendarWords = words([
  ...months.map((name, index) => ['month'+(index+1), name+' display label', name, 16, 'Date labels']),
  ...weekdays.map((name, index) => ['weekday'+index, name+' display label', name, 12, 'Date labels']),
  ['previous', 'Previous period button', 'Previous', 16],
  ['next', 'Next period button', 'Next', 16],
  ['reset', 'Reference reset button', 'Reference', 16],
  ['monday', 'Monday week start label', 'Mon', 12],
  ['sunday', 'Sunday week start label', 'Sun', 12],
  ['weekStartLabel', 'Week start heading', 'Week starts', 22],
  ['selectedLabel', 'Selected date heading', 'Selected date', 26],
  ['empty', 'Empty day message', 'No sample events on this date.', 65],
  ['eventOne', 'Singular event count', 'event', 16],
  ['eventMany', 'Plural event count', 'events', 16],
  ['minutes', 'Duration unit', 'min', 12],
  ['referenceLabel', 'Reference date indicator', 'Reference', 18]
]);
const initialSettings = {
  year: number(2027, 'Initial year', 1900, 2100),
  month: choice('1', 'Initial month', months.map((name, index) => ({value: String(index+1), label: name}))),
  day: number(12, 'Initial selected day', 1, 31),
  weekStart: choice('monday', 'First day of week', [{value: 'monday', label: 'Monday'}, {value: 'sunday', label: 'Sunday'}], 'Calendar defaults', true)
};
const monthSamples = [
  {
    day: 8,
    hour: 9,
    minute: 30,
    duration: 45,
    title: 'Design review',
    note: 'Fictional portfolio planning session.',
    kind: 'primary'
  },
  {
    day: 12,
    hour: 14,
    minute: 0,
    duration: 30,
    title: 'Concept checkpoint',
    note: 'Sample delivery milestone, not an appointment.',
    kind: 'support'
  },
  {
    day: 22,
    hour: 11,
    minute: 15,
    duration: 60,
    title: 'Studio planning',
    note: 'Invented work session for the example calendar.',
    kind: 'primary'
  }
];
const weekSamples = [
  {
    day: 1,
    hour: 9,
    minute: 0,
    duration: 60,
    title: 'Studio deep work',
    note: 'A fictional solo planning block.',
    kind: 'focus'
  },
  {
    day: 2,
    hour: 10,
    minute: 0,
    duration: 90,
    title: 'Design sprint',
    note: 'An invented focus block for this example.',
    kind: 'focus'
  },
  {
    day: 2,
    hour: 14,
    minute: 30,
    duration: 45,
    title: 'Concept exchange',
    note: 'A synthetic shared-work example.',
    kind: 'shared'
  },
  {
    day: 4,
    hour: 13,
    minute: 15,
    duration: 75,
    title: 'Review and refine',
    note: 'Illustrative review time, not an appointment.',
    kind: 'shared'
  },
  {
    day: 5,
    hour: 8,
    minute: 30,
    duration: 30,
    title: 'Plan next week',
    note: 'A fictional end-of-week planning block.',
    kind: 'focus'
  }
];
function sampleText(samples){
  return words(samples.flatMap((event, index) => {
    const n = index+1;
    return [
      ['event'+n+'Title', 'Event '+n+' title', event.title, 45, 'Sample events'],
      ['event'+n+'Note', 'Event '+n+' description', event.note, 100, 'Sample events']
    ];
  }));
}
function sampleSettings(samples, weekly){
  const result = {};
  samples.forEach((event, index) => {
    const n = index+1, prefix = 'event'+n, group = 'Sample events';
    result[prefix+'Day'] = weekly
      ?choice(String(event.day), 'Event '+n+' weekday', weekdays.map((name, i) => ({value: String(i), label: name})), group)
      : number(event.day, 'Event '+n+' day (short months clamp)', 1, 31, group);
    result[prefix+'Hour'] = number(event.hour, 'Event '+n+' hour (24-hour)', 0, 23, group);
    result[prefix+'Minute'] = number(event.minute, 'Event '+n+' minute', 0, 59, group);
    result[prefix+'Duration'] = number(event.duration, 'Event '+n+' duration (minutes)', 5, 480, group);
    result[prefix+'Kind'] = choice(event.kind, 'Event '+n+' category', weekly
      ?[{value: 'focus', label: 'Focus'}, {value: 'shared', label: 'Shared'}]
      : [{value: 'primary', label: 'Primary'}, {value: 'support', label: 'Supporting'}], group);
  });
  return result;
}
const monthWords = {
  ...calendarWords,
  ...words([
    ['brand', 'Small brand heading', 'STUDIO / CALENDAR', 30],
    ['headline', 'Calendar title', 'Make time yours.', 42],
    ['monthLabel', 'Month grid accessible label', 'Month view', 24],
    ['agendaLabel', 'Agenda heading', 'Sample agenda', 24],
    ['primary', 'Primary event category', 'Planning', 20],
    ['support', 'Supporting event category', 'Review', 20],
    ['recurrence', 'Recurring sample explanation', 'Sample events repeat each month.', 65],
    ['eventDetails', 'Selected event detail heading', 'Event details', 26]
  ]),
  ...sampleText(monthSamples)
};
const weekWords = {
  ...calendarWords,
  ...words([
    ['brand', 'Small brand heading', 'STUDIO / WEEK PLANNER', 30],
    ['headline', 'Planner title', 'A week with intention.', 42],
    ['weekLabel', 'Week group accessible label', 'Seven-day view', 24],
    ['agendaLabel', 'Agenda heading', 'Time blocks', 24],
    ['all', 'All-events filter', 'All', 12],
    ['focus', 'Focus filter and label', 'Focus', 14],
    ['shared', 'Shared filter and label', 'Shared', 14],
    ['filterLabel', 'Filter accessible label', 'Sample event filter', 28],
    ['filteredEmpty', 'Filtered empty message', 'No sample blocks match this filter.', 65],
    ['recurrence', 'Recurring sample explanation', 'Sample events repeat each week.', 65],
    ['eventDetails', 'Selected block detail heading', 'Block details', 26]
  ]),
  ...sampleText(weekSamples)
};
const monthSettings = {
  ...initialSettings,
  repeat: toggle(false, 'Repeat invented events every month'),
  ...sampleSettings(monthSamples, false)
};
const weekSettings = {
  ...initialSettings,
  repeat: toggle(false, 'Repeat invented events every week'),
  initialFilter: choice('all', 'Initial event filter', [{value: 'all', label: 'All'}, {value: 'focus', label: 'Focus'}, {value: 'shared', label: 'Shared'}], 'Calendar defaults', true),
  ...sampleSettings(weekSamples, true)
};

function calendarRuntime(root,math,derive,samples,weekly){
  const style=getComputedStyle(root);
  const palette=derive(Object.fromEntries(['surface','base','ink','muted','accent','support'].map(key=>[key,style.getPropertyValue('--'+key).trim()])));
  for(const [key,value] of Object.entries(palette))root.style.setProperty('--cal-'+key,value);
  const config=globalThis.motionLabConfig||{};
  const text=(key,fallback)=>typeof config.text?.[key]==='string'?config.text[key]:fallback;
  const num=(key,fallback,min,max)=>{
    const v=config.settings?.[key];
    return typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):fallback;
  };
  const select=(key,fallback,values)=>values.includes(config.settings?.[key])?config.settings[key]:fallback;
  const bool=(key,fallback)=>typeof config.settings?.[key]==='boolean'?config.settings[key]:fallback;
  const reference=math.normalize(num('year',2027,1900,2100),Number(select('month','1',Array.from({length:12},(_,i)=>String(i+1)))),num('day',12,1,31));
  let date={...reference},weekStart=select('weekStart','monday',['monday','sunday']);
  const repeat=bool('repeat',false);
  const events=samples.map((event,index)=>{
    const n=index+1,key='event'+n;
    return {
      id:String(n),
      day:weekly?Number(select(key+'Day',String(event.day),['0','1','2','3','4','5','6'])):num(key+'Day',event.day,1,31),
      hour:num(key+'Hour',event.hour,0,23),minute:num(key+'Minute',event.minute,0,59),
      duration:num(key+'Duration',event.duration,5,480),
      title:text(key+'Title',event.title),note:text(key+'Note',event.note),
      kind:select(key+'Kind',event.kind,weekly?['focus','shared']:['primary','support'])
    };
  });
  const monthName=value=>text('month'+value.month,math.monthName(value));
  const weekdayName=value=>text('weekday'+math.weekday(value),math.weekdayName(value));
  const dayLabel=value=>weekdayName(value)+' · '+monthName(value)+' '+value.day+', '+value.year;
  const countLabel=count=>count+' '+text(count===1?'eventOne':'eventMany',count===1?'event':'events');
  const create=(tag,className='',content)=>{
    const el=document.createElement(tag);if(className)el.className=className;if(content!==undefined)el.textContent=content;
    return el;
  };
  const on=(selector,handler)=>root.querySelector(selector).addEventListener('click',handler);
  const persist=patch=>globalThis.motionLabUpdateDefaults?.({settings:patch});
  return {
    math,text,num,select,reference,repeat,events,monthName,weekdayName,dayLabel,countLabel,create,on,persist,
    get date(){return date;},set date(value){date=math.normalize(value.year,value.month,value.day);},
    get weekStart(){return weekStart;},set weekStart(value){if(['monday','sunday'].includes(value))weekStart=value;},
    listed(value){return weekly?math.weekEvents(value,reference,events,repeat,weekStart):math.monthEvents(value,reference,events,repeat);},
    reset(){date={...reference};}
  };
}

function calendarMaterials(root,art,composite){
  const image=root.querySelector('[data-calendar-art]'),config=globalThis.motionLabConfig?.colors||{};
  if(!image)return;
  const roles=['artTint','artSurface','artMetal'].map((key,index)=>({
    original:art.original[index],
    value:/^#[0-9a-f]{6}$/i.test(config[key]||'')?config[key]:art.original[index]
  }));
  if(!roles.some(role=>role.original.toUpperCase()!==role.value.toUpperCase()))return;
  const load=src=>new Promise((resolve,reject)=>{const item=new Image();item.onload=()=>resolve(item);item.onerror=reject;item.src=src;});
  Promise.all([load(image.src),load(art.mask)]).then(([source,mask])=>{
    if(source.naturalWidth!==mask.naturalWidth||source.naturalHeight!==mask.naturalHeight)throw Error('Calendar material mask dimensions');
    const canvas=document.createElement('canvas');canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;
    const context=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
    context.drawImage(source,0,0);const pixels=context.getImageData(0,0,w,h);
    context.clearRect(0,0,w,h);context.drawImage(mask,0,0);
    pixels.data.set(composite(pixels.data,context.getImageData(0,0,w,h).data,roles));
    context.putImageData(pixels,0,0);
    if(root.isConnected){image.src=canvas.toDataURL('image/png');root.dataset.materialState='ready';}
  }).catch(()=>{
    root.dataset.materialState='unavailable';
    const notice=root.querySelector('[data-material-status]');if(notice)notice.hidden=false;
  });
}

const sharedCss = (`
.stage:has(.ml-calendar){padding:10px;align-items:center;justify-items:center}
.ml-calendar{
  --cal-surface:var(--surface);--cal-panel:var(--surface);--cal-high:var(--surface);--cal-deep:var(--surface);
  --cal-ink:var(--readable-ink,var(--ink));--cal-muted:var(--readable-muted,var(--muted));--cal-accent:var(--accent);
  --cal-accent-text:var(--readable-ink,var(--ink));--cal-accent-high:var(--accent);--cal-accent-deep:var(--accent);` +
  `--cal-on-accent:var(--on-accent,var(--base));
  --cal-support:var(--support,var(--accent));--cal-support-text:var(--readable-ink,var(--ink));--cal-support-high:var(--support,var(--accent));` +
  `--cal-support-deep:var(--support,var(--accent));--cal-on-support:var(--on-accent,var(--base));--cal-border:var(--muted);--cal-rail:var(--muted);
  box-sizing:border-box;width:min(100%,650px);padding:15px;border:1px solid var(--cal-border);border-radius:19px;
  color:var(--cal-ink);background:radial-gradient(ellipse at 89% 0%,var(--cal-high),var(--cal-surface) 54%,var(--cal-panel));
  box-shadow:0 15px 36px #0004,inset 0 1px color-mix(in srgb,var(--cal-ink) 12%,transparent);font:12px/1.32 system-ui,sans-serif;
  letter-spacing:-.015em;isolation:isolate;
}
.ml-calendar *{box-sizing:border-box;min-width:0}
.ml-calendar h2,.ml-calendar h3,.ml-calendar p{margin:0;overflow-wrap:anywhere}
.ml-calendar header{display:grid;grid-template-columns:minmax(0,1fr) 76px;gap:12px;align-items:center;margin-bottom:8px}
.ml-calendar h2{font-size:25px;line-height:1.02;letter-spacing:-.065em;font-weight:740}
.cal-brand{color:var(--cal-accent-text);font:650 9px/1.2 ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase;margin-bottom:5px!important;` +
  `overflow-wrap:anywhere}
.cal-art{width:76px;height:70px;object-fit:contain;filter:drop-shadow(0 5px 7px #0002);pointer-events:none;justify-self:end}
.cal-demo{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;margin-top:9px;color:var(--cal-muted);font-size:9px}
.cal-demo span:first-child{font-weight:670;color:var(--cal-muted)}
.cal-nav{display:flex;justify-content:space-between;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:8px}
.cal-nav h3{flex:1;font-size:17px;line-height:1.14;letter-spacing:-.045em}
.cal-control,.cal-chip{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:32px;padding:5px 8px;` +
  `border:1px solid var(--cal-border);border-radius:8px;background:linear-gradient(150deg,var(--cal-high),var(--cal-deep));color:var(--cal-ink);` +
  `font:600 10px/1.1 system-ui;text-align:center;overflow-wrap:anywhere;cursor:pointer;touch-action:manipulation}
.cal-controls{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.cal-control,.cal-chip,.cal-day,.week-day,.cal-event{` +
  `transition:background-color var(--duration,.7s) var(--ease,ease),color var(--duration,.7s) var(--ease,ease),box-shadow var(--duration,.7s) var(--ease,ease),` +
  `transform var(--duration,.7s) var(--ease,ease);outline-offset:2px}
.cal-control:focus-visible,.cal-chip:focus-visible,.cal-day:focus-visible,.week-day:focus-visible,.cal-event:focus-visible{` +
  `outline:2px solid var(--cal-accent-text)}
.cal-control:disabled,.cal-day:disabled,.week-day:disabled{cursor:not-allowed;opacity:1;color:var(--cal-muted)}
.cal-control[aria-pressed="true"],.cal-chip[aria-pressed="true"]{background:var(--cal-accent);border-color:var(--cal-accent);color:var(--cal-on-accent)}
.cal-week-start{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:9px;color:var(--cal-muted)}
.cal-week-start .cal-chip{min-height:26px;padding:4px 6px}
.cal-surface{border:1px solid var(--cal-border);background:linear-gradient(145deg,var(--cal-panel),var(--cal-high));border-radius:12px;padding:8px;` +
  `box-shadow:inset 0 1px color-mix(in srgb,var(--cal-ink) 8%,transparent)}
.cal-detail{display:grid;align-content:start;gap:6px}
.cal-detail small{color:var(--cal-muted);font:600 9px/1.2 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.1em;overflow-wrap:anywhere}
.cal-detail [data-calendar-selected],.cal-detail [data-week-selected]{font-size:16px;font-weight:750;line-height:1.15;letter-spacing:-.04em}
.cal-detail p{font-size:10px;line-height:1.28;color:var(--cal-muted)}
.cal-list{display:grid;gap:5px}
.cal-event{width:100%;display:grid;grid-template-columns:4px minmax(0,1fr);gap:6px;text-align:left;border:1px solid var(--cal-border);` +
  `background:var(--cal-high);color:var(--cal-ink);border-radius:8px;padding:6px;cursor:pointer;touch-action:manipulation;min-height:37px}
.cal-event:before{content:"";border-radius:4px;background:var(--cal-accent);height:100%;min-height:18px}
.cal-event[data-kind="support"]:before,.cal-event[data-kind="shared"]:before{background:var(--cal-support)}
.cal-event[aria-pressed="true"]{box-shadow:0 0 0 1px var(--cal-accent);border-color:var(--cal-accent)}
.cal-event strong,.cal-event span{display:block;overflow-wrap:anywhere}
.cal-event strong{font-size:10px;line-height:1.15;font-weight:710}
.cal-event span{font:9px/1.3 ui-monospace,monospace;color:var(--cal-muted);margin-top:2px}
.cal-event-detail{border-top:1px solid var(--cal-border);padding-top:6px;font-size:10px}
.cal-event-detail strong{font-size:11px;line-height:1.15;display:block;overflow-wrap:anywhere;margin-bottom:3px}
.cal-event-detail p{color:var(--cal-muted)}
.cal-event-detail[hidden],.cal-empty[hidden],[data-material-status][hidden]{display:none}
.cal-empty{border:1px dashed var(--cal-border);border-radius:8px;padding:9px;color:var(--cal-muted);font-size:10px;overflow-wrap:anywhere}
.cal-count{font-size:10px;color:var(--cal-muted)}
.cal-progress-line{height:3px;border-radius:5px;background:var(--cal-rail);overflow:hidden;margin-top:3px}
.cal-progress-line i{display:block;width:var(--block-length,5%);height:100%;border-radius:inherit;background:var(--cal-accent)}
.cal-event[data-kind="shared"] .cal-progress-line i{background:var(--cal-support)}
@media(max-width:480px){
  .stage:has(.ml-calendar){padding:8px}
  .ml-calendar{padding:11px;border-radius:15px}
  .ml-calendar header{grid-template-columns:minmax(0,1fr) 58px;gap:6px;margin-bottom:6px}
  .ml-calendar h2{font-size:21px}.cal-art{width:58px;height:54px}
  .cal-nav{gap:4px;margin-bottom:7px}.cal-nav h3{font-size:15px;min-width:98px}
  .cal-control{min-height:32px;padding:5px 6px}.cal-demo{font-size:8px}
}
@media(prefers-reduced-motion:reduce){.ml-calendar *,.ml-calendar *:before,.ml-calendar *:after{animation:none!important;transition:none!important;` +
  `scroll-behavior:auto!important}}
`);
const monthCss = sharedCss+(`
.month-layout{display:grid;grid-template-columns:minmax(0,1.58fr) minmax(0,1fr);gap:9px}
.month-grid{display:grid;gap:3px}
.month-row{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
.month-row[role="row"]>[role="gridcell"]{display:flex}
.month-row [role="columnheader"]{text-align:center;color:var(--cal-muted);font:650 9px/1.1 ui-monospace,monospace;overflow-wrap:anywhere;min-height:16px;` +
  `display:grid;align-content:center}
.cal-day{width:100%;min-height:32px;display:grid;align-content:center;justify-items:center;gap:2px;padding:3px 2px;border:1px solid var(--cal-border);` +
  `border-radius:7px;background:linear-gradient(150deg,var(--cal-high),var(--cal-panel));color:var(--cal-ink);font:700 12px/1 system-ui;cursor:pointer;` +
  `touch-action:manipulation;box-shadow:0 2px 4px #0001}
.cal-day[data-outside="true"]{background:var(--cal-panel);color:var(--cal-muted);box-shadow:none}
.cal-day[aria-pressed="true"]{border-color:var(--cal-accent);background:linear-gradient(145deg,var(--cal-accent-high),var(--cal-accent-deep));` +
  `color:var(--cal-on-accent);transform:translateY(-1px);box-shadow:0 3px 8px color-mix(in srgb,var(--cal-accent) 28%,transparent)}
.cal-day[aria-current="date"]:not([aria-pressed="true"]){outline:1px solid var(--cal-accent-text);outline-offset:-3px}
.cal-dot{display:block;width:5px;height:5px;border-radius:50%;background:transparent}
.cal-dot[data-events="true"]{background:var(--cal-accent)}
.cal-dot[data-support="true"]{background:var(--cal-support)}
.cal-day[aria-pressed="true"] .cal-dot[data-events="true"]{background:var(--cal-on-accent)}
.month-detail{min-height:175px}
@media(max-width:480px){.month-layout{grid-template-columns:1fr;gap:6px}.month-grid{gap:3px}.month-row{gap:3px}.cal-day{min-height:30px}.month-detail{` +
  `min-height:0}.cal-detail [data-calendar-selected]{font-size:14px}}
`);
const weekCss = sharedCss+(`
.week-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin-bottom:8px}
.week-day{display:grid;justify-items:center;align-content:start;gap:3px;min-height:57px;padding:5px 2px;border:1px solid var(--cal-border);` +
  `border-radius:9px;background:linear-gradient(145deg,var(--cal-high),var(--cal-deep));color:var(--cal-ink);` +
  `box-shadow:0 3px 7px #0002,inset 0 1px color-mix(in srgb,var(--cal-ink) 13%,transparent);font:600 9px/1.1 system-ui;cursor:pointer;` +
  `touch-action:manipulation;text-align:center}
.week-day strong{font-size:21px;line-height:1;letter-spacing:-.045em}
.week-day span,.week-day small{max-width:100%;overflow-wrap:anywhere}
.week-day small{font:8px/1.12 ui-monospace,monospace;color:var(--cal-muted)}
.week-day[aria-pressed="true"]{color:var(--cal-on-accent);background:linear-gradient(135deg,var(--cal-accent-high),var(--cal-accent-deep));` +
  `border-color:var(--cal-accent);box-shadow:0 4px 12px color-mix(in srgb,var(--cal-accent) 35%,transparent);transform:translateY(-2px)}
.week-day[aria-pressed="true"] small{color:var(--cal-on-accent)}
.week-day[aria-current="date"]:not([aria-pressed="true"]){outline:1px solid var(--cal-accent-text);outline-offset:-3px}
.week-filters{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}
.week-filters .cal-chip{min-height:27px}
.week-layout{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:8px}
.week-rail{position:relative;padding-left:11px}
.week-rail:before{content:"";position:absolute;top:6px;bottom:6px;left:0;width:3px;background:linear-gradient(var(--cal-accent),var(--cal-support));` +
  `border-radius:4px}
.week-rail .cal-event{grid-template-columns:4px minmax(0,1fr);position:relative;min-height:43px}
.week-rail .cal-event:after{content:"";position:absolute;width:6px;height:6px;border-radius:50%;left:-15px;top:9px;background:var(--cal-accent);` +
  `border:1px solid var(--cal-surface)}
.week-rail .cal-event[data-kind="shared"]:after{background:var(--cal-support)}
.week-rail .cal-event strong{font-size:11px}
.week-info{display:grid;align-content:start;gap:5px;min-height:102px}
@media(max-width:480px){.week-days{gap:3px;margin-bottom:6px}.week-day{min-height:54px;padding:5px 2px}.week-day strong{font-size:18px}.week-day small{` +
  `font-size:8px}.week-layout{grid-template-columns:1fr;gap:6px}.week-info{min-height:0}}
`);

const monthMarkup = art => (`<section class="ml-calendar month-calendar">
  <header>
    <div><p class="cal-brand" data-ml-text="brand">STUDIO / CALENDAR</p><h2 data-ml-text="headline">Make time yours.</h2></div>
    <img class="cal-art" data-calendar-art src="${art.image}" alt="" aria-hidden="true">
  </header>
  <nav class="cal-nav" aria-label="Month navigation">
    <h3 data-calendar-title>January 2027</h3>
    <div class="cal-controls">
      <button type="button" class="cal-control" data-calendar-prev data-ml-text="previous">Previous</button>
      <button type="button" class="cal-control" data-calendar-next data-ml-text="next">Next</button>
      <button type="button" class="cal-control" data-calendar-reset data-ml-text="reset">Reference</button>
    </div>
  </nav>
  <div class="month-layout">
    <div class="cal-surface">
      <div class="cal-week-start"><span data-ml-text="weekStartLabel">Week starts</span>
        <button type="button" class="cal-chip" data-calendar-week-start="monday" aria-pressed="true" data-ml-text="monday">Mon</button>
        <button type="button" class="cal-chip" data-calendar-week-start="sunday" aria-pressed="false" data-ml-text="sunday">Sun</button>
      </div>
      <div class="month-grid" role="grid" data-calendar-grid aria-label="Month view"></div>
    </div>
    <aside class="cal-surface cal-detail month-detail" aria-live="polite">
      <small data-ml-text="selectedLabel">Selected date</small><h3 data-calendar-selected>Tue · January 12, 2027</h3>
      <div class="cal-count" data-calendar-count></div>
      <small data-ml-text="agendaLabel">Sample agenda</small>
      <div class="cal-list" data-calendar-events></div>
      <div class="cal-empty" data-calendar-empty data-ml-text="empty">No sample events on this date.</div>
      <div class="cal-event-detail" data-calendar-event-detail hidden>
        <small data-ml-text="eventDetails">Event details</small><strong data-calendar-event-title></strong><p data-calendar-event-note></p>
      </div>
    </aside>
  </div>
  <footer class="cal-demo"><span>Fictional sample events · no calendar connected</span><span data-calendar-repeat hidden data-ml-text="recurrence">` +
  `Sample events repeat each month.</span><span data-material-status hidden>Material preview unavailable; original artwork retained.</span></footer>
</section>`);
const weekMarkup = art => (`<section class="ml-calendar week-planner">
  <header>
    <div><p class="cal-brand" data-ml-text="brand">STUDIO / WEEK PLANNER</p><h2 data-ml-text="headline">A week with intention.</h2></div>
    <img class="cal-art" data-calendar-art src="${art.image}" alt="" aria-hidden="true">
  </header>
  <nav class="cal-nav" aria-label="Week navigation">
    <h3 data-week-title>January 11–17, 2027</h3>
    <div class="cal-controls">
      <button type="button" class="cal-control" data-week-prev data-ml-text="previous">Previous</button>
      <button type="button" class="cal-control" data-week-next data-ml-text="next">Next</button>
      <button type="button" class="cal-control" data-week-reset data-ml-text="reset">Reference</button>
    </div>
  </nav>
  <div class="cal-week-start"><span data-ml-text="weekStartLabel">Week starts</span>
    <button type="button" class="cal-chip" data-week-start="monday" aria-pressed="true" data-ml-text="monday">Mon</button>
    <button type="button" class="cal-chip" data-week-start="sunday" aria-pressed="false" data-ml-text="sunday">Sun</button>
  </div>
  <div class="week-days" data-week-days role="group" aria-label="Seven-day view"></div>
  <div class="week-layout">
    <div class="cal-surface cal-detail" aria-live="polite">
      <small data-ml-text="selectedLabel">Selected date</small><h3 data-week-selected>Tue · January 12, 2027</h3>
      <div class="week-filters" role="group" aria-label="Sample event filter">
        <button class="cal-chip" type="button" data-week-filter="all" aria-pressed="true" data-ml-text="all">All</button>
        <button class="cal-chip" type="button" data-week-filter="focus" aria-pressed="false" data-ml-text="focus">Focus</button>
        <button class="cal-chip" type="button" data-week-filter="shared" aria-pressed="false" data-ml-text="shared">Shared</button>
      </div>
      <small data-ml-text="agendaLabel">Time blocks</small>
      <div class="cal-list week-rail" data-week-events></div>
      <div class="cal-empty" data-week-empty data-ml-text="empty">No sample events on this date.</div>
    </div>
    <aside class="cal-surface week-info" aria-live="polite">
      <div class="cal-count" data-week-count></div>
      <div class="cal-event-detail" data-week-event-detail hidden>
        <small data-ml-text="eventDetails">Block details</small><strong data-week-event-title></strong><p data-week-event-note></p><p data-week-event-time>` +
  `</p>
      </div>
    </aside>
  </div>
  <footer class="cal-demo"><span>Fictional sample blocks · no calendar connected</span><span data-week-repeat hidden data-ml-text="recurrence">` +
  `Sample events repeat each week.</span><span data-material-status hidden>Material preview unavailable; original artwork retained.</span></footer>
</section>`);

function monthCalendar(root,model){
  const {math:m,text:t,create:el,on}=model;
  const grid=root.querySelector('[data-calendar-grid]');
  const list=root.querySelector('[data-calendar-events]');
  const detail=root.querySelector('[data-calendar-event-detail]');
  let chosenEvent=null;
  grid.setAttribute('aria-label',t('monthLabel','Month view'));
  root.querySelector('[data-calendar-repeat]').hidden=!model.repeat;

  function selectEvent(event){
    chosenEvent=event?.id||null;
    detail.hidden=!event;
    if(event){
      root.querySelector('[data-calendar-event-title]').textContent=event.title;
      root.querySelector('[data-calendar-event-note]').textContent=event.note;
    }
    for(const button of list.querySelectorAll('[data-calendar-event]'))button.setAttribute('aria-pressed',String(button.dataset.calendarEvent===chosenEvent));
  }
  function renderAgenda(){
    const date=model.date,events=model.listed(date);
    root.querySelector('[data-calendar-selected]').textContent=model.dayLabel(date);
    root.querySelector('[data-calendar-count]').textContent=model.countLabel(events.length);
    root.querySelector('[data-calendar-empty]').hidden=events.length>0;
    list.replaceChildren(...events.map(event=>{
      const button=el('button','cal-event');button.type='button';
      button.dataset.calendarEvent=event.id;button.dataset.kind=event.kind;
      const content=el('div');content.append(
        el('strong','',event.title),
        el('span','',m.time(event.hour,event.minute)+' · '+event.duration+' '+t('minutes','min')+' · '+t(event.kind,event.kind))
      );button.append(content);button.addEventListener('click',()=>selectEvent(event));return button;
    }));
    selectEvent(events.find(event=>event.id===chosenEvent)||events[0]);
  }
  function render(focus=false){
    const date=model.date;
    root.querySelector('[data-calendar-title]').textContent=model.monthName(date)+' '+date.year;
    root.querySelector('[data-calendar-prev]').disabled=date.year===m.minimumYear&&date.month===1;
    root.querySelector('[data-calendar-next]').disabled=date.year===m.maximumYear&&date.month===12;
    for(const button of root.querySelectorAll('[data-calendar-week-start]'))button.setAttribute('aria-pressed',String(button.dataset.calendarWeekStart===model.weekStart));
    const days=m.monthGrid(date,model.weekStart),heading=el('div','month-row');
    heading.setAttribute('role','row');for(const value of days.slice(0,7)){
      const label=el('span','',model.weekdayName(value));label.setAttribute('role','columnheader');heading.append(label);
    }
    const rows=[heading];
    for(let index=0;index<6;index++){
      const row=el('div','month-row');row.setAttribute('role','row');
      for(const value of days.slice(index*7,index*7+7)){
        const selected=m.same(value,date),valid=m.valid(value),events=model.listed(value);
        const cell=el('div');cell.setAttribute('role','gridcell');cell.setAttribute('aria-selected',String(selected));
        const button=el('button','cal-day');button.type='button';button.disabled=!valid;
        button.dataset.calendarDate=m.key(value);button.dataset.outside=String(!m.sameMonth(value,date));
        button.setAttribute('aria-pressed',String(selected));button.tabIndex=selected?0:-1;
        if(m.same(value,model.reference))button.setAttribute('aria-current','date');
        button.setAttribute('aria-label',model.dayLabel(value)+', '+model.countLabel(events.length)+(m.same(value,model.reference)?', '+t('referenceLabel','Reference'):''));
        const dot=el('i','cal-dot');dot.dataset.events=String(events.length>0);dot.dataset.support=String(events.some(event=>event.kind==='support'));dot.setAttribute('aria-hidden','true');
        button.append(el('span','',String(value.day)),dot);
        button.addEventListener('click',()=>{if(valid){model.date=value;chosenEvent=null;render(true);}});
        cell.append(button);row.append(cell);
      }
      rows.push(row);
    }
    grid.replaceChildren(...rows);
    renderAgenda();
    if(focus)grid.querySelector('[data-calendar-date="'+m.key(date)+'"]')?.focus();
  }
  on('[data-calendar-prev]',()=>{model.date=m.shiftMonth(model.date,-1);chosenEvent=null;render();});
  on('[data-calendar-next]',()=>{model.date=m.shiftMonth(model.date,1);chosenEvent=null;render();});
  on('[data-calendar-reset]',()=>{model.reset();chosenEvent=null;render();});
  for(const button of root.querySelectorAll('[data-calendar-week-start]'))button.addEventListener('click',()=>{
    model.weekStart=button.dataset.calendarWeekStart;model.persist({weekStart:model.weekStart});render();
  });
  grid.addEventListener('keydown',event=>{
    if(!event.target.closest('[data-calendar-date]'))return;
    const date=model.date,shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    let next;
    if(Object.hasOwn(shifts,event.key))next=m.shiftDays(date,shifts[event.key]);
    else if(event.key==='Home')next=m.shiftDays(date,-m.offset(date,model.weekStart));
    else if(event.key==='End')next=m.shiftDays(date,6-m.offset(date,model.weekStart));
    else if(event.key==='PageUp')next=m.shiftMonth(date,-1);
    else if(event.key==='PageDown')next=m.shiftMonth(date,1);
    else return;
    event.preventDefault();model.date=next;chosenEvent=null;render(true);
  });
  render();
}

function weekCalendar(root,model){
  const {math:m,text:t,create:el,on}=model;
  const daysRoot=root.querySelector('[data-week-days]'),list=root.querySelector('[data-week-events]'),detail=root.querySelector('[data-week-event-detail]');
  let filter=model.select('initialFilter','all',['all','focus','shared']),chosenEvent=null;
  daysRoot.setAttribute('aria-label',t('weekLabel','Seven-day view'));
  root.querySelector('.week-filters').setAttribute('aria-label',t('filterLabel','Sample event filter'));
  root.querySelector('[data-week-repeat]').hidden=!model.repeat;
  const matches=value=>model.listed(value).filter(event=>filter==='all'||event.kind===filter);

  function selectEvent(event){
    chosenEvent=event?.id||null;detail.hidden=!event;
    if(event){
      root.querySelector('[data-week-event-title]').textContent=event.title;
      root.querySelector('[data-week-event-note]').textContent=event.note;
      root.querySelector('[data-week-event-time]').textContent=m.time(event.hour,event.minute)+' · '+event.duration+' '+t('minutes','min')+' · '+t(event.kind,event.kind);
    }
    for(const button of list.querySelectorAll('[data-week-event]'))button.setAttribute('aria-pressed',String(button.dataset.weekEvent===chosenEvent));
  }
  function renderAgenda(){
    const date=model.date,events=matches(date),all=model.listed(date),empty=root.querySelector('[data-week-empty]');
    root.querySelector('[data-week-selected]').textContent=model.dayLabel(date);
    root.querySelector('[data-week-count]').textContent=model.countLabel(events.length);
    empty.hidden=events.length>0;empty.textContent=all.length>0?t('filteredEmpty','No sample blocks match this filter.'):t('empty','No sample events on this date.');
    for(const button of root.querySelectorAll('[data-week-filter]'))button.setAttribute('aria-pressed',String(button.dataset.weekFilter===filter));
    list.replaceChildren(...events.map(event=>{
      const button=el('button','cal-event');button.type='button';button.dataset.weekEvent=event.id;button.dataset.kind=event.kind;
      const content=el('div');content.append(
        el('strong','',event.title),
        el('span','',m.time(event.hour,event.minute)+' · '+event.duration+' '+t('minutes','min')+' · '+t(event.kind,event.kind))
      );
      const bar=el('div','cal-progress-line');bar.setAttribute('aria-hidden','true');bar.style.setProperty('--block-length',Math.max(5,event.duration/480*100)+'%');bar.append(el('i'));content.append(bar);button.append(content);
      button.addEventListener('click',()=>selectEvent(event));return button;
    }));
    selectEvent(events.find(event=>event.id===chosenEvent)||events[0]);
  }
  function render(focus=false){
    const date=model.date,days=m.weekGrid(date,model.weekStart),first=days[0],last=days[6];
    const firstText=model.monthName(first)+' '+first.day+(first.year!==last.year?', '+first.year:'');
    const lastText=(m.sameMonth(first,last)?'':model.monthName(last)+' ')+last.day+', '+last.year;
    root.querySelector('[data-week-title]').textContent=firstText+' – '+lastText;
    root.querySelector('[data-week-prev]').disabled=m.same(m.shiftDays(date,-7),date);
    root.querySelector('[data-week-next]').disabled=m.same(m.shiftDays(date,7),date);
    for(const button of root.querySelectorAll('[data-week-start]'))button.setAttribute('aria-pressed',String(button.dataset.weekStart===model.weekStart));
    daysRoot.replaceChildren(...days.map(value=>{
      const button=el('button','week-day'),selected=m.same(value,date),valid=m.valid(value),events=matches(value);
      button.type='button';button.dataset.weekDate=m.key(value);button.disabled=!valid;button.tabIndex=selected?0:-1;
      button.setAttribute('aria-pressed',String(selected));
      if(m.same(value,model.reference))button.setAttribute('aria-current','date');
      button.setAttribute('aria-label',model.dayLabel(value)+', '+model.countLabel(events.length));
      button.append(el('span','',model.weekdayName(value)),el('strong','',String(value.day)),el('small','',model.countLabel(events.length)));
      button.addEventListener('click',()=>{if(valid){model.date=value;chosenEvent=null;render(true);}});return button;
    }));
    renderAgenda();
    if(focus)daysRoot.querySelector('[data-week-date="'+m.key(date)+'"]')?.focus();
  }
  on('[data-week-prev]',()=>{model.date=m.shiftDays(model.date,-7);chosenEvent=null;render();});
  on('[data-week-next]',()=>{model.date=m.shiftDays(model.date,7);chosenEvent=null;render();});
  on('[data-week-reset]',()=>{model.reset();chosenEvent=null;render();});
  for(const button of root.querySelectorAll('[data-week-start]'))button.addEventListener('click',()=>{
    model.weekStart=button.dataset.weekStart;model.persist({weekStart:model.weekStart});chosenEvent=null;render();
  });
  for(const button of root.querySelectorAll('[data-week-filter]'))button.addEventListener('click',()=>{
    filter=button.dataset.weekFilter;model.persist({initialFilter:filter});chosenEvent=null;render();
  });
  daysRoot.addEventListener('keydown',event=>{
    if(!event.target.closest('[data-week-date]'))return;
    const date=model.date,shifts={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,PageUp:-7,PageDown:7};
    let next;
    if(Object.hasOwn(shifts,event.key))next=m.shiftDays(date,shifts[event.key]);
    else if(event.key==='Home')next=m.shiftDays(date,-m.offset(date,model.weekStart));
    else if(event.key==='End')next=m.shiftDays(date,6-m.offset(date,model.weekStart));
    else return;
    event.preventDefault();model.date=next;chosenEvent=null;render(true);
  });
  render();
}

// Serialized functions are the exact runtime used by both gallery and download.
function runtimeScript(type, samples, art){
  const rootSelector = type === 'month'?'.month-calendar': '.week-planner';
  const runtime = type === 'month'?monthCalendar: weekCalendar;
  return '(()=>{const root=document.querySelector('+JSON.stringify(rootSelector)+');if(!root)return;const math=('+calendarMath.toString()+')();const model=('+calendarRuntime.toString()+')(root,math,'+deriveDashboardColors.toString()+','+JSON.stringify(samples)+','+(type === 'week')+');('+runtime.toString()+')(root,model);('+calendarMaterials.toString()+')(root,'+JSON.stringify({mask: art.mask, original: art.original})+','+recolorMaterialPixels.toString()+');})();';
}

export const effects = [
  {
    id: 'calendar-dimensional-month',
    title: 'Dimensional Month Calendar',
    description: 'A layered month calendar with real date-only navigation, leap-year correctness, selectable dates, keyboard access, and editable fictional sample events.',
    category: 'Calendars',
    textSchema: monthWords,
    colorSchema,
    settingsSchema: monthSettings,
    html: monthMarkup(calendarArtwork.month),
    css: monthCss,
    js: runtimeScript('month', monthSamples, calendarArtwork.month)
  },
  {
    id: 'calendar-spatial-week',
    title: 'Spatial Week Planner',
    description: 'A seven-day planner with raised date cards, real week navigation, filterable timed fictional sample blocks, and configurable event titles and durations.',
    category: 'Calendars',
    textSchema: weekWords,
    colorSchema,
    settingsSchema: weekSettings,
    html: weekMarkup(calendarArtwork.week),
    css: weekCss,
    js: runtimeScript('week', weekSamples, calendarArtwork.week)
  }
];
