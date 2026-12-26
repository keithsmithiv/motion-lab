// Motion Lab dashboard studies. All values and systems are invented for demonstration.
// Each descriptor is portable HTML/CSS/JS; no libraries, accounts, external assets or timers.
// Semantic colors are computed once per exported study. The chosen palette and
// optional explicit role overrides drive all surfaces, text, chart series and states.
// Contrast correction moves colors toward a high-contrast neutral only as needed.
export function deriveDashboardColors(input={}) {
  const parse=(value,fallback)=>/^#[0-9a-f]{6}$/i.test(value||'')?[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)):fallback;
  const rgb=(r,g,b)=>[r,g,b];
  const hex=values=>'#'+values.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  const mix=(a,b,p)=>a.map((v,i)=>Math.round(v+(b[i]-v)*p));
  const luminance=color=>color.map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  const minimum=(color,backgrounds)=>Math.min(...backgrounds.map(bg=>ratio(color,bg)));
  const black=rgb(0,0,0),white=rgb(255,255,255);
  const bestNeutral=backgrounds=>minimum(black,backgrounds)>minimum(white,backgrounds)?black:white;
  const readable=(color,backgrounds,threshold=4.5)=>{
    const target=bestNeutral(backgrounds);
    if(minimum(color,backgrounds)>=threshold)return color;
    for(let i=1;i<=100;i++){const next=mix(color,target,i/100);if(minimum(next,backgrounds)>=threshold)return next;}
    return target;
  };
  const surface=parse(input.surface,rgb(241,249,246));
  const base=parse(input.base,surface);
  const inkInput=parse(input.ink,rgb(24,45,41));
  const mutedInput=parse(input.muted,rgb(64,94,85));
  const primary=parse(input.accent,rgb(35,203,145));
  const support=parse(input.support,rgb(213,140,82));
  // Keep the underlying surface readable even if a user chooses a radically
  // different background color. The base still influences each panel.
  const neutral=bestNeutral([surface]);
  const safeBackground=(candidate)=>{
    for(let i=100;i>=0;i--){
      const value=mix(surface,candidate,i/100);
      if(ratio(neutral,value)>=4.5)return value;
    }
    return surface;
  };
  const panel=safeBackground(mix(surface,base,.18));
  const ink=readable(inkInput,[surface,panel],7);
  const panelHigh=safeBackground(mix(panel,ink,.045));
  const panelDeep=safeBackground(mix(surface,ink,.085));
  const backgrounds=[surface,panel,panelHigh,panelDeep];
  const text=readable(inkInput,backgrounds,4.8);
  const muted=readable(mutedInput,backgrounds,4.8);
  const accent=readable(primary,backgrounds,3);
  const secondary=readable(support,backgrounds,3);
  const accentText=readable(primary,backgrounds,4.8);
  const secondaryText=readable(support,backgrounds,4.8);
  const onAccent=bestNeutral([accent]);
  const shadeTarget=onAccent===black?white:black;
  const accentHigh=mix(accent,shadeTarget,.17);
  const accentDeep=mix(accent,shadeTarget,.29);
  const onSecondary=bestNeutral([secondary]);
  const secondaryHigh=mix(secondary,onSecondary===black?white:black,.14);
  const secondaryDeep=mix(secondary,onSecondary===black?white:black,.23);
  const tint=mix(surface,accent,.095);
  const onTint=readable(text,[tint],4.8);
  const border=mix(surface,text,.25);
  const rail=mix(surface,text,.18);
  const roles={
    surface,base,panel,high:panelHigh,deep:panelDeep,ink:text,muted,accent,
    'accent-text':accentText,'accent-high':accentHigh,'accent-deep':accentDeep,'on-accent':onAccent,
    support:secondary,'support-text':secondaryText,'support-high':secondaryHigh,'support-deep':secondaryDeep,'on-support':onSecondary,
    tint,'on-tint':onTint,border,rail,
    tone1:mix(surface,accent,.20),tone2:mix(surface,accent,.38),tone3:mix(surface,accent,.58),tone4:mix(surface,accent,.78),tone5:accent
  };
  return Object.fromEntries(Object.entries(roles).map(([key,value])=>[key,hex(value)]));
}
function dashboardRuntime(root,derive) {
  const style=getComputedStyle(root);
  const colors=derive(Object.fromEntries(['surface','base','ink','muted','accent','support'].map(key=>[key,style.getPropertyValue('--'+key).trim()])));
  for(const [key,value] of Object.entries(colors))root.style.setProperty('--dash-'+key,value);
  const config=globalThis.motionLabConfig||{};
  const text=(key,fallback)=>typeof config.text?.[key]==='string'?config.text[key]:fallback;
  const number=(key,fallback,min,max)=>{
    const candidate=config.settings?.[key];
    return typeof candidate==='number'&&Number.isFinite(candidate)?Math.max(min,Math.min(max,candidate)):fallback;
  };
  const choice=(key,fallback,values)=>values.includes(config.settings?.[key])?config.settings[key]:fallback;
  return {text,number,choice};
}
const runtimeSource = '('+dashboardRuntime.toString()+')(root, '+deriveDashboardColors.toString()+')';
const colorSchema = {
  base: {initial: 'base', token: '--base', label: 'Background', group: 'Dashboard colors'},
  surface: {initial: 'surface', token: '--surface', label: 'Panel surface', group: 'Dashboard colors'},
  ink: {initial: 'ink', token: '--ink', label: 'Text', group: 'Dashboard colors'},
  muted: {initial: 'muted', token: '--muted', label: 'Secondary text', group: 'Dashboard colors'},
  support: {initial: '#D58C52', token: '--support', label: 'Supporting series / status', group: 'Dashboard colors'}
};
const words = (rows) => Object.fromEntries(rows.map(([key, label, initial, limit = 60, group = 'Dashboard wording']) => [key, {initial, limit, label, group}]));
const amount = (initial, label, min, max, step = 1, group = 'Sample values') => ({type: 'number', initial, label, min, max, step, group});
const option = (initial, label, values, group = 'Initial view') => ({
  type: 'select',
  initial,
  label,
  options: values.map(value => typeof value === 'string'?{value, label: value}: value),
  group
});

const shared = (`
.stage:has(.ml-dash){padding:12px;align-items:center;justify-items:center;}
.ml-dash{position:relative;width:min(100%,650px);isolation:isolate;padding:18px;overflow:hidden;border-radius:18px;font:13px/1.4 system-ui,sans-serif;` +
  `letter-spacing:-.015em}
.ml-dash *{box-sizing:border-box}
.ml-dash h2,.ml-dash h3,.ml-dash p{margin:0;overflow-wrap:anywhere}
.ml-dash{--dash-surface:var(--surface);--dash-base:var(--base,var(--surface));--dash-panel:var(--surface);--dash-high:var(--surface);` +
  `--dash-deep:var(--surface);--dash-ink:var(--ink);--dash-muted:var(--muted);--dash-accent:var(--accent);--dash-accent-text:var(--ink);` +
  `--dash-accent-high:var(--accent);--dash-accent-deep:var(--accent);--dash-on-accent:var(--base);--dash-support:var(--accent);--dash-support-text:var(--ink);` +
  `--dash-support-high:var(--accent);--dash-support-deep:var(--accent);--dash-on-support:var(--base);--dash-tint:var(--surface);--dash-on-tint:var(--ink);` +
  `--dash-border:var(--muted);--dash-rail:var(--muted);--dash-tone1:var(--surface);--dash-tone2:var(--surface);--dash-tone3:var(--accent);` +
  `--dash-tone4:var(--accent);--dash-tone5:var(--accent)}
.ml-dash button{transition:background-color var(--duration,.7s) var(--ease,ease),color var(--duration,.7s) var(--ease,ease),border-color var(--duration,` +
  `.7s) var(--ease,ease)}
.ml-dash small,.ml-dash .annotation,.ml-dash .demo-label{overflow-wrap:anywhere}
.ml-dash .demo-label{opacity:1}
.ml-dash .eyebrow{overflow-wrap:anywhere}
.ml-dash .segmented button{white-space:normal}
.ml-dash .segmented button:focus-visible{outline-color:var(--dash-accent-text)}

.ml-dash h2{font-size:24px;line-height:1;letter-spacing:-.065em;font-weight:730}
.ml-dash .eyebrow{font:600 9px/1.3 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase}
.ml-dash .demo-label{font-size:9px;color:var(--dash-muted);white-space:normal}
.ml-dash header{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;margin-bottom:14px}
.ml-dash header>div{min-width:0}
.ml-dash header h2{margin-top:4px}
.ml-dash button{color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
.ml-dash button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.ml-dash .segmented{display:flex;gap:4px;flex:none}
.ml-dash .segmented button{border:1px solid currentColor;border-radius:7px;background:transparent;font-size:10px;padding:6px 8px;white-space:normal;` +
  `opacity:1}
.ml-dash .segmented button[aria-pressed="true"]{opacity:1;font-weight:650}
.ml-dash .metric{font-variant-numeric:tabular-nums}
.ml-dash .annotation{font-size:10px;line-height:1.35}
.ml-dash .muted{opacity:.78}
.ml-dash .enter{animation:ml-dash-in var(--duration,.7s) var(--ease,ease) both}
@keyframes ml-dash-in{from{opacity:.4;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.stage:has(.ml-dash){padding:8px}.ml-dash{padding:13px;border-radius:14px;font-size:12px}.ml-dash header{margin-bottom:10px;` +
  `align-items:flex-start}.ml-dash h2{font-size:21px}.ml-dash .segmented{gap:3px}.ml-dash .segmented button{font-size:9px;padding:5px 6px}.ml-dash .demo-label{` +
  `font-size:8px}}
@media(prefers-reduced-motion:reduce){.ml-dash *{animation:none!important;transition:none!important}}
`);

