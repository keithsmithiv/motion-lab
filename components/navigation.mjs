const shared = (`
.stage {background:var(--base,var(--surface))}

.stage .mn { width: min(100%, 366px); height: 265px; box-sizing: border-box; border-radius: 23px;` +
  ` border: 1px solid color-mix(in srgb, var(--ink) 13%, transparent); background: var(--surface); color: var(--readable-ink,var(--ink)); position: relative;` +
  ` overflow: hidden; display: flex; flex-direction: column; font: 12px/1.45 system-ui, sans-serif; box-shadow: 0 16px 38px #0002; }
.stage .mn * { box-sizing: border-box; }
.stage .mn button { font: inherit; color: inherit; cursor: pointer; padding: 8px; min-height: 40px; border: 0; background: transparent; border-radius: 11px;` +
  ` }
.stage .mn button:focus-visible, .stage .mn [tabindex]:focus-visible, .stage .mn a:focus-visible { outline: 2px solid var(--focus-ring,var(--accent));` +
  ` outline-offset: 3px; }
.stage .mn svg { width: 20px; height: 20px; stroke: currentColor; stroke-width: 1.7; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.stage .mn .mn-label { text-transform: uppercase; letter-spacing: .13em; font-size: 10px; font-weight: 700; color:var(--readable-muted,var(--muted)); }
.stage .mn .mn-top { display: flex; align-items: center; padding: 14px 18px 0; justify-content: space-between; gap: 10px; }
.stage .mn h3 { overflow-wrap:anywhere; margin: 0; font-size: 24px; letter-spacing: -.05em; font-weight: 650; line-height: 1.12; }
.stage .mn .mn-muted { color:var(--readable-muted,var(--muted)); }
.stage .mn .mn-note { overflow-wrap:anywhere; font-size: 11px; color:var(--readable-muted,var(--muted)); margin: 5px 0; }
.stage .mn .mn-card { border: 1px solid color-mix(in srgb, var(--ink) 10%, transparent); border-radius: 17px;` +
  ` background: color-mix(in srgb, var(--accent) 6%, var(--surface)); padding: 12px 14px; }
.stage .mn .mn-card strong { overflow-wrap:anywhere; display: block; font-size: 14px; }
.stage .mn .mn-card p { overflow-wrap:anywhere; margin: 3px 0 0; }
.stage .mn .mn-indicator { background: var(--accent); width: 7px; height: 7px; display: inline-block; border-radius: 50%; vertical-align: middle;` +
  ` margin-right: 4px; }
.stage .mn .mn-screen { padding: 16px 18px; }
.stage .mn [hidden] { display: none !important; }
@media(prefers-reduced-motion: reduce) { .stage .mn *, .stage .mn *::before, .stage .mn *::after { animation-duration: 0s !important;` +
  ` transition-duration: 0s !important; scroll-behavior: auto !important; } }
`);
const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const house = icon('<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9v11h13V9M10 20v-6h4v6"/>');
const grid = icon('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>');
const person = icon('<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-1.3a8 8 0 0 1 16 0V21"/>');
const bell = icon('<path d="M5 17c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7zM10 20a2 2 0 0 0 4 0"/>');
const bookmark = icon('<path d="M6 3h12v18l-6-4-6 4z"/>');
const compass = icon('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>');
const menu = icon('<path d="M4 7h16M4 12h16M4 17h11"/>');
const close = icon('<path d="m6 6 12 12M18 6 6 18"/>');
const arrow = icon('<path d="m9 5 7 7-7 7"/>');
const sections = ['Overview', 'Collections', 'Profile'];
const panelData = [
  ['TODAY / 01', 'Good morning', 'Your personal space, simplified.', 'Your focus', 'Three priorities are waiting.'],
  ['LIBRARY / 02', 'Collections', 'Everything in its right place.', 'Saved places', 'Your favourites, ready to revisit.'],
  ['PERSONAL / 03', 'Profile', 'A space that belongs to you.', 'Preferences', 'Manage your experience.']
];
const field = (initial, label, limit = 80, group = 'Copy') => ({initial, label, limit, group});
const paletteColors = {
  base: {initial: 'surface', label: 'Canvas background', token: '--base'},
  surface: {initial: 'surface', label: 'Panel surface', token: '--surface'},
  ink: {initial: 'ink', label: 'Text and icons', token: '--ink'},
  muted: {initial: 'muted', label: 'Secondary text', token: '--muted'}
};
const initialTab = {
  type: 'select',
  initial: 0,
  options: ['First', 'Second', 'Third'].map((label, value) => ({label, value})),
  label: 'Initial destination'
};
const numberSetting = (initial, min, max, step, label) => ({type: 'number', initial, min, max, step, label});
const floatingCopy = Object.fromEntries(panelData.flatMap((panel, i) => [
  ['tab'+i, field(sections[i], `Tab ${i+1}`, 18, 'Destinations')],
  ['section'+i, field(panel[0], `Tab ${i+1} section`, 27, 'Destinations')],
  ['heading'+i, field(panel[1], `Tab ${i+1} heading`, 38, 'Destinations')],
  ['intro'+i, field(panel[2], `Tab ${i+1} description`, 65, 'Destinations')],
  ['card'+i, field(panel[3], `Tab ${i+1} card title`, 32, 'Destinations')],
  ['note'+i, field(panel[4], `Tab ${i+1} card text`, 58, 'Destinations')]
]));
const iconData = [[compass, 'Discover', 'Your next favourite find.'], [bookmark, 'Saved', 'Return to the things you love.'], [bell, 'Updates', 'See what changed since your last visit.']];
const iconCopy = Object.fromEntries(iconData.flatMap(([, label, note], i) => [['label'+i, field(label, `Destination ${i+1} label`, 20, 'Destinations')], ['note'+i, field(note, `Destination ${i+1} description`, 65, 'Destinations')]]));
const articleData = [
  ['01', 'Slow mornings', 'Make space for the first coffee.'],
  ['02', 'A new route', 'Find a familiar street from a different angle.'],
  ['03', 'Stay curious', 'A small detour often becomes the best part.'],
  ['04', 'Look closer', 'Notice the details hidden in plain sight.']
];
const articleCopy = Object.fromEntries(articleData.flatMap(([n, title, note], i) => [['articleNumber'+i, field(n, `Article ${i+1} reference`, 12, 'Articles')], ['articleTitle'+i, field(title, `Article ${i+1} title`, 42, 'Articles')], ['articleNote'+i, field(note, `Article ${i+1} description`, 90, 'Articles')]]));
const drawerData = [['Studio', house, 'Work with intention.'], ['Library', bookmark, 'Collect the things that matter.'], ['Activity', bell, 'Keep track of the latest work.']];
const drawerCopy = Object.fromEntries(drawerData.flatMap(([label, , note], i) => [['label'+i, field(label, `Destination ${i+1} label`, 24, 'Destinations')], ['note'+i, field(note, `Destination ${i+1} description`, 60, 'Destinations')]]));
const panel = panelData.map((p, i) => `<section id="mn-p${i}" role="tabpanel" aria-labelledby="mn-tab${i}" ${i?'hidden':''}><div class="mn-label" data-ml-text="section${i}">${p[0]}</div><h3 data-ml-text="heading${i}">${p[1]}</h3><p class="mn-note" data-ml-text="intro${i}">${p[2]}</p><div class="mn-card"><strong><span class="mn-indicator"></span><span data-ml-text="card${i}">${p[3]}</span></strong><p class="mn-muted" data-ml-text="note${i}">${p[4]}</p></div></section>`).join('');
export const effects = [
  {
    id: 'nav-floating-pill',
    title: 'Floating pill',
    description: 'A compact navigation bar with a liquid selection capsule that glides between destinations.',
    category: 'Navigation',
    textSchema: floatingCopy,
    colorSchema: paletteColors,
    settingsSchema: {initialTab},
    html: `<div class="mn mn-pill"><div class="mn-screen">${panel}</div><div class="mn-pill-tabs" role="tablist" aria-label="Sections"><span class="mn-pill-marker" aria-hidden="true"></span>${[house,grid,person].map((s,i)=>`<button id="mn-tab${i}" role="tab" aria-controls="mn-p${i}" aria-selected="${!i}" tabindex="${i?-1:0}">${s}<span data-ml-text="tab${i}">${sections[i]}</span></button>`).join('')}</div></div>`,
    css: shared + (`.stage .mn-pill .mn-screen{padding: 19px 19px 72px}.stage .mn-pill h3{margin-top:4px}.stage .mn-pill .mn-card{margin-top:14px}.stage .mn-pill-tabs{` +
      `position:absolute;bottom:13px;left:13px;right:13px;display:grid;grid-template-columns:repeat(3,1fr);padding:5px;gap:0;` +
      `background:color-mix(in srgb,var(--ink) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--ink) 9%,transparent);border-radius:50px}` +
      `.stage .mn-pill-tabs button{z-index:1;position:relative;display:flex;align-items:center;justify-content:center;gap:4px;font-size:10px;min-height:44px}` +
      `.stage .mn-pill-tabs button span{min-width:0;overflow-wrap:anywhere}.stage .mn-pill-tabs button svg{width:17px;height:17px;flex:none}` +
      `.stage .mn-pill-tabs button[aria-selected=true]{font-weight:750}.stage .mn-pill-marker{position:absolute;left:5px;top:5px;bottom:5px;` +
      `width:calc((100% - 10px)/3);border-radius:50px;background:var(--surface);box-shadow:0 4px 12px #0002,inset 0 -2px var(--accent);` +
      `transform:translateX(calc(var(--index,0)*100%));transition:transform var(--duration,350ms) var(--ease,cubic-bezier(.2,.8,.2,1))}`),
    js: (`const config=globalThis.motionLabConfig?.settings||{};const root=document.querySelector('.mn-pill');const tabs=[...root.querySelectorAll('[role=tab]')];` +
      `let current=0;function select(i,focus=false){current=(i+tabs.length)%tabs.length;tabs.forEach((b,j)=>{const selected=j===current;` +
      `b.setAttribute('aria-selected',selected);b.tabIndex=selected?0:-1;root.querySelector('#'+b.getAttribute('aria-controls')).hidden=!selected});` +
      `root.style.setProperty('--index',current);if(focus)tabs[current].focus()}tabs.forEach((b,i)=>{b.addEventListener('click',()=>select(i));` +
      `b.addEventListener('keydown',e=>{let next;switch(e.key){case'ArrowRight':next=current+1;break;case'ArrowLeft':next=current-1;break;case'Home':next=0;break;` +
      `case'End':next=tabs.length-1;break;default:return}e.preventDefault();select(next,true)})});select(Number(config.initialTab)||0);`)
  },
  {
    id: 'nav-animated-icons',
    title: 'Animated icons',
    description: 'Small, expressive icon gestures signal the active destination without relying on motion or colour alone.',
    category: 'Navigation',
    textSchema: {...iconCopy, kicker: field("The daily edit", "Section title", 32)},
    colorSchema: paletteColors,
    settingsSchema: {initialTab},
    html: (`<div class="mn mn-icons"><div class="mn-top"><span class="mn-label" data-ml-text="kicker">The daily edit</span><span class="mn-muted">01 / 03</span></div>` +
      `<div class="mn-icon-body"><div class="mn-icon-preview" aria-hidden="true">${compass}</div><h3>Discover</h3><p class="mn-note">Your next favourite find.</p></div><nav class="mn-icon-nav" aria-label="Daily edit">${iconData.map(([s,t,d],i)=>`<button type="button" aria-pressed="${!i}" data-description="${d}">${s}<span data-ml-text="label${i}">${t}</span></button>`).join('')}</nav></div>`),
    css: shared + (`.stage .mn-icons .mn-icon-body{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}` +
      `.stage .mn-icon-preview{border-radius:24px;background:color-mix(in srgb,var(--accent) 16%,var(--surface));display:grid;place-items:center;width:65px;` +
      `height:65px;margin:5px 0 10px;color:var(--readable-ink,var(--ink))}.stage .mn-icon-preview svg{height:34px;width:34px}.stage .mn-icon-nav{display:grid;` +
      `grid-template-columns:repeat(3,1fr);border-top:1px solid color-mix(in srgb,var(--ink) 10%,transparent);padding:5px 12px 8px}.stage .mn-icon-nav button{` +
      `display:flex;align-items:center;flex-direction:column;gap:4px;position:relative;min-height:56px}.stage .mn-icon-nav button[aria-pressed=true]{` +
      `font-weight:750;background:color-mix(in srgb,var(--accent) 9%,var(--surface))}.stage .mn-icon-nav button[aria-pressed=true]::after{content:"";height:3px;` +
      `width:15px;border-radius:4px;background:var(--accent);position:absolute;bottom:2px}.stage .mn-icons .mn-bounce svg{` +
      `animation:mn-icon-bounce calc(var(--duration,700ms)*.629) var(--ease,cubic-bezier(.2,.8,.2,1)) both}@keyframes mn-icon-bounce{0%{` +
      `transform:scale(.8) translateY(5px) rotate(-12deg)}45%{transform:scale(1.18) translateY(-4px) rotate(9deg)}75%{transform:scale(.95) rotate(-3deg)}100%{` +
      `transform:none}}`),
    js: (`const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const root=document.querySelector('.mn-icons'),buttons=[...root.querySelectorAll('.mn-icon-nav button')],preview=root.querySelector('.mn-icon-preview');
function animate(el){el.classList.remove('mn-bounce');void el.offsetWidth;el.classList.add('mn-bounce')}
function select(i,motion=true){const b=buttons[i];buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));` +
      `root.querySelector('.mn-top .mn-muted').textContent='0'+(i+1)+' / 03';root.querySelector('h3').textContent=b.querySelector('span').textContent;` +
      `root.querySelector('.mn-note').textContent=copy['note'+i]??b.dataset.description;preview.replaceChildren(b.querySelector('svg').cloneNode(true));if(motion){` +
      `animate(b);animate(preview)}}
buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(Number(config.initialTab)||0,false);`)
  },
  {
    id: 'nav-collapsing-title',
    title: 'Collapsing title',
    description: 'Scroll inside the app to watch its editorial title compress into a persistent navigation header.',
    category: 'Navigation',
    textSchema: {
      ...articleCopy,
      kicker: field('Field notes • 04', 'Section title', 30),
      titleFirst: field('Small', 'First title line', 24),
      titleSecond: field(' adventures.', 'Second title line', 34),
      collapseLabel: field('Collapse title', 'Collapse button', 22),
      expandLabel: field('Expand title', 'Expand button', 22),
      hint: field('Scroll or use the header button.', 'Interaction hint', 65)
    },
    colorSchema: paletteColors,
    settingsSchema: {collapseAt: numberSetting(73, 40, 120, 1, 'Scroll threshold (px)')},
    html: (`<div class="mn mn-collapse"><div class="mn-collapse-scroll" tabindex="0" role="region" aria-label="Scrollable article"><header class="mn-collapse-head">` +
      `<div class="mn-collapse-line"><span class="mn-label" data-ml-text="kicker">Field notes • 04</span>` +
      `<button type="button" data-toggle aria-controls="mn-title"><span data-ml-text="collapseLabel">Collapse title</span> ${arrow}</button></div><h3 id="mn-title"><span data-ml-text="titleFirst">Small</span><br class="mn-title-break"><span data-ml-text="titleSecond"> adventures.</span>` +
      `</h3></header><section id="mn-story" class="mn-collapse-body"><p class="mn-note" data-ml-text="hint">Scroll or use the header button.</p>${articleData.map(([n,t,d],i)=>`<article class="mn-card"><span class="mn-label" data-ml-text="articleNumber${i}">${n}</span><strong data-ml-text="articleTitle${i}">${t}</strong><p class="mn-muted" data-ml-text="articleNote${i}">${d}</p></article>`).join('')}</section></div></div>`),
    css: shared+(`.stage .mn-collapse-scroll{height:100%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;overflow-anchor:none}.stage .mn-collapse-head{` +
      `position:sticky;top:0;z-index:2;padding:10px 18px 8px;background:var(--surface);box-shadow:0 5px 12px color-mix(in srgb,var(--ink) 6%,transparent)}` +
      `.stage .mn-collapse-line{display:flex;align-items:center;justify-content:space-between}.stage .mn-collapse-line button{display:flex;align-items:center;` +
      `gap:2px;font-size:10px}.stage .mn-collapse-line svg{width:14px;height:14px;transform:rotate(90deg);` +
      `transition:transform var(--duration,350ms) var(--ease,ease)}.stage .mn-collapse-head h3{font-size:35px;line-height:.95;display:block;min-height:73px;` +
      `transform-origin:left center;transition:min-height var(--duration,350ms) var(--ease,ease),font-size var(--duration,350ms) var(--ease,ease)}` +
      `.stage .mn-collapse.compact .mn-collapse-head h3{font-size:20px;min-height:24px}.stage .mn-collapse.compact .mn-title-break{display:none}` +
      `.stage .mn-collapse.compact .mn-collapse-line svg{transform:rotate(-90deg)}.stage .mn-collapse-body{padding:12px 18px;display:grid;gap:10px}` +
      `.stage .mn-collapse-body article{min-height:77px}`),
    js: (`const copy=globalThis.motionLabConfig?.text||{},config=globalThis.motionLabConfig?.settings||{};const threshold=Number(config.collapseAt)||73;` +
      `const root=document.querySelector('.mn-collapse');const scroller=root.querySelector('.mn-collapse-scroll');const button=root.querySelector('[data-toggle]');` +
      `let compact=false;function setCompact(value){if(value===compact)return;compact=value;root.classList.toggle('compact',value);` +
      `button.querySelector('span').textContent=value?(copy.expandLabel ?? 'Expand title'):(copy.collapseLabel ?? 'Collapse title')}` +
      `scroller.addEventListener('scroll',()=>{if(!compact&&scroller.scrollTop>threshold)setCompact(true);else if(compact&&scroller.scrollTop<8)setCompact(false)}` +
      `,{passive:true});button.addEventListener('click',()=>{if(compact){scroller.scrollTop=0;setCompact(false)}else{scroller.scrollTop=threshold+17;` +
      `setCompact(true)}});`)
  },
  {
    id: 'nav-slide-over',
    title: 'Slide-over side menu',
    description: 'A contextual drawer slides in above the current screen with a dimmed backdrop and a clear exit.',
    category: 'Navigation',
    textSchema: {
      ...drawerCopy,
      kicker: field('Workspace / North', 'Section title', 32),
      card: field("Today's momentum", 'Card title', 34),
      cardNote: field('Choose another section from the menu.', 'Card description', 65),
      menuHeading: field('Navigate', 'Menu heading', 24)
    },
    colorSchema: paletteColors,
    settingsSchema: {initialTab, drawerWidth: numberSetting(76, 60, 90, 1, 'Drawer width (%)')},
    html: (`<div class="mn mn-drawer"><div class="mn-drawer-main"><div class="mn-top"><span class="mn-label" data-ml-text="kicker">Workspace / North</span>` +
      `<button type="button" data-open aria-label="Open navigation menu" aria-expanded="false" aria-controls="mn-menu">${menu}</button></div><div class="mn-screen"><h3>Studio</h3><p class="mn-note">Work with intention.</p><div class="mn-card"><strong><span class="mn-indicator">` +
      `</span><span data-ml-text="card">Today's momentum</span></strong><p class="mn-muted" data-ml-text="cardNote">Choose another section from the menu.</p></div>` +
      `</div></div><button type="button" data-backdrop aria-label="Close menu" tabindex="-1" hidden></button>` +
      `<div id="mn-menu" class="mn-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="mn-menu-title" inert hidden><div class="mn-drawer-head">` +
      `<strong id="mn-menu-title" data-ml-text="menuHeading">Navigate</strong><button type="button" data-close aria-label="Close navigation menu">${close}</button></div><nav aria-label="Workspace">${drawerData.map(([label,s],i)=>`<button type="button" data-section="${label}" ${i?'':'aria-current="page"'}>${s}<span data-ml-text="label${i}">${label}</span>${arrow}</button>`).join('')}</nav></div></div>`),
    css: shared+(`.stage .mn-drawer .mn-card{margin-top:20px}.stage .mn-drawer [data-backdrop]{position:absolute;inset:0;background:#05090b72;border-radius:0;z-index:3;` +
      `opacity:0;transition:opacity var(--duration,350ms) var(--ease,ease)}.stage .mn-drawer-panel{position:absolute;left:0;top:0;bottom:0;` +
      `width:var(--drawer-width,76%);z-index:4;background:var(--surface);padding:14px;box-shadow:10px 0 25px #0003;border-radius:0 22px 22px 0;` +
      `transform:translateX(-105%);transition:transform var(--duration,350ms) var(--ease,cubic-bezier(.2,.8,.2,1))}.stage .mn-drawer.is-open .mn-drawer-panel{` +
      `transform:none}.stage .mn-drawer.is-open [data-backdrop]{opacity:1}.stage .mn-drawer-head{display:flex;align-items:center;justify-content:space-between;` +
      `padding-left:9px;margin-bottom:10px;font-size:17px;letter-spacing:-.02em}.stage .mn-drawer-panel nav{display:grid;gap:5px}` +
      `.stage .mn-drawer-panel nav button{display:flex;align-items:center;gap:10px;min-height:48px;text-align:left}` +
      `.stage .mn-drawer-panel nav button svg:last-child{margin-left:auto;width:16px;height:16px;color:var(--readable-muted,var(--muted))}` +
      `.stage .mn-drawer-panel nav button[aria-current=page]{background:color-mix(in srgb,var(--accent) 15%,var(--surface));font-weight:700}`),
    js: (`const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};const root=document.querySelector('.mn-drawer');` +
      `root.style.setProperty('--drawer-width',(Number(config.drawerWidth)||76)+'%');const panel=root.querySelector('.mn-drawer-panel');` +
      `const backdrop=root.querySelector('[data-backdrop]');const open=root.querySelector('[data-open]');const close=root.querySelector('[data-close]');` +
      `const main=root.querySelector('.mn-drawer-main');const sections=[...panel.querySelectorAll('[data-section]')];let opened=false;let hideTimeout;` +
      `function setOpen(value){if(value===opened)return;opened=value;clearTimeout(hideTimeout);open.setAttribute('aria-expanded',value);if(value){` +
      `panel.hidden=false;backdrop.hidden=false;panel.inert=false;main.inert=true;void panel.offsetWidth;root.classList.add('is-open');close.focus()}else{` +
      `root.classList.remove('is-open');panel.inert=true;main.inert=false;open.focus();const time=getComputedStyle(panel).transitionDuration;` +
      `const delay=time.endsWith('ms')?parseFloat(time):parseFloat(time)*1000;if(!delay){panel.hidden=true;backdrop.hidden=true}else{hideTimeout=setTimeout(()=>{` +
      `if(!opened){panel.hidden=true;backdrop.hidden=true}},delay+60)}}}open.addEventListener('click',()=>setOpen(true));close.addEventListener('click',()=>` +
      `setOpen(false));backdrop.addEventListener('click',()=>setOpen(false));function select(i){const b=sections[i];sections.forEach(x=>` +
      `x.removeAttribute('aria-current'));b.setAttribute('aria-current','page');main.querySelector('h3').textContent=b.querySelector('span').textContent;` +
      `main.querySelector('.mn-note').textContent=copy['note'+i]??['Work with intention.','Collect the things that matter.','Keep track of the latest work.'][i]}` +
      `sections.forEach((b,i)=>b.addEventListener('click',()=>{select(i);setOpen(false)}));select(Number(config.initialTab)||0);root.addEventListener('keydown',e=>` +
      `{if(!opened)return;if(e.key==='Escape'){e.preventDefault();setOpen(false)}else if(e.key==='Tab'){const focusable=[close,...sections];` +
      `if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable.at(-1).focus()}` +
      `else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();focusable[0].focus()}}});`)
  }
];