const operations = {
  id: 'dashboard-orbital-ops',
  title: 'Orbital operations',
  description: 'A mission-control surface that prioritizes real work. Filter the queue, inspect a task, and watch the load spectrum update from the same fictional dataset.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Northstar / operations", 45, "Dashboard wording"],
    ["headline", "Headline", "Flight control", 45, "Dashboard wording"],
    ["activeLabel", "Active work label", "Active work", 45, "Dashboard wording"],
    ["attentionLabel", "Needs action label", "Needs action", 45, "Dashboard wording"],
    ["loadLabel", "Average load label", "Avg. load", 45, "Dashboard wording"],
    ["queueLabel", "Queue heading", "Work queue", 45, "Dashboard wording"],
    ["selectedLabel", "Selected item heading", "Selected signal", 45, "Dashboard wording"],
    ["ringLabel", "Ring measure label", "load", 45, "Dashboard wording"],
    ["filterAll", "Filter: All", "All", 18, "Queue labels"],
    ["filterRunning", "Filter: Live", "Live", 18, "Queue labels"],
    ["filterReview", "Filter: Review", "Review", 18, "Queue labels"],
    ["statusRunning", "Status: Running", "Running", 18, "Queue labels"],
    ["statusReview", "Status: Review", "Review", 18, "Queue labels"],
    ["statusQueued", "Status: Queued", "Queued", 18, "Queue labels"],
    ["task1Title", "Task 1 name", "Index refresh", 40, "Sample queue"],
    ["task1Note", "Task 1 description", "Search index rebuild · 2 min left", 100, "Sample queue"],
    ["task2Title", "Task 2 name", "Deploy review", 40, "Sample queue"],
    ["task2Note", "Task 2 description", "Production gate awaits approval", 100, "Sample queue"],
    ["task3Title", "Task 3 name", "Event stream", 40, "Sample queue"],
    ["task3Note", "Task 3 description", "Processing a sample event batch", 100, "Sample queue"],
    ["task4Title", "Task 4 name", "Design audit", 40, "Sample queue"],
    ["task4Note", "Task 4 description", "Awaiting a design owner review", 100, "Sample queue"],
    ["task5Title", "Task 5 name", "Report export", 40, "Sample queue"],
    ["task5Note", "Task 5 description", "Pending next worker slot", 100, "Sample queue"],
    ["task6Title", "Task 6 name", "Model evaluation", 40, "Sample queue"],
    ["task6Note", "Task 6 description", "Sample evaluation run underway", 100, "Sample queue"]
  ]),
  colorSchema,
  settingsSchema: {
    initialFilter: option('All', 'Initial filter', ['All', 'Running', 'Review']),
    initialTask: option('0', 'Initial selected item', [{value: '0', label: 'Task 1'}, {value: '1', label: 'Task 2'}, {value: '2', label: 'Task 3'}, {value: '3', label: 'Task 4'}, {value: '4', label: 'Task 5'}, {value: '5', label: 'Task 6'}]),
    load1: amount(84, 'Task 1 load (%)', 0, 100),
    load2: amount(92, 'Task 2 load (%)', 0, 100),
    load3: amount(64, 'Task 3 load (%)', 0, 100),
    load4: amount(52, 'Task 4 load (%)', 0, 100),
    load5: amount(37, 'Task 5 load (%)', 0, 100),
    load6: amount(97, 'Task 6 load (%)', 0, 100)
  },
  html: (`<section class="ml-dash ops"><header><div><div class="eyebrow" data-ml-text="brand">Northstar / operations</div><h2 data-ml-text="headline">` +
    `Flight control</h2></div><div class="ops-status"><i></i> DEMO SYSTEM</div></header><div class="ops-metrics"><div><span data-ml-text="activeLabel">` +
    `Active work</span><strong class="metric" data-ops-count>06</strong></div><div><span data-ml-text="attentionLabel">Needs action</span>` +
    `<strong class="metric" data-ops-attention>02</strong></div><div><span data-ml-text="loadLabel">Avg. load</span><strong class="metric" data-ops-load>71<span>` +
    `%</span></strong></div></div><div class="ops-body"><div class="ops-queue"><div class="ops-rowhead"><h3 data-ml-text="queueLabel">Work queue</h3>` +
    `<div class="segmented" aria-label="Queue filter"><button data-ops-filter="All" aria-pressed="true" data-ml-text="filterAll">All</button>` +
    `<button data-ops-filter="Running" aria-pressed="false" data-ml-text="filterRunning">Live</button>` +
    `<button data-ops-filter="Review" aria-pressed="false" data-ml-text="filterReview">Review</button></div></div><div class="ops-items" aria-label="Work items">` +
    `</div></div><div class="ops-inspect"><div class="eyebrow" data-ml-text="selectedLabel">Selected signal</div><h3 data-ops-title>Index refresh</h3>` +
    `<div class="ops-ring" role="img" aria-label="Current task load"><strong class="metric" data-ops-ring>84%</strong><span data-ml-text="ringLabel">load</span>` +
    `</div><p class="annotation" data-ops-note></p><div class="ops-foot" aria-live="polite"></div></div></div><p class="demo-label ops-demo">` +
    `Sample workspace · no live services connected</p></section>`),
  css: shared+(`
.ops{background:radial-gradient(ellipse at 80% 0%,var(--dash-high) 0%,var(--dash-surface) 43%,var(--dash-surface) 100%);color:var(--dash-ink);` +
    `border:1px solid var(--dash-border);box-shadow:0 18px 50px #0004,inset 0 1px color-mix(in srgb,var(--dash-accent) 20%,transparent)}
.ops .eyebrow{color:var(--dash-accent-text)}.ops-status{display:flex;align-items:center;gap:5px;color:var(--dash-muted);font:9px ui-monospace,monospace}` +
    `.ops-status i{width:7px;height:7px;border-radius:50%;background:var(--dash-accent);` +
    `box-shadow:0 0 15px color-mix(in srgb,var(--dash-accent) 50%,transparent)}
.ops-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--dash-border);border-radius:10px;border:1px solid var(--dash-border);` +
    `overflow:hidden;margin-bottom:12px}
.ops-metrics>div{background:linear-gradient(145deg,var(--dash-high),var(--dash-panel));padding:11px 12px}.ops-metrics span{font-size:10px;` +
    `color:var(--dash-muted);display:block}.ops-metrics strong{font-size:30px;display:block;line-height:1.15;letter-spacing:-.07em}.ops-metrics strong span{` +
    `font-size:13px;display:inline;margin-left:2px;color:var(--dash-accent)}
.ops-body{display:grid;grid-template-columns:1.65fr 1fr;gap:11px}.ops-queue,.ops-inspect{border:1px solid var(--dash-border);border-radius:11px;` +
    `padding:10px;background:var(--dash-panel)}.ops-rowhead{display:flex;align-items:center;justify-content:space-between;gap:5px;margin-bottom:7px}` +
    `.ops-rowhead h3{font-size:12px}
.ops .segmented button{color:var(--dash-muted);border-color:var(--dash-border)}.ops .segmented button[aria-pressed="true"]{background:var(--dash-accent);` +
    `color:var(--dash-on-accent);border-color:var(--dash-accent)}
.ops-items{display:grid;gap:3px}.ops-item{width:100%;display:grid;grid-template-columns:8px 1fr 48px;align-items:center;gap:7px;padding:6px 7px;` +
    `background:none;border:1px solid transparent;border-radius:6px;text-align:left;font-size:11px!important}
.ops-item:hover,.ops-item[aria-pressed="true"]{background:var(--dash-high);border-color:var(--dash-border)}.ops-item span,.ops-item small{` +
    `overflow-wrap:anywhere}.ops-item small{font:9px ui-monospace,monospace;color:var(--dash-muted);text-align:right}.ops-item i{width:7px;height:7px;` +
    `border-radius:50%;background:var(--dash-accent)}.ops-item[data-state="Review"] i{background:var(--dash-support)}.ops-item[data-state="Queued"] i{` +
    `background:var(--dash-rail)}
.ops-inspect{text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:160px}.ops-inspect h3{` +
    `font-size:16px;line-height:1.1;margin-top:3px}.ops-inspect .eyebrow{font-size:8px}.ops-ring{--value:84%;position:relative;border-radius:50%;width:88px;` +
    `aspect-ratio:1;background:conic-gradient(from -90deg,var(--dash-accent) 0 var(--value),var(--dash-rail) var(--value) 100%);display:grid;` +
    `place-content:center;box-shadow:0 0 24px color-mix(in srgb,var(--dash-accent) 18%,transparent);margin:7px;flex:none}.ops-ring::before{content:"";` +
    `position:absolute;inset:8px;border-radius:50%;background:radial-gradient(circle at 25% 20%,var(--dash-high),var(--dash-panel));` +
    `box-shadow:inset 0 0 0 1px var(--dash-border)}.ops-ring strong,.ops-ring span{z-index:1;position:relative}.ops-ring strong{font-size:23px;line-height:1;` +
    `letter-spacing:-.07em}.ops-ring span{font-size:9px;color:var(--dash-muted)}.ops-inspect .annotation{color:var(--dash-ink)}.ops-foot{font-size:9px;` +
    `color:var(--dash-accent-text);margin-top:4px;min-height:12px}.ops-demo{margin-top:9px;color:var(--dash-muted)}
@media(max-width:480px){.ops-metrics>div{padding:8px}.ops-metrics strong{font-size:24px}.ops-body{grid-template-columns:1fr;gap:7px}.ops-inspect{` +
    `display:grid;grid-template-columns:66px 1fr;grid-template-rows:auto auto auto;align-items:center;text-align:left;min-height:71px;padding:8px;` +
    `column-gap:10px}.ops-ring{grid-row:1/4;grid-column:1;width:62px;margin:0}.ops-ring::before{inset:6px}.ops-ring strong{font-size:17px}` +
    `.ops-inspect .eyebrow,.ops-inspect h3,.ops-inspect .annotation{grid-column:2}.ops-inspect h3{font-size:13px;margin:0}.ops-foot{display:none}.ops-item{` +
    `padding:4px 7px}.ops-queue{padding:7px}.ops-demo{margin-top:6px}}
`),
  js: (`{
const root=document.querySelector('.ops');
const {text:t,number:n,choice:c}=${runtimeSource};
const data=[
  [t("task1Title","Index refresh"),"Running",n("load1",84,0,100),t("task1Note","Search index rebuild · 2 min left")],
  [t("task2Title","Deploy review"),"Review",n("load2",92,0,100),t("task2Note","Production gate awaits approval")],
  [t("task3Title","Event stream"),"Running",n("load3",64,0,100),t("task3Note","Processing a sample event batch")],
  [t("task4Title","Design audit"),"Review",n("load4",52,0,100),t("task4Note","Awaiting a design owner review")],
  [t("task5Title","Report export"),"Queued",n("load5",37,0,100),t("task5Note","Pending next worker slot")],
  [t("task6Title","Model evaluation"),"Running",n("load6",97,0,100),t("task6Note","Sample evaluation run underway")]
];
const statusLabel=status=>t("status"+status,status);
const queue=root.querySelector('.ops-items'), filterButtons=[...root.querySelectorAll('[data-ops-filter]')];
let filter=c('initialFilter','All',['All','Running','Review']),selected=Number(c('initialTask','0',['0','1','2','3','4','5']));
filterButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.opsFilter===filter)));
function render(){const list=data.map((item,index)=>({item,index})).filter(({item})=>filter==='All'||item[1]===filter);
if(!list.some(({index})=>index===selected))selected=list[0].index;
root.querySelector('[data-ops-count]').textContent=String(list.length).padStart(2,'0');
root.querySelector('[data-ops-attention]').textContent=String(list.filter(({item})=>item[1]==='Review').length).padStart(2,'0');
root.querySelector('[data-ops-load]').textContent=Math.round(list.reduce((sum,{item})=>sum+item[2],0)/list.length)+'%';
queue.replaceChildren(...list.map(({item,index})=>{const button=document.createElement('button');button.type='button';button.className='ops-item';` +
    `button.dataset.state=item[1];button.dataset.index=index;button.setAttribute('aria-pressed',String(index===selected));const dot=document.createElement('i');` +
    `dot.setAttribute('aria-hidden','true');const name=document.createElement('span');name.textContent=item[0];const badge=document.createElement('small');` +
    `badge.textContent=statusLabel(item[1]);button.append(dot,name,badge);return button;}));
inspect();}
function inspect(){const [title,status,load,note]=data[selected];root.querySelector('[data-ops-title]').textContent=title;` +
    `root.querySelector('[data-ops-ring]').textContent=load+'%';root.querySelector('.ops-ring').style.setProperty('--value',load+'%');` +
    `root.querySelector('.ops-ring').setAttribute('aria-label',title+' '+t('ringLabel','load')+' '+load+' percent');` +
    `root.querySelector('[data-ops-note]').textContent=note;root.querySelector('.ops-foot').textContent=statusLabel(status);` +
    `queue.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===selected)));}
filterButtons.forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.opsFilter;filterButtons.forEach(b=>` +
    `b.setAttribute('aria-pressed',String(b===button)));render();}));
queue.addEventListener('click',event=>{const button=event.target.closest('button[data-index]');if(button){selected=Number(button.dataset.index);inspect();}}` +
    `);
render();
}`)
};

const prism = {
  id: 'dashboard-revenue-prism',
  title: 'Revenue prism',
  description: 'An editorial finance dashboard with dimensional bars, keyboard-selectable reporting periods, and a value readout based on synthetic revenue.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Forma / financial intelligence", 45, "Dashboard wording"],
    ["headline", "Headline", "Revenue, in focus.", 45, "Dashboard wording"],
    ["totalLabel", "Total label", "Period total", 45, "Dashboard wording"],
    ["monthLabel", "Selected month label", "Selected month", 45, "Dashboard wording"],
    ["periodQ1", "Period Q1", "Q1", 12, "Reporting labels"],
    ["periodQ2", "Period Q2", "Q2", 12, "Reporting labels"],
    ["periodQ3", "Period Q3", "Q3", 12, "Reporting labels"],
    ["seriesLabel", "Chart series", "Recognized revenue", 45, "Dashboard wording"],
    ["currency", "Currency prefix", "$", 8, "Reporting labels"],
    ["unit", "Value suffix", "k", 8, "Reporting labels"],
    ["versus", "Comparison wording", "vs", 12, "Reporting labels"],
    ["priorPeriod", "Prior period label", "prior Q4", 18, "Reporting labels"],
    ["month1", "Month 1 label", "Jan", 14, "Sample periods"],
    ["month2", "Month 2 label", "Feb", 14, "Sample periods"],
    ["month3", "Month 3 label", "Mar", 14, "Sample periods"],
    ["month4", "Month 4 label", "Apr", 14, "Sample periods"],
    ["month5", "Month 5 label", "May", 14, "Sample periods"],
    ["month6", "Month 6 label", "Jun", 14, "Sample periods"],
    ["month7", "Month 7 label", "Jul", 14, "Sample periods"],
    ["month8", "Month 8 label", "Aug", 14, "Sample periods"],
    ["month9", "Month 9 label", "Sep", 14, "Sample periods"]
  ]),
  colorSchema,
  settingsSchema: {
    initialPeriod: option('Q2', 'Initial reporting period', ['Q1', 'Q2', 'Q3']),
    initialMonth: option('1', 'Initial month', [{value: '0', label: 'First'}, {value: '1', label: 'Second'}, {value: '2', label: 'Third'}]),
    priorTotal: amount(225, 'Prior-period total', 1, 100000),
    value1: amount(76, 'Month 1 sample value', 0, 100000),
    value2: amount(82, 'Month 2 sample value', 0, 100000),
    value3: amount(91, 'Month 3 sample value', 0, 100000),
    value4: amount(81, 'Month 4 sample value', 0, 100000),
    value5: amount(98, 'Month 5 sample value', 0, 100000),
    value6: amount(105, 'Month 6 sample value', 0, 100000),
    value7: amount(94, 'Month 7 sample value', 0, 100000),
    value8: amount(111, 'Month 8 sample value', 0, 100000),
    value9: amount(118, 'Month 9 sample value', 0, 100000)
  },
  html: (`<section class="ml-dash prism"><header><div><div class="eyebrow" data-ml-text="brand">Forma / financial intelligence</div><h2 data-ml-text="headline">` +
    `Revenue, in focus.</h2></div><div class="segmented" aria-label="Reporting period">` +
    `<button data-prism-period="Q1" aria-pressed="false" data-ml-text="periodQ1">Q1</button>` +
    `<button data-prism-period="Q2" aria-pressed="true" data-ml-text="periodQ2">Q2</button>` +
    `<button data-prism-period="Q3" aria-pressed="false" data-ml-text="periodQ3">Q3</button></div></header><div class="prism-overview"><div>` +
    `<p class="eyebrow" data-ml-text="totalLabel">Period total</p><strong class="metric prism-total">$284k</strong><p class="prism-change">+14% vs Q1</p></div>` +
    `<div class="prism-readout" aria-live="polite"><p class="eyebrow" data-ml-text="monthLabel">Selected month</p><strong class="metric">$98k</strong><span>` +
    `May</span></div></div><div class="prism-chart"><div class="prism-grid" aria-hidden="true"><span>$120k</span><span>$80k</span><span>$40k</span><span>` +
    `$0</span></div><div class="prism-bars" aria-label="Monthly revenue, select a bar"></div></div><div class="prism-footer"><span><i></i>` +
    ` <span data-ml-text="seriesLabel">Recognized revenue</span></span><span class="demo-label">Simulated sample values</span></div></section>`),
  css: shared+(`
.prism{background:linear-gradient(135deg,var(--dash-surface),var(--dash-panel));color:var(--dash-ink);border:1px solid var(--dash-border);` +
    `box-shadow:0 18px 45px #0004,inset 0 0 0 1px color-mix(in srgb,var(--dash-border) 50%,transparent)}
.prism .eyebrow{color:var(--dash-muted)}.prism .segmented button{border-color:var(--dash-border);color:var(--dash-ink)}` +
    `.prism .segmented button[aria-pressed="true"]{background:var(--dash-accent);color:var(--dash-on-accent)}
.prism-overview{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid var(--dash-border);padding:11px 0 12px;gap:16px}
.prism-total{display:block;font-size:48px;letter-spacing:-.09em;line-height:1}.prism-change{font-size:11px;color:var(--dash-accent-text);font-weight:650;` +
    `margin-top:5px!important}
.prism-readout{text-align:right}.prism-readout strong{display:block;font-size:25px;line-height:1.15;letter-spacing:-.05em}.prism-readout span{` +
    `font-size:10px;color:var(--dash-muted)}
.prism-chart{display:grid;grid-template-columns:45px 1fr;height:152px;margin-top:4px;align-items:stretch}
.prism-grid{display:flex;flex-direction:column;justify-content:space-between;padding-bottom:19px;font:9px ui-monospace,monospace;color:var(--dash-muted)}
.prism-bars{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;position:relative;` +
    `background:repeating-linear-gradient(to top,transparent 0,transparent calc(33.33% - 1px),color-mix(in srgb,var(--dash-border) 42%,transparent) calc(33.33% ` +
    `- 1px),color-mix(in srgb,var(--dash-border) 42%,transparent) 33.33%);border-bottom:1px solid var(--dash-border);padding:0 12px;perspective:500px;` +
    `margin-bottom:20px;}
.prism-bar{position:relative;align-self:end;height:var(--h);width:min(60%,72px);justify-self:center;` +
    `background:linear-gradient(90deg,var(--dash-accent-deep),var(--dash-accent) 75%,var(--dash-accent-deep));border:1px solid var(--dash-border);` +
    `border-radius:3px 3px 0 0;box-shadow:8px 3px 12px color-mix(in srgb,var(--dash-accent) 20%,transparent);` +
    `transition:height var(--duration,.7s) var(--ease,ease),filter var(--duration,.7s)}
.prism-bar:before{content:"";position:absolute;inset:-9px 0 auto;height:9px;background:var(--dash-accent-high);` +
    `clip-path:polygon(0 100%,18% 0,100% 0,82% 100%);transform:translateX(6px)}.prism-bar:after{content:"";position:absolute;left:100%;top:0;bottom:0;width:8px;` +
    `transform:skewY(-43deg);transform-origin:top left;background:var(--dash-accent-deep);border-left:1px solid var(--dash-border)}
 .prism-bar[aria-pressed="true"]{background:linear-gradient(90deg,var(--dash-support-deep),var(--dash-support));` +
    `filter:drop-shadow(0 0 7px color-mix(in srgb,var(--dash-accent) 36%,transparent));border-color:var(--dash-border)}.prism-bar[aria-pressed="true"]:before{` +
    `background:var(--dash-support-high)}.prism-bar:hover{filter:brightness(1.1)}.prism-bar[data-zero="true"]{height:16px;background:transparent;border:0;` +
    `box-shadow:none}.prism-bar[data-zero="true"]:before,.prism-bar[data-zero="true"]:after{display:none}.prism-bar span{max-width:95px;overflow-wrap:anywhere;` +
    `position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%);color:var(--dash-ink);font-size:10px;line-height:14px;white-space:normal}` +
    `.prism-bar strong{position:absolute;left:50%;bottom:calc(100% + 12px);font-size:10px;white-space:nowrap;transform:translateX(-50%);color:var(--dash-ink)}
.prism-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--dash-border);padding-top:10px;font-size:11px}` +
    `.prism-footer i{display:inline-block;width:9px;height:9px;background:var(--dash-accent);border-radius:2px;margin-right:4px}
@media(max-width:480px){.prism-total{font-size:42px}.prism-chart{height:142px}.prism-bars{padding:0 5px;gap:5px}.prism-readout strong{font-size:22px}` +
    `.prism-footer{font-size:10px}}
`),
  js: (`{
const root=document.querySelector('.prism');
const {text:t,number:n,choice:c}=${runtimeSource};
const dataset={Q1:[[t("month1","Jan"),n("value1",76,0,100000)],[t("month2","Feb"),n("value2",82,0,100000)],[t("month3","Mar"),n("value3",91,0,100000)]],
Q2:[[t("month4","Apr"),n("value4",81,0,100000)],[t("month5","May"),n("value5",98,0,100000)],[t("month6","Jun"),n("value6",105,0,100000)]],
Q3:[[t("month7","Jul"),n("value7",94,0,100000)],[t("month8","Aug"),n("value8",111,0,100000)],[t("month9","Sep"),n("value9",118,0,100000)]]};
const amount=value=>t("currency","$")+Number(value).toLocaleString("en-US")+t("unit","k");
const labelPeriod=key=>t("period"+key,key);
const totalFor=key=>dataset[key].reduce((sum,row)=>sum+row[1],0);
let period=c('initialPeriod','Q2',['Q1','Q2','Q3']),selected=Number(c('initialMonth','1',['0','1','2']));const region=root.querySelector('.prism-bars');
const periodButtons=[...root.querySelectorAll('[data-prism-period]')];
periodButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.prismPeriod===period)));
function select(){const row=dataset[period][selected];root.querySelector('.prism-readout strong').textContent=amount(row[1]);` +
    `root.querySelector('.prism-readout span').textContent=row[0];region.querySelectorAll('button').forEach((button,index)=>` +
    `button.setAttribute('aria-pressed',String(index===selected)));}
function render(){const rows=dataset[period],total=rows.reduce((v,r)=>v+r[1],0);root.querySelector('.prism-total').textContent=amount(total);const prev={` +
    `Q1:n('priorTotal',225,1,100000),Q2:totalFor('Q1'),Q3:totalFor('Q2')}[period];const change=prev>0?Math.round(100*(total/prev-1)):null;` +
    `root.querySelector('.prism-change').textContent=(change===null?'—':(change>=0?'+':'')+change+'%')+' '+t('versus','vs')+' '+({` +
    `Q1:t('priorPeriod','prior Q4'),Q2:labelPeriod('Q1'),Q3:labelPeriod('Q2')}[period]);const tick=Math.max(1,Math.ceil(Math.max(0,...rows.map(row=>` +
    `row[1]))*1.18/3/10)*10),ceiling=tick*3;root.querySelectorAll('.prism-grid span').forEach((node,i)=>node.textContent=amount((3-i)*tick));` +
    `region.replaceChildren(...rows.map(([month,value],index)=>{const b=document.createElement('button');b.type='button';b.className='prism-bar';` +
    `b.style.setProperty('--h',(value/ceiling*100)+'%');b.setAttribute('aria-label',month+', '+amount(value));b.dataset.index=index;` +
    `b.dataset.zero=String(value===0);const label=document.createElement('span');label.textContent=month;const valueLabel=document.createElement('strong');` +
    `valueLabel.textContent=amount(value);b.append(label,valueLabel);return b;}));select();}
region.addEventListener('click',e=>{const b=e.target.closest('button[data-index]');if(b){selected=Number(b.dataset.index);select();}});
periodButtons.forEach(b=>b.addEventListener('click',()=>{period=b.dataset.prismPeriod;selected=1;periodButtons.forEach(x=>` +
    `x.setAttribute('aria-pressed',String(x===b)));render();}));
render();
}`)
};

const dependency = {
  id: 'dashboard-system-constellation',
  title: 'System constellation',
  description: 'An interactive dependency map with focused routes, node-by-node inspection, latency context, and a functional keyboard-accessible service graph.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Atlas / dependency explorer", 65, "Dashboard wording"],
    ["headline", "Headline", "Every connection matters.", 65, "Dashboard wording"],
    ["detailsLabel", "Detail heading", "Service detail", 65, "Dashboard wording"],
    ["latencyLabel", "Latency label", "Sample median latency", 65, "Dashboard wording"],
    ["footerText", "Footer instruction", "Choose any node to inspect its route.", 65, "Dashboard wording"],
    ["edgeLabel", "Node Edge label", "Edge", 14, "Services"],
    ["edgeTitle", "Node Edge name", "Traffic edge", 40, "Services"],
    ["edgeNote", "Node Edge description", "Accepts requests and routes them to the API.", 110, "Services"],
    ["apiLabel", "Node API label", "API", 14, "Services"],
    ["apiTitle", "Node API name", "API gateway", 40, "Services"],
    ["apiNote", "Node API description", "Routes traffic to three downstream services.", 110, "Services"],
    ["workerLabel", "Node Worker label", "Worker", 14, "Services"],
    ["workerTitle", "Node Worker name", "Worker pool", 40, "Services"],
    ["workerNote", "Node Worker description", "Consumes tasks and publishes completion events.", 110, "Services"],
    ["databaseLabel", "Node Data label", "Data", 14, "Services"],
    ["databaseTitle", "Node Data name", "Data store", 40, "Services"],
    ["databaseNote", "Node Data description", "Persists validated records and serves queries.", 110, "Services"],
    ["eventsLabel", "Node Events label", "Events", 14, "Services"],
    ["eventsTitle", "Node Events name", "Event bus", 40, "Services"],
    ["eventsNote", "Node Events description", "Distributes application events to subscribers.", 110, "Services"],
    ["latencyUnit", "Latency unit", "ms", 8, "Service units"],
    ["availabilityLabel", "Availability label", "availability", 26, "Service units"]
  ]),
  colorSchema,
  settingsSchema: {
    initialNode: option('api', 'Initial service', [{"value": "edge", "label": "Edge"}, {"value": "api", "label": "API"}, {"value": "worker", "label": "Worker"}, {"value": "database", "label": "Data"}, {"value": "events", "label": "Events"}]),
    edgeLatency: amount(19, 'Edge latency', 0, 9999),
    edgeAvailability: amount(99.99, 'Edge availability (%)', 0, 100, .01),
    apiLatency: amount(38, 'API latency', 0, 9999),
    apiAvailability: amount(99.98, 'API availability (%)', 0, 100, .01),
    workerLatency: amount(84, 'Worker latency', 0, 9999),
    workerAvailability: amount(99.94, 'Worker availability (%)', 0, 100, .01),
    databaseLatency: amount(27, 'Data latency', 0, 9999),
    databaseAvailability: amount(99.99, 'Data availability (%)', 0, 100, .01),
    eventsLatency: amount(56, 'Events latency', 0, 9999),
    eventsAvailability: amount(99.97, 'Events availability (%)', 0, 100, .01)
  },
  html: (`<section class="ml-dash constellation"><header><div><div class="eyebrow" data-ml-text="brand">Atlas / dependency explorer</div><h2 data-ml-text="headline">` +
    `Every connection matters.</h2></div><span class="demo-label">SIMULATION</span></header><div class="constel-body">` +
    `<div class="constel-graph" role="group" aria-label="Dependency nodes"><svg viewBox="0 0 300 205" aria-hidden="true"><defs><radialGradient id="constel-glow">` +
    `<stop stop-color="var(--dash-accent)" stop-opacity=".3"/><stop offset="1" stop-color="var(--dash-accent)" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="150" cy="102" r="85" fill="url(#constel-glow)"/><g class="constel-grid" fill="none" stroke="var(--dash-rail)" opacity=".35">` +
    `<circle cx="150" cy="102" r="53"/><circle cx="150" cy="102" r="89"/><path d="M150 0V205M0 102H300"/></g>` +
    `<g class="constel-links" stroke="var(--dash-accent)" stroke-width="1.5" fill="none"><path data-link="edge api" d="M50 50L150 102"/>` +
    `<path data-link="api worker" d="M150 102L250 50"/><path data-link="api database" d="M150 102L53 157"/><path data-link="api events" d="M150 102L247 157"/>` +
    `<path data-link="worker events" d="M250 50L247 157"/><path data-link="database events" d="M53 157L247 157"/></g></svg>` +
    `<button class="node edge" data-node="edge" aria-pressed="false"><i>◇</i><span data-ml-text="edgeLabel">Edge</span></button>` +
    `<button class="node api" data-node="api" aria-pressed="true"><i>✦</i><span data-ml-text="apiLabel">API</span></button>` +
    `<button class="node worker" data-node="worker" aria-pressed="false"><i>▤</i><span data-ml-text="workerLabel">Worker</span></button>` +
    `<button class="node database" data-node="database" aria-pressed="false"><i>▱</i><span data-ml-text="databaseLabel">Data</span></button>` +
    `<button class="node events" data-node="events" aria-pressed="false"><i>↗</i><span data-ml-text="eventsLabel">Events</span></button></div>` +
    `<aside class="constel-details"><div class="eyebrow" data-ml-text="detailsLabel">Service detail</div><h3>API gateway</h3><strong class="metric">38<small>` +
    `ms</small></strong><p data-ml-text="latencyLabel">Sample median latency</p><div class="constel-meter" role="img" aria-label="Availability"><i></i></div>` +
    `<div class="constel-availability">99.98% availability</div><p class="constel-note" aria-live="polite">Routes traffic to three downstream services.</p>` +
    `</aside></div><div class="constel-footer"><span data-ml-text="footerText">Choose any node to inspect its route.</span><span class="demo-label">` +
    `Fictional service graph</span></div></section>`),
  css: shared+(`
.constellation{background:radial-gradient(ellipse at 35% 48%,var(--dash-high),var(--dash-surface) 55%,var(--dash-surface) 100%);color:var(--dash-ink);` +
    `border:1px solid var(--dash-border);box-shadow:0 20px 48px #0005,inset 0 1px color-mix(in srgb,var(--dash-accent) 20%,transparent)}
.constellation .eyebrow,.constellation .demo-label{color:var(--dash-accent-text)}.constellation header>.demo-label{flex:none;text-align:right}.constel-body{` +
    `display:grid;grid-template-columns:1.55fr 1fr;gap:9px;align-items:stretch}.constel-graph{aspect-ratio:300/205;position:relative;` +
    `border:1px solid var(--dash-border);border-radius:12px;background:radial-gradient(ellipse,var(--dash-high),var(--dash-panel));isolation:isolate;min-width:0;` +
    `overflow:hidden}.constel-graph svg{width:100%;height:100%;position:absolute;inset:0}.constel-links path{opacity:.22;` +
    `transition:opacity var(--duration,.7s),stroke var(--duration,.7s)}.constel-links path.active{opacity:1;stroke:var(--dash-accent);` +
    `filter:drop-shadow(0 0 3px var(--dash-accent))}
.constel-graph .node{position:absolute;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;gap:1px;transform:translate(-50%,-50%);` +
    `padding:3px 6px 2px;width:min(60px,calc(33.34% - 8px));min-width:0;background:none;border:none;color:var(--dash-ink);line-height:1.1}.node i{display:grid;` +
    `place-items:center;background:linear-gradient(145deg,var(--dash-high),var(--dash-deep));border-radius:10px;border:1px solid var(--dash-border);width:34px;` +
    `height:34px;font-size:21px;font-style:normal;box-shadow:3px 5px 10px #0005,inset 0 1px color-mix(in srgb,var(--dash-accent) 20%,transparent);` +
    `transition:transform var(--duration,.7s),box-shadow var(--duration,.7s)}.constel-graph .node span{font-size:9px;background:var(--dash-panel);padding:2px;` +
    `border-radius:2px;min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal;text-align:center}.node[aria-pressed="true"] i{` +
    `background:linear-gradient(145deg,var(--dash-support),var(--dash-support-deep));color:var(--dash-on-support);` +
    `box-shadow:0 0 22px color-mix(in srgb,var(--dash-accent) 40%,transparent);transform:scale(1.12)}.node.edge{left:16.67%;top:24.4%}.node.api{left:50%;` +
    `top:49.75%}.node.worker{left:83.33%;top:24.4%}.node.database{left:17.67%;top:76.6%}.node.events{left:82.33%;top:76.6%}
.constel-details{background:linear-gradient(145deg,var(--dash-high),var(--dash-deep));border:1px solid var(--dash-border);border-radius:12px;padding:13px;` +
    `min-width:0;display:flex;flex-direction:column;justify-content:center}.constel-details h3{font-size:18px;margin:5px 0 8px;letter-spacing:-.04em}` +
    `.constel-details strong{font-size:38px;line-height:1;letter-spacing:-.07em;color:var(--dash-ink)}.constel-details small{font-size:14px;margin-left:3px;` +
    `font-weight:500}.constel-details p{font-size:10px;color:var(--dash-muted)}.constel-meter{margin-top:13px;border-radius:6px;height:5px;` +
    `background:var(--dash-deep);overflow:hidden}.constel-meter i{height:100%;width:91%;display:block;` +
    `background:linear-gradient(90deg,var(--dash-accent-deep),var(--dash-accent-high));transition:width var(--duration,.7s)}.constel-availability{` +
    `font:10px ui-monospace,monospace;color:var(--dash-accent-text);margin-top:5px}.constel-note{padding-top:9px;` +
    `border-top:1px solid color-mix(in srgb,var(--dash-border) 50%,transparent);margin-top:10px!important;min-height:35px}
.constel-footer{margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:6px;color:var(--dash-ink);font-size:10px}
@media(max-width:480px){.constel-body{grid-template-columns:1fr;gap:8px}.constel-graph{height:194px;aspect-ratio:300/205;justify-self:center;` +
    `width:min(100%,284px)}.constel-details{padding:9px;display:grid;grid-template-columns:1fr 1fr;gap:3px 8px;align-items:center}.constel-details h3{` +
    `font-size:14px;margin:0}.constel-details strong{font-size:26px;grid-row:2;grid-column:2;justify-self:end}.constel-details>p:not(.constel-note){` +
    `grid-column:2;font-size:9px;text-align:right}.constel-meter{margin-top:4px;grid-column:1}.constel-availability{font-size:9px;grid-column:1}.constel-note{` +
    `grid-column:1/3;margin-top:2px!important;min-height:0;padding-top:4px}.constel-footer{font-size:9px}.constel-footer .demo-label{white-space:normal;` +
    `text-align:right}}
`),
  js: (`{
const root=document.querySelector('.constellation');
const {text:t,number:n,choice:c}=${runtimeSource};
const services={
edge:[t("edgeTitle","Traffic edge"),n("edgeLatency",19,0,9999),n("edgeAvailability",99.99,0,100),t("edgeNote","Accepts requests and routes them to the ` +
    `API.")],
api:[t("apiTitle","API gateway"),n("apiLatency",38,0,9999),n("apiAvailability",99.98,0,100),t("apiNote","Routes traffic to three downstream services.")],
worker:[t("workerTitle","Worker pool"),n("workerLatency",84,0,9999),n("workerAvailability",99.94,0,100),t("workerNote","Consumes tasks and publishes ` +
    `completion events.")],
database:[t("databaseTitle","Data store"),n("databaseLatency",27,0,9999),n("databaseAvailability",99.99,0,100),t("databaseNote","Persists validated records ` +
    `and serves queries.")],
events:[t("eventsTitle","Event bus"),n("eventsLatency",56,0,9999),n("eventsAvailability",99.97,0,100),t("eventsNote","Distributes application events to ` +
    `subscribers.")]
};
function show(key){const service=services[key],box=root.querySelector('.constel-details');box.querySelector('h3').textContent=service[0];` +
    `box.querySelector('strong').replaceChildren(document.createTextNode(service[1]));const unit=document.createElement('small');` +
    `unit.textContent=t('latencyUnit','ms');box.querySelector('strong').append(unit);box.querySelector('.constel-meter i').style.width=service[2]+'%';` +
    `box.querySelector('.constel-meter').setAttribute('aria-label',service[2]+' percent '+t('availabilityLabel','availability'));` +
    `box.querySelector('.constel-availability').textContent=service[2].toFixed(2)+'% '+t('availabilityLabel','availability');` +
    `box.querySelector('.constel-note').textContent=service[3];root.querySelectorAll('[data-node]').forEach(b=>` +
    `b.setAttribute('aria-pressed',String(b.dataset.node===key)));root.querySelectorAll('[data-link]').forEach(path=>` +
    `path.classList.toggle('active',path.dataset.link.split(' ').includes(key)));}
root.querySelectorAll('[data-node]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.node)));` +
    `show(c('initialNode','api',['edge','api','worker','database','events']));
}`)
};

const pulse = {
  id: 'dashboard-vital-signs',
  title: 'Vital signs',
  description: 'A precision system-health monitor with a luminous SVG gauge, comparative resources, and meaningful load-mode simulation.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Helix / system health", 35, "Dashboard wording"],
    ["headline", "Headline", "In the green.", 35, "Dashboard wording"],
    ["gaugeLabel", "Gauge label", "CAPACITY", 35, "Dashboard wording"],
    ["computeLabel", "Compute label", "Compute", 35, "Dashboard wording"],
    ["memoryLabel", "Memory label", "Memory", 35, "Dashboard wording"],
    ["networkLabel", "Network label", "Network", 35, "Dashboard wording"],
    ["latencyLabel", "Response-time label", "Response time", 35, "Dashboard wording"],
    ["modeBaseline", "Baseline mode label", "Baseline", 16, "Dashboard wording"],
    ["modePeak", "Peak mode label", "Peak", 16, "Dashboard wording"],
    ["baselineState", "Baseline status", "HEALTHY", 24, "Sample states"],
    ["baselineAdvice", "Baseline description", "Healthy capacity. No intervention suggested.", 100, "Sample states"],
    ["peakState", "Peak status", "WATCH", 24, "Sample states"],
    ["peakAdvice", "Peak description", "Capacity is tight. Review compute before adding load.", 100, "Sample states"],
    ["latencyUnit", "Response-time unit", "ms", 8, "Sample states"]
  ]),
  colorSchema,
  settingsSchema: {
    initialMode: option('Baseline', 'Initial simulation', ['Baseline', 'Peak']),
    baselineLoad: amount(72, 'Baseline capacity (%)', 0, 100),
    baselineCompute: amount(64, 'Baseline compute (%)', 0, 100),
    baselineMemory: amount(82, 'Baseline memory (%)', 0, 100),
    baselineNetwork: amount(70, 'Baseline network (%)', 0, 100),
    baselineLatency: amount(42, 'Baseline response time', 0, 9999),
    peakLoad: amount(94, 'Peak capacity (%)', 0, 100),
    peakCompute: amount(96, 'Peak compute (%)', 0, 100),
    peakMemory: amount(93, 'Peak memory (%)', 0, 100),
    peakNetwork: amount(93, 'Peak network (%)', 0, 100),
    peakLatency: amount(116, 'Peak response time', 0, 9999)
  },
  html: (`<section class="ml-dash pulse"><header><div><div class="eyebrow" data-ml-text="brand">Helix / system health</div><h2 data-ml-text="headline">` +
    `In the green.</h2></div><div class="segmented" aria-label="Load simulation"><button data-load="Baseline" aria-pressed="true" data-ml-text="modeBaseline">` +
    `Baseline</button><button data-load="Peak" aria-pressed="false" data-ml-text="modePeak">Peak</button></div></header><div class="pulse-body">` +
    `<div class="pulse-gauge"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="pulse-spectrum" x1="0%" y1="100%" x2="100%" y2="0%">` +
    `<stop stop-color="var(--dash-accent)"/><stop offset=".55" stop-color="var(--dash-accent)"/><stop offset="1" stop-color="var(--dash-support)"/>` +
    `</linearGradient></defs><circle cx="100" cy="100" r="91" fill="none" stroke="var(--dash-border)" stroke-dasharray="2 7" opacity=".8"/>` +
    `<circle cx="100" cy="100" r="76" fill="none" stroke="var(--dash-rail)" stroke-width="12"/>` +
    `<circle class="pulse-arc" cx="100" cy="100" r="76" fill="none" stroke="url(#pulse-spectrum)" stroke-width="12" stroke-linecap="round" pathLength="100" ` +
    `stroke-dasharray="72 100" transform="rotate(-90 100 100)"/></svg><div class="pulse-center" role="status"><span data-ml-text="gaugeLabel">CAPACITY</span>` +
    `<strong class="metric">72<small>%</small></strong><span class="pulse-state">HEALTHY</span></div></div><div class="pulse-resources">` +
    `<div class="pulse-resource" data-resource="compute"><div><span data-ml-text="computeLabel">Compute</span><b>64%</b></div><div class="pulse-track"><i></i>` +
    `</div></div><div class="pulse-resource" data-resource="memory"><div><span data-ml-text="memoryLabel">Memory</span><b>82%</b></div><div class="pulse-track">` +
    `<i></i></div></div><div class="pulse-resource" data-resource="network"><div><span data-ml-text="networkLabel">Network</span><b>70%</b></div>` +
    `<div class="pulse-track"><i></i></div></div><div class="pulse-latency"><div class="eyebrow" data-ml-text="latencyLabel">Response time</div>` +
    `<strong class="metric">42ms</strong><svg viewBox="0 0 120 25" aria-hidden="true">` +
    `<path d="M0 18L9 16L16 23L25 9L33 17L43 13L53 19L63 5L73 12L85 9L93 15L102 7L120 12" fill="none" stroke="var(--dash-accent)" stroke-width="1.5"/></svg>` +
    `</div></div></div><div class="pulse-footer"><span class="pulse-advice" aria-live="polite">Healthy capacity. No intervention suggested.</span>` +
    `<span class="demo-label">Synthetic telemetry</span></div></section>`),
  css: shared+(`
.pulse{background:radial-gradient(ellipse at 17% 62%,var(--dash-high),var(--dash-surface) 55%,var(--dash-surface));color:var(--dash-ink);` +
    `border:1px solid var(--dash-border);box-shadow:0 20px 48px #0006,inset 0 1px color-mix(in srgb,var(--dash-accent) 20%,transparent)}
.pulse .eyebrow,.pulse .demo-label{color:var(--dash-muted)}.pulse .segmented button{border-color:var(--dash-border);color:var(--dash-muted)}` +
    `.pulse .segmented button[aria-pressed="true"]{background:var(--dash-accent);border-color:var(--dash-accent);color:var(--dash-on-accent)}
.pulse-body{display:grid;grid-template-columns:1.05fr 1fr;gap:14px;align-items:center}.pulse-gauge{position:relative;aspect-ratio:1;max-width:250px;` +
    `width:100%;justify-self:center;background:radial-gradient(circle,var(--dash-high) 37%,transparent 68%);` +
    `filter:drop-shadow(0 0 15px color-mix(in srgb,var(--dash-accent) 10%,transparent))}.pulse-gauge svg{width:100%;height:100%;display:block}.pulse-arc{` +
    `transition:stroke-dasharray var(--duration,.7s) var(--ease,ease);filter:drop-shadow(0 0 6px color-mix(in srgb,var(--dash-accent) 45%,transparent))}` +
    `.pulse-center{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column}.pulse-center span{` +
    `font:9px ui-monospace,monospace;letter-spacing:.12em;color:var(--dash-muted)}.pulse-center strong{font-size:45px;line-height:1.05;letter-spacing:-.09em}` +
    `.pulse-center strong small{font-size:21px;letter-spacing:-.03em;margin-left:2px}.pulse-center .pulse-state{background:var(--dash-high);` +
    `border:1px solid var(--dash-border);padding:4px 6px;border-radius:4px;color:var(--dash-accent-text);margin-top:7px}.pulse[data-peak="true"] .pulse-state{` +
    `color:var(--dash-support-text);background:var(--dash-deep);border-color:var(--dash-support-deep)}
.pulse-resources{display:grid;gap:14px;border:1px solid var(--dash-border);border-radius:12px;padding:13px;background:var(--dash-panel)}.pulse-resource>` +
    `div:first-child{display:flex;justify-content:space-between;font-size:11px;gap:6px}.pulse-resource b{font:11px ui-monospace,monospace;` +
    `color:var(--dash-accent-text)}.pulse-track{background:var(--dash-rail);height:6px;border-radius:8px;margin-top:5px;overflow:hidden}.pulse-track i{` +
    `height:100%;width:50%;display:block;background:linear-gradient(90deg,var(--dash-accent-deep),var(--dash-accent));border-radius:8px;` +
    `transition:width var(--duration,.7s) var(--ease,ease)}.pulse[data-peak="true"] .pulse-track i{` +
    `background:linear-gradient(90deg,var(--dash-accent-deep),var(--dash-support))}
.pulse-latency{display:grid;grid-template-columns:1fr 70px;align-items:end;gap:4px;padding-top:10px;border-top:1px solid var(--dash-border)}` +
    `.pulse-latency .eyebrow{grid-column:1/3;font-size:8px}.pulse-latency strong{font-size:25px;letter-spacing:-.06em;line-height:1}.pulse-latency svg{` +
    `width:70px;height:22px}
.pulse-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:10px;color:var(--dash-muted);` +
    `border-top:1px solid var(--dash-border);margin-top:12px;padding-top:10px}
@media(max-width:480px){.pulse-body{grid-template-columns:1fr 1.05fr;gap:4px}.pulse-center strong{font-size:35px}.pulse-center strong small{font-size:16px}` +
    `.pulse-center span{font-size:8px}.pulse-center .pulse-state{font-size:7px;padding:3px 4px}.pulse-resources{padding:9px;gap:11px}.pulse-latency{` +
    `grid-template-columns:1fr}.pulse-latency .eyebrow{grid-column:1}.pulse-latency svg{display:none}.pulse-footer{font-size:9px;align-items:flex-start}` +
    `.pulse-footer .demo-label{white-space:normal;text-align:right}}
`),
  js: (`{
const root=document.querySelector('.pulse');
const {text:t,number:n,choice:c}=${runtimeSource};
const modes={
Baseline:{load:n('baselineLoad',72,0,100),state:t('baselineState','HEALTHY'),resources:[n('baselineCompute',64,0,100),n('baselineMemory',82,0,100),` +
    `n('baselineNetwork',70,0,100)],latency:n('baselineLatency',42,0,9999),note:t('baselineAdvice',"Healthy capacity. No intervention suggested.")},
Peak:{load:n('peakLoad',94,0,100),state:t('peakState','WATCH'),resources:[n('peakCompute',96,0,100),n('peakMemory',93,0,100),n('peakNetwork',93,0,100)],` +
    `latency:n('peakLatency',116,0,9999),note:t('peakAdvice',"Capacity is tight. Review compute before adding load.")}
};
function update(mode){const v=modes[mode];root.dataset.peak=String(mode==='Peak');` +
    `root.querySelector('.pulse-arc').setAttribute('stroke-dasharray',v.load+' 100');const number=root.querySelector('.pulse-center strong');` +
    `number.replaceChildren(document.createTextNode(v.load));const small=document.createElement('small');small.textContent='%';number.append(small);` +
    `root.querySelector('.pulse-state').textContent=v.state;root.querySelectorAll('.pulse-resource').forEach((r,i)=>{` +
    `r.querySelector('b').textContent=v.resources[i]+'%';r.querySelector('.pulse-track i').style.width=v.resources[i]+'%';});` +
    `root.querySelector('.pulse-latency strong').textContent=v.latency+t('latencyUnit','ms');` +
    `root.querySelector('.pulse-latency path').setAttribute('d',mode==='Peak'?'M0 20L9 18L16 20L25 11L33 13L43 9L53 15L63 4L73 10L85 8L93 5L102 2L120 5':'M0 ` +
    `18L9 16L16 23L25 9L33 17L43 13L53 19L63 5L73 12L85 9L93 15L102 7L120 12');root.querySelector('.pulse-advice').textContent=v.note;` +
    `root.querySelectorAll('[data-load]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.load===mode)));}
root.querySelectorAll('[data-load]').forEach(b=>b.addEventListener('click',()=>update(b.dataset.load)));` +
    `update(c('initialMode','Baseline',['Baseline','Peak']));
}`)
};

const heatmap = {
  id: 'dashboard-signal-matrix',
  title: 'Signal matrix',
  description: 'A tactile, interactive engagement heatmap with accessible per-cell selections and independent time-window data. Built for product and audience analytics.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Horizon / audience intelligence", 45, "Dashboard wording"],
    ["headline", "Headline", "Find the signal.", 45, "Dashboard wording"],
    ["totalLabel", "Total label", "Total sessions", 45, "Dashboard wording"],
    ["cellLabel", "Selected cell label", "Selected cell", 45, "Dashboard wording"],
    ["week0", "Week 1 label", "Week 1", 16, "Dashboard wording"],
    ["week1", "Week 2 label", "Week 2", 16, "Dashboard wording"],
    ["legendLow", "Legend low", "Low", 12, "Dashboard wording"],
    ["legendHigh", "Legend high", "High", 12, "Dashboard wording"],
    ["measure", "Cell measure", "sessions", 28, "Heatmap labels"],
    ["day0", "Row 1", "Mon", 10, "Heatmap labels"],
    ["day1", "Row 2", "Tue", 10, "Heatmap labels"],
    ["day2", "Row 3", "Wed", 10, "Heatmap labels"],
    ["day3", "Row 4", "Thu", 10, "Heatmap labels"],
    ["day4", "Row 5", "Fri", 10, "Heatmap labels"],
    ["day5", "Row 6", "Sat", 10, "Heatmap labels"],
    ["day6", "Row 7", "Sun", 10, "Heatmap labels"],
    ["hour0", "Column 1", "02:00", 10, "Heatmap labels"],
    ["hour1", "Column 2", "06:00", 10, "Heatmap labels"],
    ["hour2", "Column 3", "10:00", 10, "Heatmap labels"],
    ["hour3", "Column 4", "14:00", 10, "Heatmap labels"],
    ["hour4", "Column 5", "18:00", 10, "Heatmap labels"],
    ["hour5", "Column 6", "22:00", 10, "Heatmap labels"]
  ]),
  colorSchema,
  settingsSchema: {
    initialWeek: option('1', 'Initial sample week', [{value: '0', label: 'Week 1'}, {value: '1', label: 'Week 2'}]),
    initialCell: amount(22, 'Initial selected cell (1–42)', 1, 42, 1, 'Initial view'),
    week0Scale: amount(100, 'Week 1 sample scale (%)', 0, 300),
    week1Scale: amount(100, 'Week 2 sample scale (%)', 0, 300)
  },
  html: (`<section class="ml-dash matrix"><header><div><div class="eyebrow" data-ml-text="brand">Horizon / audience intelligence</div><h2 data-ml-text="headline">` +
    `Find the signal.</h2></div><div class="segmented" aria-label="Sample week"><button data-matrix-week="0" aria-pressed="false" data-ml-text="week0">` +
    `Week 1</button><button data-matrix-week="1" aria-pressed="true" data-ml-text="week1">Week 2</button></div></header><div class="matrix-overview"><div>` +
    `<div class="eyebrow" data-ml-text="totalLabel">Total sessions</div><strong class="metric matrix-total">2,482</strong></div>` +
    `<div class="matrix-detail" aria-live="polite"><div class="eyebrow" data-ml-text="cellLabel">Selected cell</div><strong class="metric">148</strong><span>` +
    `Thu · 14:00</span></div></div><div class="matrix-grid" aria-label="Interactive session heatmap"></div><div class="matrix-footer">` +
    `<span class="matrix-legend"><span data-ml-text="legendLow">Low</span> <i></i><i></i><i></i><i></i><i></i> <span data-ml-text="legendHigh">High</span></span>` +
    `<span class="demo-label">Sample sessions · 4-hour windows</span></div></section>`),
  css: shared+(`
.matrix{background:linear-gradient(135deg,var(--dash-surface),var(--dash-panel));color:var(--dash-ink);border:1px solid var(--dash-border);` +
    `box-shadow:0 19px 48px #0004,inset 0 0 0 1px color-mix(in srgb,var(--dash-border) 35%,transparent)}
.matrix .eyebrow{color:var(--dash-muted)}.matrix .segmented button{border-color:var(--dash-border);color:var(--dash-muted)}` +
    `.matrix .segmented button[aria-pressed="true"]{color:var(--dash-on-accent);background:var(--dash-accent);border-color:var(--dash-accent)}
.matrix-overview{display:flex;align-items:end;justify-content:space-between;border-top:1px solid var(--dash-border);padding:10px 0 12px}.matrix-total{` +
    `font-size:44px;line-height:1;letter-spacing:-.08em;color:var(--dash-ink)}.matrix-detail{text-align:right}.matrix-detail strong{display:block;font-size:24px;` +
    `line-height:1.05;letter-spacing:-.05em;color:var(--dash-accent-text)}.matrix-detail span{font-size:11px;color:var(--dash-muted)}
.matrix-grid{display:grid;grid-template-columns:32px repeat(6,minmax(0,1fr));gap:5px;align-items:center;padding-right:2px}.matrix-grid .label{` +
    `font:9px ui-monospace,monospace;color:var(--dash-muted);text-align:center}.matrix-grid .day{text-align:left}
.matrix-cell{width:100%;height:23px;border-radius:4px;border:1px solid color-mix(in srgb,var(--dash-border) 30%,transparent);background:var(--tone);` +
    `box-shadow:inset 0 1px #fff4;transition:transform var(--duration,.7s),box-shadow var(--duration,.7s)}.matrix-cell:hover{transform:translateY(-2px);` +
    `box-shadow:0 4px 8px color-mix(in srgb,var(--dash-accent) 28%,transparent)}.matrix-cell[aria-pressed="true"]{outline:2px solid var(--dash-accent-text);` +
    `outline-offset:2px;box-shadow:0 3px 5px color-mix(in srgb,var(--dash-accent) 24%,transparent)}
.matrix-footer{display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px solid var(--dash-border);margin-top:12px;` +
    `padding-top:9px;color:var(--dash-muted);font-size:10px}.matrix-legend{display:flex;align-items:center;gap:4px}.matrix-legend i{display:inline-block;` +
    `width:11px;height:11px;border-radius:2px;background:var(--dash-tone1)}.matrix-legend i:nth-child(2){background:var(--dash-tone2)}` +
    `.matrix-legend i:nth-child(3){background:var(--dash-tone3)}.matrix-legend i:nth-child(4){background:var(--dash-tone4)}.matrix-legend i:nth-child(5){` +
    `background:var(--dash-support)}
@media(max-width:480px){.matrix-total{font-size:39px}.matrix-grid{grid-template-columns:28px repeat(6,minmax(0,1fr));gap:4px}.matrix-cell{height:21px}` +
    `.matrix-footer{font-size:9px}.matrix-footer .demo-label{white-space:normal;text-align:right}.matrix-legend i{width:8px;height:8px}}
`),
  js: (`{
const root=document.querySelector('.matrix');
const {text:t,number:n,choice:c}=${runtimeSource};
const grid=root.querySelector('.matrix-grid'),days=[t('day0','Mon'),t('day1','Tue'),t('day2','Wed'),t('day3','Thu'),t('day4','Fri'),t('day5','Sat'),` +
    `t('day6','Sun')],hours=[t('hour0','02:00'),t('hour1','06:00'),t('hour2','10:00'),t('hour3','14:00'),t('hour4','18:00'),t('hour5','22:00')],` +
    `tones=["var(--dash-tone1)","var(--dash-tone2)","var(--dash-tone3)","var(--dash-tone4)","var(--dash-support)"];
const seedWeeks=[[10,24,73,96,81,19,12,34,82,112,73,24,18,45,102,126,88,23,14,29,80,105,101,31,11,27,64,98,126,45,9,20,37,71,65,21,6,13,29,53,48,20],[12,28,` +
    `79,112,88,23,17,31,93,133,85,28,18,47,114,151,92,25,21,44,108,148,119,37,16,37,88,124,141,39,10,23,43,73,77,25,8,17,36,61,53,24]];
const weeks=seedWeeks.map((values,i)=>values.map(value=>Math.round(value*n("week"+i+"Scale",100,0,300)/100)));
let week=Number(c("initialWeek","1",["0","1"])),selected=Math.round(n("initialCell",22,1,42))-1;
root.querySelectorAll("[data-matrix-week]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.matrixWeek)===week)));
function select(){root.querySelector('.matrix-detail strong').textContent=weeks[week][selected].toLocaleString('en-US');` +
    `root.querySelector('.matrix-detail span').textContent=days[Math.floor(selected/6)]+' · '+hours[selected%6];grid.querySelectorAll('button').forEach(b=>` +
    `b.setAttribute('aria-pressed',String(Number(b.dataset.cell)===selected)));}
function label(value,extra=''){const node=document.createElement('span');node.className='label '+extra;node.textContent=value;return node;}
function render(){const values=weeks[week],maximum=Math.max(1,...values);root.querySelector('.matrix-total').textContent=values.reduce((sum,v)=>` +
    `sum+v,0).toLocaleString('en-US');const nodes=[label(''),...hours.map(h=>label(h))];days.forEach((day,d)=>{nodes.push(label(day,'day'));hours.forEach((h,i)=>` +
    `{const index=d*6+i,value=values[index],b=document.createElement('button');b.type='button';b.className='matrix-cell';b.dataset.cell=index;` +
    `b.setAttribute('aria-label',day+' '+h+', '+value+' '+t('measure','sessions'));b.title=day+' '+h+' — '+value+' '+t('measure','sessions');` +
    `b.style.setProperty('--tone',tones[Math.min(4,Math.floor(value/maximum*5))]);nodes.push(b);});});grid.replaceChildren(...nodes);select();}
grid.addEventListener('click',e=>{const button=e.target.closest('button[data-cell]');if(button){selected=Number(button.dataset.cell);select();}});
grid.addEventListener('keydown',e=>{const button=e.target.closest('button[data-cell]');if(!button)return;const delta={` +
    `ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];if(delta!==undefined){e.preventDefault();` +
    `const next=Math.max(0,Math.min(41,Number(button.dataset.cell)+delta));selected=next;select();grid.querySelector('[data-cell="'+next+'"]').focus();}});
root.querySelectorAll('[data-matrix-week]').forEach(b=>b.addEventListener('click',()=>{week=Number(b.dataset.matrixWeek);` +
    `root.querySelectorAll('[data-matrix-week]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));render();
}`)
};

const timeline = {
  id: 'dashboard-release-rail',
  title: 'Release rail',
  description: 'A dimensional release pipeline with selectable phases, focusable milestone detail, and a fictional deployment readiness decision.',
  category: 'Dashboards',
  textSchema: words([
    ["brand", "Brand", "Vector / delivery intelligence", 60, "Dashboard wording"],
    ["headline", "Headline", "Release readiness.", 60, "Dashboard wording"],
    ["candidateLabel", "Candidate label (sample)", "CANDIDATE 2.4", 60, "Dashboard wording"],
    ["verifiedLabel", "Completed gates label", "Verified gates", 60, "Dashboard wording"],
    ["currentLabel", "Current gate label", "Current gate", 60, "Dashboard wording"],
    ["evidenceLabel", "Evidence heading", "Evidence", 60, "Dashboard wording"],
    ["footerText", "Footer instruction", "Click any phase to view evidence.", 60, "Dashboard wording"],
    ["phase1Label", "Phase 1 short label", "Build", 18, "Sample phases"],
    ["phase1Title", "Phase 1 heading", "Build", 45, "Sample phases"],
    ["phase1Note", "Phase 1 description", "Compiled candidate artifacts from the selected source revision.", 120, "Sample phases"],
    ["phase2Label", "Phase 2 short label", "Test", 18, "Sample phases"],
    ["phase2Title", "Phase 2 heading", "Test", 45, "Sample phases"],
    ["phase2Note", "Phase 2 description", "Ran the sample automated and regression checks.", 120, "Sample phases"],
    ["phase3Label", "Phase 3 short label", "Stage", 18, "Sample phases"],
    ["phase3Title", "Phase 3 heading", "Stage", 45, "Sample phases"],
    ["phase3Note", "Phase 3 description", "Deployed the candidate into an isolated review environment.", 120, "Sample phases"],
    ["phase4Label", "Phase 4 short label", "Review", 18, "Sample phases"],
    ["phase4Title", "Phase 4 heading", "Review gate", 45, "Sample phases"],
    ["phase4Note", "Phase 4 description", "Approve the release after inspecting the exact staged build.", 120, "Sample phases"],
    ["phase5Label", "Phase 5 short label", "Release", 18, "Sample phases"],
    ["phase5Title", "Phase 5 heading", "Release", 45, "Sample phases"],
    ["phase5Note", "Phase 5 description", "Production transfer is held until the review gate is approved.", 120, "Sample phases"],
    ["passedLabel", "passed status", "Passed", 70, "Sample states"],
    ["pendingLabel", "pending status", "Pending", 70, "Sample states"],
    ["blockedLabel", "blocked status", "Blocked", 70, "Sample states"],
    ["passedEvidence", "passed evidence", "Sample verification complete", 70, "Sample states"],
    ["pendingEvidence", "pending evidence", "No approval recorded", 70, "Sample states"],
    ["blockedEvidence", "blocked evidence", "Previous gate incomplete", 70, "Sample states"],
    ["allComplete", "All complete", "Complete", 70, "Sample states"],
    ["currentNote", "current note", "Human approval pending", 70, "Sample states"],
    ["completeNote", "complete note", "All sample gates complete", 70, "Sample states"],
    ["phasePrefix", "Phase heading", "Phase", 70, "Sample states"],
    ["phase1Evidence", "Phase 1 evidence (default status)", "Artifact checksum verified", 80, "Sample phases"],
    ["phase2Evidence", "Phase 2 evidence (default status)", "18 of 18 checks passed", 80, "Sample phases"],
    ["phase3Evidence", "Phase 3 evidence (default status)", "Preview smoke tests passed", 80, "Sample phases"],
    ["phase4Evidence", "Phase 4 evidence (default status)", "No approval recorded", 80, "Sample phases"],
    ["phase5Evidence", "Phase 5 evidence (default status)", "Previous gate incomplete", 80, "Sample phases"]
  ]),
  colorSchema,
  settingsSchema: {completedGates: amount(3, 'Completed gates', 0, 5, 1, 'Sample values'), initialPhase: option('3', 'Initial inspected phase', [{value: '0', label: 'Phase 1'}, {value: '1', label: 'Phase 2'}, {value: '2', label: 'Phase 3'}, {value: '3', label: 'Phase 4'}, {value: '4', label: 'Phase 5'}])},
  html: (`<section class="ml-dash release"><header><div><div class="eyebrow" data-ml-text="brand">Vector / delivery intelligence</div><h2 data-ml-text="headline">` +
    `Release readiness.</h2></div><span class="demo-label release-badge" data-ml-text="candidateLabel">CANDIDATE 2.4</span></header>` +
    `<div class="release-overview"><div><div class="eyebrow" data-ml-text="verifiedLabel">Verified gates</div><strong class="metric"><b data-release-gates>3</b>` +
    `<span> / 5</span></strong></div><div class="release-callout"><span class="eyebrow" data-ml-text="currentLabel">Current gate</span><b>Review</b><small>` +
    `Human approval pending</small></div></div><div class="release-track" aria-label="Release phases"><button data-phase="0" aria-pressed="false" class="done">` +
    `<i>✓</i><span data-ml-text="phase1Label">Build</span></button><button data-phase="1" aria-pressed="false" class="done"><i>✓</i>` +
    `<span data-ml-text="phase2Label">Test</span></button><button data-phase="2" aria-pressed="false" class="done"><i>✓</i><span data-ml-text="phase3Label">` +
    `Stage</span></button><button data-phase="3" aria-pressed="true" class="current"><i>4</i><span data-ml-text="phase4Label">Review</span></button>` +
    `<button data-phase="4" aria-pressed="false"><i>5</i><span data-ml-text="phase5Label">Release</span></button></div>` +
    `<div class="release-inspector" aria-live="polite"><div class="release-detail"><div class="eyebrow">Phase 04 / 05</div><h3>Review gate</h3><p>` +
    `Approve the release after inspecting the exact staged build.</p></div><div class="release-evidence"><div class="eyebrow" data-ml-text="evidenceLabel">` +
    `Evidence</div><strong>Pending</strong><p>No approval recorded</p></div></div><div class="release-footer"><span data-ml-text="footerText">` +
    `Click any phase to view evidence.</span><span class="demo-label">Fictional delivery pipeline</span></div></section>`),
  css: shared+(`
.release{background:radial-gradient(ellipse at 86% 0%,var(--dash-high),var(--dash-surface) 50%,var(--dash-surface));color:var(--dash-ink);` +
    `border:1px solid var(--dash-border);box-shadow:0 20px 45px #0006,inset 0 1px color-mix(in srgb,var(--dash-accent) 20%,transparent)}
.release .eyebrow{color:var(--dash-accent-text)}.release-badge{border:1px solid var(--dash-border);border-radius:4px;padding:5px 6px;` +
    `color:var(--dash-accent-text)}
.release-overview{display:flex;align-items:end;justify-content:space-between;gap:10px;border-top:1px solid var(--dash-border);padding-top:11px}` +
    `.release-overview strong{font-size:45px;line-height:1;letter-spacing:-.08em}.release-overview strong span{font-size:26px;color:var(--dash-accent-text);` +
    `letter-spacing:-.05em}.release-callout{border-left:2px solid var(--dash-accent);padding-left:10px;display:grid;gap:2px}.release-callout b{font-size:17px}` +
    `.release-callout small{font-size:10px;color:var(--dash-muted)}
.release-track{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;position:relative;margin:18px 0}.release-track:before{content:"";` +
    `position:absolute;left:10%;right:10%;top:23px;height:2px;` +
    `background:linear-gradient(90deg,var(--dash-accent) 0 var(--completed-percent,63%),var(--dash-rail) var(--completed-percent,63%));z-index:-1}` +
    `.release-track button{min-width:0;overflow-wrap:anywhere;display:grid;justify-items:center;gap:7px;padding:0 0 5px;border:none;background:none;` +
    `font-size:10px;letter-spacing:0}.release-track button i{display:grid;place-items:center;width:46px;aspect-ratio:1;font-size:17px;font-style:normal;` +
    `color:var(--dash-ink);text-shadow:0 1px #0005;background:linear-gradient(140deg,var(--dash-high),var(--dash-deep));border:1px solid var(--dash-border);` +
    `border-radius:11px;box-shadow:5px 7px 16px #0007,inset 0 1px #fff3;transition:transform var(--duration,.7s),box-shadow var(--duration,.7s)}` +
    `.release-track .done i{color:var(--dash-on-accent);background:linear-gradient(140deg,var(--dash-accent-high),var(--dash-accent-deep));` +
    `border-color:var(--dash-accent);text-shadow:none}.release-track .current i{color:var(--dash-on-support);` +
    `background:linear-gradient(145deg,var(--dash-support),var(--dash-support-deep));border-color:var(--dash-support)}` +
    `.release-track button[aria-pressed="true"] i{transform:translateY(-4px) scale(1.08);` +
    `box-shadow:0 0 16px color-mix(in srgb,var(--dash-accent) 34%,transparent),5px 10px 15px #0009,inset 0 1px #fff5;outline:1px solid var(--dash-accent);` +
    `outline-offset:3px}.release-track button[aria-pressed="true"] span{color:var(--dash-accent-text);font-weight:700}
.release-inspector{display:grid;grid-template-columns:1.5fr 1fr;gap:1px;border:1px solid var(--dash-border);border-radius:10px;overflow:hidden;` +
    `background:var(--dash-border);min-height:92px}.release-detail,.release-evidence{padding:12px;` +
    `background:linear-gradient(135deg,var(--dash-high),var(--dash-deep))}.release-inspector h3{font-size:17px;letter-spacing:-.04em;margin:4px 0}` +
    `.release-inspector p{font-size:11px;color:var(--dash-muted);line-height:1.4}.release-evidence strong{font-size:20px;line-height:1.1;display:block;` +
    `color:var(--dash-accent-text);margin:5px 0}
.release-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;font-size:10px;color:var(--dash-muted)}
@media(max-width:480px){.release-track{gap:4px;margin:16px 0}.release-track button i{width:37px;border-radius:8px;font-size:14px}.release-track:before{` +
    `top:19px}.release-track button{font-size:9px}.release-inspector{grid-template-columns:1.2fr 1fr}.release-detail,.release-evidence{padding:9px}` +
    `.release-inspector h3{font-size:14px}.release-inspector p{font-size:10px}.release-evidence strong{font-size:16px}.release-footer{font-size:9px;` +
    `align-items:flex-start}.release-footer .demo-label{white-space:normal;text-align:right}}
`),
  js: (`{
const root=document.querySelector('.release');
const {text:t,number:n,choice:c}=${runtimeSource};
const phases=[
[t('phase1Label',"Build"),t('phase1Title',"Build"),t('phase1Note',"Compiled candidate artifacts from the selected source revision."),t('phase1Evidence',` +
    `"Artifact checksum verified")],
[t('phase2Label',"Test"),t('phase2Title',"Test"),t('phase2Note',"Ran the sample automated and regression checks."),t('phase2Evidence',"18 of 18 checks ` +
    `passed")],
[t('phase3Label',"Stage"),t('phase3Title',"Stage"),t('phase3Note',"Deployed the candidate into an isolated review environment."),t('phase3Evidence',` +
    `"Preview smoke tests passed")],
[t('phase4Label',"Review"),t('phase4Title',"Review gate"),t('phase4Note',"Approve the release after inspecting the exact staged build."),t('phase4Evidence',` +
    `"No approval recorded")],
[t('phase5Label',"Release"),t('phase5Title',"Release"),t('phase5Note',"Production transfer is held until the review gate is approved."),t('phase5Evidence',` +
    `"Previous gate incomplete")]
];
const completed=Math.round(n("completedGates",3,0,5));
const phaseStatus=i=>i<completed?"passed":i===completed?"pending":"blocked";
const defaultStatus=i=>i<3?"passed":i===3?"pending":"blocked";
const statusLabel=status=>t(status+"Label",({passed:"Passed",pending:"Pending",blocked:"Blocked"})[status]);
const evidenceFor=(i,status)=>status===defaultStatus(i)?phases[i][3]:t(status+"Evidence",({` +
    `passed:"Sample verification complete",pending:"No approval recorded",blocked:"Previous gate incomplete"})[status]);
root.querySelector("[data-release-gates]").textContent=completed;` +
    `root.querySelector(".release-callout b").textContent=completed===5?t("allComplete","Complete"):phases[completed][0];` +
    `root.querySelector(".release-callout small").textContent=completed===5?t("completeNote","All sample gates complete"):t("currentNote","Human approval ` +
    `pending");root.querySelector(".release-track").style.setProperty("--completed-percent",Math.min(100,completed*25)+"%");
root.querySelectorAll("[data-phase]").forEach(button=>{const i=Number(button.dataset.phase),status=phaseStatus(i);` +
    `button.classList.toggle("done",status==="passed");button.classList.toggle("current",status==="pending");` +
    `button.querySelector("i").textContent=status==="passed"?"✓":i+1;});
function select(index){const v=phases[index],status=phaseStatus(index);` +
    `root.querySelector('.release-detail .eyebrow').textContent=t('phasePrefix','Phase')+' 0'+(index+1)+' / 05';` +
    `root.querySelector('.release-detail h3').textContent=v[1];root.querySelector('.release-detail p').textContent=v[2];` +
    `root.querySelector('.release-evidence strong').textContent=statusLabel(status);` +
    `root.querySelector('.release-evidence p').textContent=evidenceFor(index,status);root.querySelectorAll('[data-phase]').forEach(b=>` +
    `b.setAttribute('aria-pressed',String(Number(b.dataset.phase)===index)));}
root.querySelectorAll('[data-phase]').forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.phase))));` +
    `select(Number(c("initialPhase","3",["0","1","2","3","4"])));
}`)
};

export const effects = [operations, prism, dependency, pulse, heatmap, timeline];
