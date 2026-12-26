import { effects as sculptures } from './sculpture.mjs';
const field = (initial, label, limit = 64) => ({initial, label, limit});
const color = (initial, token, label) => ({initial, token, label});
const number = (initial, min, max, step, label) => ({type: 'number', initial, min, max, step, label});
const toggle = (initial, label) => ({type: 'toggle', initial, label});
const paletteRoles = {
  base: color('base', '--base', 'Canvas background'),
  surface: color('surface', '--surface', 'Control surface'),
  ink: color('ink', '--ink', 'Text'),
  muted: color('muted', '--muted', 'Secondary text')
};
const colorRoles = roles => ({...paletteRoles, ...roles});
export const effects = [
  sculptures[0],
  {
    id: 'eclipse-chapters',
    title: 'Eclipse / Three Acts',
    description: 'Scroll or keyboard-scrub a three-act optical film; a single clamped progress value drives its exact forward and reverse composition.',
    category: 'Cinematic 3D',
    textSchema: {
      kicker: field('LIGHT STUDIES / 02', 'Study label'),
      act1Line1: field('Before', 'First act line 1'),
      act1Line2: field('the light.', 'First act line 2'),
      act1Label: field('01 / APPROACH', 'First act label'),
      act2Line1: field('Through', 'Second act line 1'),
      act2Line2: field('the shadow.', 'Second act line 2'),
      act2Label: field('02 / TOTALITY', 'Second act label'),
      act3Line1: field('Return', 'Third act line 1'),
      act3Line2: field('to radiance.', 'Third act line 2'),
      act3Label: field('03 / EMERGENCE', 'Third act label'),
      progress: field('Film progress', 'Slider label'),
      scrollHint: field('Scroll inside to scrub the sequence ↕', 'Scroll instruction')
    },
    colorSchema: colorRoles({
      scene: color('surface', '--ec-scene', 'Scene background'),
      light: color('accent', '--ec-light', 'Disc light'),
      orbit: color('#A98ADB', '--ec-orbit', 'Orbital ring'),
      sceneText: color('ink', '--ec-text', 'Scene text')
    }),
    settingsSchema: {initialProgress: number(0, 0, 100, 1, 'Initial film progress (%)')},
    html: (`<section class="ec"><div class="ec-film"><div class="ec-noise"></div><div class="ec-orbit"><i></i><i></i><i></i></div><div class="ec-disc"></div>` +
      `<div class="ec-horizon"></div><div class="ec-copy"><small data-ml-text="kicker">LIGHT STUDIES / 02</small><strong>Before<br>the light.</strong><span>` +
      `01 / APPROACH</span></div><div class="ec-meter"><i></i></div></div><div class="ec-tools"><label><span data-ml-text="progress">Film progress</span>` +
      ` <input type="range" min="0" max="100" value="0"></label><span aria-live="polite">01 / APPROACH</span></div>` +
      `<div class="ec-scroll" tabindex="0" aria-label="Optional scroll scrub"><div data-ml-text="scrollHint">Scroll inside to scrub the sequence ↕</div></div>` +
      `</section>`),
    css: (`.stage .ec{width:min(100%,550px);background:var(--surface);color:var(--readable-ink,var(--ink));border-radius:12px;overflow:hidden;font-family:system-ui;` +
      `box-shadow:0 20px 45px #0005}.stage .ec-film{height:clamp(175px,40vw,222px);overflow:hidden;position:relative;` +
      `background:radial-gradient(ellipse at 67% 50%,color-mix(in srgb,var(--ec-light,var(--accent)) 22%,var(--ec-scene,var(--surface))),var(--ec-scene,` +
      `var(--surface)) 64%);perspective:600px}.stage .ec-orbit{position:absolute;width:132px;height:132px;top:10%;right:17%;transform:rotate(-24deg);` +
      `transform-style:preserve-3d}.stage .ec-orbit i{position:absolute;border-radius:50%;inset:0;` +
      `border:1px solid color-mix(in srgb,var(--ec-light,var(--accent)) 70%,transparent);transform:rotateY(65deg) scale(1.27);` +
      `box-shadow:0 0 9px color-mix(in srgb,var(--ec-light,var(--accent)) 50%,transparent)}.stage .ec-orbit i:nth-child(2){transform:rotateY(25deg) scale(1.4);` +
      `border-color:color-mix(in srgb,var(--ec-orbit,var(--accent)) 65%,transparent)}.stage .ec-orbit i:nth-child(3){transform:rotateX(57deg) scale(1.18);` +
      `border-color:color-mix(in srgb,var(--accent,#ffdfb0) 75%,transparent)}.stage .ec-disc{position:absolute;border-radius:50%;width:105px;height:105px;` +
      `right:19%;top:16%;background:radial-gradient(circle at 38% 32%,color-mix(in srgb,var(--ec-light,var(--accent)) 36%,white),var(--ec-light,var(--accent)) 40%,` +
      `color-mix(in srgb,var(--ec-light,var(--accent)) 45%,var(--ec-scene,var(--surface))) 67%,var(--ec-scene,var(--surface)) 69%);` +
      `box-shadow:0 0 40px color-mix(in srgb,var(--ec-light,var(--accent)) 45%,transparent)}.stage .ec-horizon{position:absolute;inset:auto -20% -65% -20%;` +
      `height:110%;border-radius:50%;border-top:1px solid var(--ec-orbit,var(--accent));` +
      `background:linear-gradient(color-mix(in srgb,var(--ec-orbit,var(--accent)) 28%,transparent),var(--ec-scene,var(--surface)) 35%);transform:rotate(-5deg)}` +
      `.stage .ec-copy{position:absolute;left:7%;top:20%;display:flex;flex-direction:column;gap:9px;color:var(--ec-text,var(--readable-ink,var(--ink)));` +
      `text-shadow:0 2px 8px color-mix(in srgb,var(--ec-scene,var(--surface)) 80%,transparent);max-width:49%;overflow-wrap:anywhere}` +
      `.stage .ec-copy small,.stage .ec-copy span{font-size:9px;letter-spacing:.16em;color:var(--ec-text,var(--ink))}.stage .ec-copy strong{` +
      `font:700 clamp(25px,5vw,43px)/.92 Georgia,serif;letter-spacing:-.04em}.stage .ec-meter{position:absolute;bottom:12px;left:7%;right:7%;height:1px;` +
      `background:#ffffff44}.stage .ec-meter i{width:0;display:block;background:var(--accent,#eac49e);height:1px}.stage .ec-tools{display:flex;align-items:center;` +
      `gap:10px;padding:10px;font-size:10px;justify-content:space-between}.stage .ec-tools label{display:flex;align-items:center;flex:1;gap:6px}` +
      `.stage .ec-tools input{max-width:160px;width:100%;accent-color:var(--accent,#db9e91)}.stage .ec-scroll{height:30px;overflow:auto;` +
      `border-top:1px solid #ffffff25;padding:0 12px;font-size:10px;color:var(--readable-muted,var(--muted))}.stage .ec-scroll div{height:170px;padding-top:6px}`),
    js: (`(()=>{const e=document.querySelector('.ec'),slider=e.querySelector('input'),sc=e.querySelector('.ec-scroll'),film=e.querySelector('.ec-film'),` +
      `disc=e.querySelector('.ec-disc'),orbit=e.querySelector('.ec-orbit'),horizon=e.querySelector('.ec-horizon'),copyNode=e.querySelector('.ec-copy'),` +
      `meter=e.querySelector('.ec-meter i'),label=e.querySelector('.ec-tools span');const config=globalThis.motionLabConfig||{},copy=(key,fallback)=>` +
      `config.text?.[key]??fallback;const reduced=matchMedia('(prefers-reduced-motion: reduce)'),acts=[[copy('act1Line1','Before'),copy('act1Line2','the light.'),` +
      `copy('act1Label','01 / APPROACH')],[copy('act2Line1','Through'),copy('act2Line2','the shadow.'),copy('act2Label','02 / TOTALITY')],[copy('act3Line1',` +
      `'Return'),copy('act3Line2','to radiance.'),copy('act3Label','03 / EMERGENCE')]];let current=-1;function draw(p){p=Math.max(0,Math.min(1,p));` +
      `let v=reduced.matches?Math.round(p*2)/2:p,phase=Math.min(2,Math.floor(p*3));const shade=Math.sin(v*Math.PI);` +
      `disc.style.transform='translate('+(-70*v)+'px,'+(14*shade)+'px) scale('+(1-.25*shade)+')';disc.style.filter='brightness('+(1-.65*shade)+')';` +
      `orbit.style.transform='translateX('+(-60*v)+'px) rotate('+(-24+100*v)+'deg) rotateX('+(25*shade)+'deg)';` +
      `horizon.style.transform='translateY('+(-29*shade)+'px) rotate('+(-5+18*v)+'deg)';` +
      `film.style.background='radial-gradient(ellipse at '+(67-20*v)+'% 50%,color-mix(in srgb,var(--ec-light,var(--accent)) '+(22-13*shade)+'%,var(--ec-scene,` +
      `var(--surface))),var(--ec-scene,var(--surface)) 70%)';meter.style.width=(p*100)+'%';if(current!==phase){current=phase;` +
      `copyNode.querySelector('strong').replaceChildren(document.createTextNode(acts[phase][0]),document.createElement('br'),` +
      `document.createTextNode(acts[phase][1]));copyNode.querySelector('span').textContent=acts[phase][2];label.textContent=acts[phase][2]}` +
      `slider.value=Math.round(p*100)}slider.addEventListener('input',()=>{let p=+slider.value/100;sc.scrollTop=p*(sc.scrollHeight-sc.clientHeight);draw(p)});` +
      `sc.addEventListener('scroll',()=>draw(sc.scrollTop/Math.max(1,sc.scrollHeight-sc.clientHeight)));reduced.addEventListener('change',()=>` +
      `draw(+slider.value/100));const initial=Math.max(0,Math.min(100,Number(config.settings?.initialProgress??0)))/100;draw(initial);` +
      `sc.scrollTop=initial*(sc.scrollHeight-sc.clientHeight)})();`)
  },
  {
    id: 'kinetic-watch',
    title: 'Aperture / Object Study',
    description: 'A precision optical instrument resolves into four spatial layers: housing, iris assembly, retaining ring and optical glass. Rotate the study, explode it, then assemble it again.',
    category: 'Cinematic 3D',
    textSchema: {
      kicker: field('APERTURE / MATERIAL STUDY', 'Study label'),
      series: field('PRECISION OPTICS · SERIES 04', 'Series'),
      assembled: field('ASSEMBLED', 'Assembled state'),
      assembledNote: field('Four precisely aligned layers', 'Assembled description'),
      exploded: field('EXPLODED', 'Exploded state'),
      explodedNote: field('Housing · iris · ring · glass', 'Exploded description'),
      explode: field('Explode view', 'Explode button', 30),
      assemble: field('Assemble view', 'Assemble button', 30),
      rotate: field('Rotate', 'Rotation label')
    },
    colorSchema: colorRoles({
      housing: color('#576365', '--ap-housing', 'Housing metal'),
      iris: color('accent', '--ap-iris', 'Iris metal'),
      ring: color('#A2AAA6', '--ap-ring', 'Retaining ring'),
      glass: color('#3C586F', '--ap-glass', 'Optical glass')
    }),
    settingsSchema: {angle: number(-30, -60, 60, 1, 'Starting rotation (°)'), expanded: toggle(false, 'Start exploded')},
    html: (`<section class="ap"><div class="ap-display"><div class="ap-grid"></div><div class="ap-tag"><span data-ml-text="kicker">APERTURE / MATERIAL STUDY</span>` +
      `<small data-ml-text="series">PRECISION OPTICS · SERIES 04</small></div><div class="ap-body"><div class="ap-layer ap-back"><i></i></div>` +
      `<div class="ap-layer ap-core"><i></i></div><div class="ap-layer ap-ring"><i></i></div><div class="ap-layer ap-glass"><i></i></div></div>` +
      `<div class="ap-note"><b>ASSEMBLED</b><small>Four precisely aligned layers</small></div><span class="ap-dim" aria-hidden="true">◦ 01 / 04</span></div>` +
      `<div class="ap-tools"><button type="button" aria-pressed="false">Explode view</button><label><span data-ml-text="rotate">Rotate</span>` +
      ` <input type="range" min="-60" max="60" value="-30"></label></div></section>`),
    css: (`.stage .ap{width:min(100%,760px);border-radius:15px;background:var(--surface);color:var(--readable-ink,var(--ink));overflow:hidden;` +
      `border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);font-family:system-ui;box-shadow:0 18px 42px #201a1826}.stage .ap-display{` +
      `height:clamp(245px,52vw,350px);perspective:850px;background:radial-gradient(ellipse at 41% 32%,color-mix(in srgb,var(--surface) 65%,#fff9ec),var(--surface) ` +
      `75%,color-mix(in srgb,var(--surface) 84%,var(--ink)));position:relative;isolation:isolate;overflow:hidden}.stage .ap-display::after{content:'';` +
      `position:absolute;left:27%;right:27%;bottom:12%;height:8%;border-radius:50%;filter:blur(16px);background:#1e1c2140;z-index:-1}.stage .ap-grid{` +
      `position:absolute;inset:0;opacity:.15;background:repeating-linear-gradient(0deg,transparent 0 24px,color-mix(in srgb,var(--ink) 45%,transparent) 24px 25px),` +
      `repeating-linear-gradient(90deg,transparent 0 24px,color-mix(in srgb,var(--ink) 45%,transparent) 24px 25px);` +
      `mask-image:radial-gradient(#000,transparent 80%)}.stage .ap-tag,.stage .ap-note,.stage .ap-dim{position:absolute;color:var(--readable-ink,var(--ink));` +
      `background:var(--surface);padding:3px 5px;border-radius:5px;left:17px;font-size:10px;letter-spacing:.16em;z-index:2;pointer-events:none}.stage .ap-tag{` +
      `top:15px;font-weight:700}.stage .ap-tag small,.stage .ap-note small{display:block;font:11px system-ui;letter-spacing:.06em;opacity:1;margin-top:4px}` +
      `.stage .ap-note{bottom:14px}.stage .ap-note b{font-size:10px}.stage .ap-dim{left:auto;right:18px;bottom:14px;font:10px ui-monospace,monospace}` +
      `.stage .ap-body{--diam:clamp(116px,30vw,205px);height:var(--diam);width:var(--diam);position:absolute;left:50%;top:50%;margin:calc(var(--diam)/-2);` +
      `transform-style:preserve-3d;transform:rotateX(-14deg) rotateY(-30deg);transition:transform calc(var(--duration,.65s)*.45) var(--ease,ease)}.stage .ap-layer{` +
      `position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;transform-style:preserve-3d;` +
      `transition:transform var(--duration,.65s) var(--ease,cubic-bezier(.2,.8,.2,1));box-shadow:inset 0 0 0 1px #fef2dbb0,0 3px 8px #161b2355}` +
      `.stage .ap-layer::before,.stage .ap-layer::after{content:'';position:absolute;inset:1px;border-radius:50%;pointer-events:none}.stage .ap-layer::before{` +
      `transform:translateZ(-11px);background:linear-gradient(135deg,color-mix(in srgb,var(--ap-housing,#576365) 38%,white),var(--ap-housing,#576365) 46%,` +
      `color-mix(in srgb,var(--ap-housing,#576365) 37%,black) 70%,color-mix(in srgb,var(--ap-housing,#576365) 51%,white));box-shadow:0 2px 3px #111a22aa}` +
      `.stage .ap-layer::after{transform:translateZ(-5px);background:conic-gradient(from 50deg,color-mix(in srgb,var(--ap-housing,#576365) 70%,white),color-mix(in ` +
      `srgb,var(--ap-housing,#576365) 45%,black) 28%,color-mix(in srgb,var(--ap-housing,#576365) 36%,white) 53%,var(--ap-housing,#576365) 78%,color-mix(in srgb,` +
      `var(--ap-housing,#576365) 70%,white));box-shadow:0 0 0 1px #a5aaa642}.stage .ap-layer i{position:relative;border-radius:50%;transform:translateZ(1px)}` +
      `.stage .ap-back{background:repeating-conic-gradient(var(--ap-housing,#576365) 0deg 3deg,color-mix(in srgb,var(--ap-housing,#576365) 44%,black) 3deg 5deg);` +
      `transform:translateZ(-24px);border:8px solid color-mix(in srgb,var(--ap-housing,#576365) 69%,black);box-shadow:inset 0 0 0 2px #a2a59b,0 2px 6px #141d2590}` +
      `.stage .ap-back i{height:75%;width:75%;background:radial-gradient(color-mix(in srgb,var(--ap-housing,#576365) 30%,black) 52%,var(--ap-housing,#576365) 53% ` +
      `56%,color-mix(in srgb,var(--ap-housing,#576365) 45%,white) 58% 61%,color-mix(in srgb,var(--ap-housing,#576365) 56%,black) 63%);box-shadow:0 0 0 1px #788180}` +
      `.stage .ap-core{inset:8px;background:conic-gradient(from 30deg,var(--ap-iris,var(--accent)),color-mix(in srgb,var(--ap-iris,var(--accent)) 48%,white),` +
      `color-mix(in srgb,var(--ap-iris,var(--accent)) 65%,black),color-mix(in srgb,var(--ap-iris,var(--accent)) 63%,white),var(--ap-iris,var(--accent)));` +
      `transform:translateZ(-7px);border:5px solid color-mix(in srgb,var(--ap-iris,var(--accent)) 78%,black);box-shadow:inset 0 0 0 2px #e6d4b5}.stage .ap-core i{` +
      `height:66%;width:66%;background:repeating-conic-gradient(from 40deg,color-mix(in srgb,var(--ap-iris,var(--accent)) 40%,#41464b) 0 46deg,color-mix(in srgb,` +
      `var(--ap-iris,var(--accent)) 22%,black) 47deg 60deg);box-shadow:inset 0 0 18px #090b0d,0 0 0 4px #4e4b43}.stage .ap-core i::after{content:'';` +
      `position:absolute;inset:29%;border-radius:50%;background:#0b1014;box-shadow:0 0 0 1px #535b5c}.stage .ap-ring{inset:1px;` +
      `background:radial-gradient(circle,transparent 58%,color-mix(in srgb,var(--ap-ring,#A2AAA6) 86%,black) 59% 62%,color-mix(in srgb,var(--ap-ring,#A2AAA6) 55%,` +
      `white) 63% 70%,color-mix(in srgb,var(--ap-ring,#A2AAA6) 49%,black) 72%);transform:translateZ(11px);border:12px solid var(--ap-ring,#A2AAA6);` +
      `box-shadow:inset 0 0 0 2px #e2e0d0,0 0 0 1px #717a78}.stage .ap-ring::before,.stage .ap-ring::after{` +
      `background:radial-gradient(circle,transparent 61%,color-mix(in srgb,var(--ap-ring,#A2AAA6) 50%,black) 62% 100%)}.stage .ap-ring i{width:93%;height:93%;` +
      `border:2px dashed #9bada9}.stage .ap-glass{inset:20px;transform:translateZ(24px);` +
      `background:radial-gradient(ellipse at 33% 20%,#f4f5dfd9,transparent 26%),radial-gradient(circle at 70% 70%,color-mix(in srgb,var(--ap-glass,#3C586F) 48%,` +
      `transparent),transparent 24%),radial-gradient(circle,color-mix(in srgb,var(--ap-glass,#3C586F) 43%,black) 7%,var(--ap-glass,#3C586F) 25%,color-mix(in srgb,` +
      `var(--ap-glass,#3C586F) 69%,black) 42%,color-mix(in srgb,var(--ap-glass,#3C586F) 46%,white) 45%,color-mix(in srgb,var(--ap-glass,#3C586F) 54%,black) 60%);` +
      `border:2px solid #afc0bd;box-shadow:inset 0 0 15px #10232f,0 0 0 1px #5b696c,0 4px 12px #141c2360}.stage .ap-glass::before,.stage .ap-glass::after{` +
      `background:radial-gradient(circle,color-mix(in srgb,var(--ap-glass,#3C586F) 50%,transparent) 61%,color-mix(in srgb,var(--ap-glass,#3C586F) 63%,black) 78%)}` +
      `.stage .ap-glass i{width:88%;height:88%;border:1px solid #dfefda96;box-shadow:inset 0 0 0 3px #8babb320}.stage .ap.exploded .ap-back{` +
      `transform:translateZ(-122px)}.stage .ap.exploded .ap-core{transform:translateZ(-41px)}.stage .ap.exploded .ap-ring{transform:translateZ(41px)}` +
      `.stage .ap.exploded .ap-glass{transform:translateZ(122px)}.stage .ap-tools{display:flex;align-items:center;gap:12px;padding:12px 14px;font-size:12px}` +
      `.stage .ap-tools button{font:650 12px system-ui;background:color-mix(in srgb,var(--surface) 91%,var(--ink));color:var(--readable-ink,var(--ink));` +
      `padding:10px 13px;min-height:40px;border:1px solid color-mix(in srgb,var(--ink) 28%,transparent);border-radius:8px;cursor:pointer}` +
      `.stage .ap-tools button:hover{border-color:var(--accent)}.stage .ap-tools label{display:flex;align-items:center;gap:7px;flex:1}.stage .ap-tools input{` +
      `accent-color:var(--accent);width:100%;min-height:30px}@media(max-width:420px){.stage .ap-display{height:260px}.stage .ap.exploded .ap-back{` +
      `transform:translateZ(-78px)}.stage .ap.exploded .ap-core{transform:translateZ(-27px)}.stage .ap.exploded .ap-ring{transform:translateZ(27px)}` +
      `.stage .ap.exploded .ap-glass{transform:translateZ(78px)}.stage .ap-tag,.stage .ap-note{left:11px}.stage .ap-tag small,.stage .ap-note small{font-size:10px}` +
      `}@media(prefers-reduced-motion:reduce){.stage .ap-body,.stage .ap-layer{transition:none}}`),
    js: (`(()=>{const e=document.querySelector('.ap'),b=e.querySelector('button'),s=e.querySelector('input'),body=e.querySelector('.ap-body'),` +
      `note=e.querySelector('.ap-note'),dim=e.querySelector('.ap-dim');const config=globalThis.motionLabConfig||{},copy=(key,fallback)=>` +
      `config.text?.[key]??fallback;let expanded=config.settings?.expanded??false;s.value=String(Math.max(-60,Math.min(60,Number(config.settings?.angle??-30))));` +
      `function draw(){body.style.transform='rotateX(-14deg) rotateY('+s.value+'deg)';e.classList.toggle('exploded',expanded);` +
      `b.setAttribute('aria-pressed',String(expanded));b.textContent=expanded?copy('assemble','Assemble view'):copy('explode','Explode view');` +
      `note.querySelector('b').textContent=expanded?copy('exploded','EXPLODED'):copy('assembled','ASSEMBLED');` +
      `note.querySelector('small').textContent=expanded?copy('explodedNote','Housing · iris · ring · glass'):copy('assembledNote','Four precisely aligned layers');` +
      `dim.textContent=expanded?'◦ 04 / 04':'◦ 01 / 04'}b.addEventListener('click',()=>{expanded=!expanded;if(expanded&&Math.abs(+s.value)<35)s.value=-48;draw()});` +
      `s.addEventListener('input',draw);draw()})();`)

  },
  {
    id: 'stardust-assembly',
    title: 'Constellation Assembly',
    description: 'Controlled particle assembly with deterministic point paths and a direct scrub control. Lightweight Canvas 2D projection.',
    category: 'Cinematic 3D',
    textSchema: {
      headline: field('MATTER', 'Headline', 32),
      subline: field('IN FORM.', 'Second line', 32),
      index: field('PARTICLE STUDY / 05', 'Study label'),
      coalesce: field('Coalesce', 'Slider label'),
      action: field('Disperse / assemble', 'Action button', 32)
    },
    colorSchema: colorRoles({
      scene: color('surface', '--pa-scene', 'Particle canvas'),
      particle: color('accent', '--pa-particle', 'Primary particles'),
      particleTwo: color('#99D5E4', '--pa-particle-two', 'Secondary particles'),
      sceneText: color('ink', '--pa-text', 'Scene text')
    }),
    settingsSchema: {initialProgress: number(100, 0, 100, 1, 'Initial assembly (%)'), particleCount: number(680, 120, 800, 20, 'Particle count')},
    html: (`<section class="pa"><div class="pa-field"><div class="pa-fallback" aria-hidden="true">✧</div>` +
      `<canvas role="img" aria-label="Particles assembling a luminous geometric star"></canvas><div class="pa-title"><strong data-ml-text="headline">` +
      `MATTER</strong><br><span data-ml-text="subline">IN FORM.</span></div><div class="pa-index" data-ml-text="index">PARTICLE STUDY / 05</div></div>` +
      `<div class="pa-tools"><label><span data-ml-text="coalesce">Coalesce</span> <input type="range" min="0" max="100" value="100"></label>` +
      `<button type="button" data-ml-text="action">Disperse / assemble</button></div></section>`),
    css: (`.stage .pa{width:min(100%,550px);background:var(--surface);border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);` +
      `color:var(--readable-ink,var(--ink));border-radius:12px;overflow:hidden;font-family:system-ui}.stage .pa-field{height:222px;position:relative;` +
      `overflow:hidden;background:radial-gradient(ellipse at 67% 46%,color-mix(in srgb,var(--pa-particle,var(--accent)) 18%,var(--pa-scene,var(--surface))),` +
      `var(--pa-scene,var(--surface)) 64%)}.stage .pa-field canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0}.stage .pa.ready canvas{opacity:1}` +
      `.stage .pa.ready .pa-fallback{display:none}.stage .pa-fallback{position:absolute;font-size:84px;color:var(--pa-particle,var(--accent));right:18%;top:30%}` +
      `.stage .pa-title{position:absolute;pointer-events:none;left:7%;top:30%;font:700 clamp(21px,4.5vw,37px)/.95 system-ui;color:var(--pa-text,var(--ink));` +
      `letter-spacing:-.05em;overflow-wrap:anywhere;max-width:45%}.stage .pa-title span{font-weight:300;color:var(--pa-text,var(--ink));opacity:.85}` +
      `.stage .pa-index{position:absolute;bottom:12px;left:7%;font-size:9px;letter-spacing:.17em;color:var(--pa-text,var(--ink))}.stage .pa-tools{display:flex;` +
      `align-items:center;gap:9px;padding:12px;font-size:11px}.stage .pa-tools label{display:flex;align-items:center;gap:4px;flex:1}.stage .pa-tools input{` +
      `accent-color:var(--accent,#e0b091);width:100%;max-width:150px}.stage .pa-tools button{background:color-mix(in srgb,var(--surface) 88%,var(--ink));` +
      `border:1px solid color-mix(in srgb,var(--accent) 50%,var(--muted));color:var(--readable-ink,var(--ink));font:inherit;border-radius:6px;padding:7px;` +
      `cursor:pointer}`),
    js: (`(()=>{const el=document.querySelector('.pa'),cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),s=el.querySelector('input'),b=el.querySelector('button');` +
      `if(!ctx)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const config=globalThis.motionLabConfig||{},rgb=(raw,fallback)=>{` +
      `const h=/^#[0-9a-f]{6}$/i.test(raw||'')?raw:fallback;return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')};` +
      `const primary=rgb(config.colors?.particle,'#E8B791'),secondary=rgb(config.colors?.particleTwo,'#99D5E4');` +
      `let p=Math.max(0,Math.min(100,Number(config.settings?.initialProgress??100)))/100,frame=0,start=0,from=p,to=p,anim=false,seed=7351,suspended=false;` +
      `const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const points=Array.from({` +
      `length:Math.max(120,Math.min(800,Math.round(Number(config.settings?.particleCount??680))))},(_,i)=>{` +
      `let a=random()*Math.PI*2,t=random(),phi=Math.acos(2*random()-1),r=.46+.54*Math.abs(Math.cos(a*4))*Math.sin(phi);return {` +
      `x:Math.cos(a)*Math.sin(phi)*r,y:Math.cos(phi)*r,z:Math.sin(a)*Math.sin(phi)*r,sx:random()*2-1,sy:random()*2-1,sz:random()*2-1,h:random(),w:.6+random()*1.4,` +
      `t}});
function draw(){let rect=cv.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height),dpr=Math.min(2,window.devicePixelRatio||1);` +
      `cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);let k=Math.min(h,w*.57)*.43,ux=w*.68,uy=h*.47;let q=p*p*(3-2*p);` +
      `for(const pt of points){let z=pt.sz*(1-q)+pt.z*q,pers=2.9/(2.9-z),swirl=Math.sin(q*Math.PI)*(pt.t-.5)*.55,x=pt.sx*(1-q)+pt.x*q+swirl,y=pt.sy*(1-q)+pt.y*q;` +
      `let alpha=.22+.62*(z+1)/2;ctx.fillStyle='rgba('+(pt.h>.7?primary:secondary)+','+alpha+')';ctx.beginPath();` +
      `ctx.arc(ux+x*k*pers,uy+y*k*pers,pt.w*(.55+.4*pers),0,Math.PI*2);ctx.fill()}s.value=Math.round(p*100);el.classList.add('ready')}
function duration(){const raw=getComputedStyle(el).getPropertyValue('--duration').trim();const value=parseFloat(raw);` +
      `return Number.isFinite(value)?Math.max(80,Math.min(3000,raw.endsWith('ms')?value:value*1000)):950}function tick(ts){frame=0;if(anim){if(!start)start=ts;` +
      `let t=Math.min(1,(ts-start)/duration());p=from+(to-from)*(t*t*(3-2*t));if(t===1)anim=false;}draw();if(anim)frame=requestAnimationFrame(tick)}
function schedule(){if(!suspended&&!frame)frame=requestAnimationFrame(tick)}s.addEventListener('input',()=>{anim=false;p=+s.value/100;schedule()});` +
      `b.addEventListener('click',()=>{from=p;to=p>.5?0:1;start=0;if(reduced.matches){p=to;anim=false}else anim=true;schedule()});` +
      `let ro=new ResizeObserver(schedule);ro.observe(cv);window.addEventListener('pagehide',event=>{suspended=true;cancelAnimationFrame(frame);frame=0;start=0;` +
      `if(!event.persisted)ro.disconnect()});window.addEventListener('pageshow',event=>{if(event.persisted){suspended=false;schedule()}});schedule()})();`)
  },
  {
    id: 'liquid-grain',
    title: 'Iridescent Lens',
    description: 'A soft cursor-following optical reveal with procedural CSS color and texture; tap or use keyboard-accessible sliders for full control.',
    category: 'Cinematic 3D',
    textSchema: {
      word: field('LUCID', 'Main word', 24),
      subtitle: field('COLOUR / 06', 'Subtitle', 40),
      x: field('X', 'Horizontal slider label', 12),
      y: field('Y', 'Vertical slider label', 12),
      expand: field('Expand', 'Expand button', 24),
      contract: field('Contract', 'Contract button', 24),
      aria: field('Lens reveal; use arrow keys to move', 'Accessible lens description', 80)
    },
    colorSchema: colorRoles({
      scene: color('surface', '--ir-scene', 'Base scene'),
      shape: color('#8882BE', '--ir-shape', 'Base sculpture'),
      reveal: color('accent', '--ir-reveal', 'Reveal primary'),
      support: color('#66C6DD', '--ir-support', 'Reveal secondary'),
      text: color('ink', '--ir-text', 'Title color')
    }),
    settingsSchema: {
      x: number(55, 0, 100, 1, 'Initial horizontal position (%)'),
      y: number(48, 0, 100, 1, 'Initial vertical position (%)'),
      expanded: toggle(false, 'Start with expanded lens'),
      radius: number(70, 40, 100, 5, 'Lens radius (px)')
    },
    html: (`<section class="ir"><div class="ir-display" tabindex="0" aria-label="Lens reveal; use arrow keys to move"><div class="ir-base"><div class="ir-shape"></div>` +
      `<div class="ir-word"><strong data-ml-text="word">LUCID</strong><span data-ml-text="subtitle">COLOUR / 06</span></div></div><div class="ir-reveal">` +
      `<div class="ir-shape"></div><div class="ir-word"><strong data-ml-text="word">LUCID</strong><span data-ml-text="subtitle">COLOUR / 06</span></div></div>` +
      `<div class="ir-bracket"></div></div><div class="ir-controls"><label><span data-ml-text="x">X</span> <input type="range" min="0" max="100" value="55">` +
      `</label><label><span data-ml-text="y">Y</span> <input type="range" min="0" max="100" value="48"></label><button type="button" aria-pressed="false">` +
      `Expand</button></div></section>`),
    css: (`.stage .ir{width:min(100%,550px);background:var(--surface);color:var(--readable-ink,var(--ink));border-radius:12px;overflow:hidden;font-family:system-ui}` +
      `.stage .ir-display{height:222px;position:relative;overflow:hidden;--x:55%;--y:48%;--radius:70px;touch-action:pan-y;isolation:isolate}` +
      `.stage .ir-display:focus-visible{outline:2px solid var(--focus-ring,var(--ink));outline-offset:-3px}.stage .ir-base,.stage .ir-reveal{position:absolute;` +
      `inset:0;display:grid;place-items:center;background:repeating-linear-gradient(115deg,#fff0 0 2px,#fff1 2px 3px),radial-gradient(ellipse at 60% 50%,` +
      `color-mix(in srgb,var(--ir-shape,#8882BE) 22%,var(--ir-scene,var(--surface))),var(--ir-scene,var(--surface)) 68%)}.stage .ir-reveal{` +
      `background:repeating-linear-gradient(115deg,#fff0 0 2px,#fff2 2px 3px),radial-gradient(ellipse at 58% 45%,var(--ir-reveal,var(--accent)),var(--ir-support,` +
      `#66C6DD) 42%,var(--ir-scene,var(--surface)) 78%);clip-path:circle(var(--radius) at var(--x) var(--y))}.stage .ir-shape{width:145px;height:145px;` +
      `background:conic-gradient(from 110deg,color-mix(in srgb,var(--ir-shape,#8882BE) 35%,black),var(--ir-shape,#8882BE),color-mix(in srgb,var(--ir-shape,` +
      `#8882BE) 50%,white),color-mix(in srgb,var(--ir-shape,#8882BE) 66%,black),color-mix(in srgb,var(--ir-shape,#8882BE) 46%,black),color-mix(in srgb,` +
      `var(--ir-shape,#8882BE) 35%,black));border-radius:62% 38% 54% 46% / 42% 51% 49% 58%;transform:rotate(-25deg) skew(-8deg);` +
      `box-shadow:inset 8px 10px 20px #e2c8e45c,inset -12px -12px 25px #14101e90,0 17px 40px #0809178a}.stage .ir-reveal .ir-shape{` +
      `background:conic-gradient(from 110deg,var(--ir-reveal,var(--accent)),var(--ir-support,#66C6DD),color-mix(in srgb,var(--ir-reveal,var(--accent)) 35%,white),` +
      `color-mix(in srgb,var(--ir-reveal,var(--accent)) 66%,var(--ir-support,#66C6DD)),var(--ir-support,#66C6DD),var(--ir-reveal,var(--accent)));` +
      `box-shadow:inset 8px 10px 20px #ffffff8a,inset -12px -12px 25px #26174e90,0 17px 40px #0809178a}.stage .ir-word{position:absolute;text-align:center;` +
      `font:600 clamp(34px,9vw,60px)/.9 system-ui;letter-spacing:-.1em;color:var(--ir-text,var(--readable-ink,var(--ink)));` +
      `text-shadow:0 1px 12px color-mix(in srgb,var(--ir-scene,var(--surface)) 70%,transparent);pointer-events:none;max-width:95%;overflow-wrap:anywhere}` +
      `.stage .ir-word strong{font:inherit}.stage .ir-word span{display:block;font:10px system-ui;letter-spacing:.19em;margin-top:8px}.stage .ir-bracket{` +
      `position:absolute;left:var(--x);top:var(--y);width:calc(var(--radius)*2);height:calc(var(--radius)*2);transform:translate(-50%,-50%);border-radius:50%;` +
      `pointer-events:none;border:1px solid var(--accent,#f8dfd6aa);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent,#f8dfd6) 18%,transparent)}` +
      `.stage .ir-controls{display:flex;align-items:center;gap:9px;padding:12px;font-size:11px}.stage .ir-controls label{display:flex;gap:4px;align-items:center;` +
      `flex:1;min-width:0}.stage .ir-controls input{accent-color:var(--accent,#efafcc);width:100%;min-width:30px}.stage .ir-controls button{padding:7px;` +
      `border:1px solid var(--muted);background:color-mix(in srgb,var(--surface) 90%,var(--ink));color:var(--readable-ink,var(--ink));border-radius:6px;` +
      `font:inherit;cursor:pointer}`),
    js: (`(()=>{const root=document.querySelector('.ir'),d=root.querySelector('.ir-display'),[sx,sy]=root.querySelectorAll('input'),b=root.querySelector('button');` +
      `const config=globalThis.motionLabConfig||{},copy=(key,fallback)=>config.text?.[key]??fallback;let wide=config.settings?.expanded??false;` +
      `const radius=Math.max(40,Math.min(100,Number(config.settings?.radius??70)));d.setAttribute('aria-label',copy('aria','Lens reveal; use arrow keys to move'));` +
      `function paint(x,y){sx.value=Math.max(0,Math.min(100,x));sy.value=Math.max(0,Math.min(100,y));d.style.setProperty('--x',sx.value+'%');` +
      `d.style.setProperty('--y',sy.value+'%')}function pointer(e){let r=d.getBoundingClientRect();` +
      `paint((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)}d.addEventListener('pointermove',e=>{` +
      `if(e.pointerType==='mouse'||e.buttons===1)pointer(e)});d.addEventListener('pointerdown',pointer);d.addEventListener('keydown',e=>{` +
      `let x=+sx.value,y=+sy.value;switch(e.key){case 'ArrowLeft':x-=5;break;case 'ArrowRight':x+=5;break;case 'ArrowUp':y-=5;break;case 'ArrowDown':y+=5;break;` +
      `default:return}e.preventDefault();paint(x,y)});for(const s of [sx,sy])s.addEventListener('input',()=>paint(+sx.value,+sy.value));function setWide(){` +
      `d.style.setProperty('--radius',(wide?radius*2:radius)+'px');b.textContent=wide?copy('contract','Contract'):copy('expand','Expand');` +
      `b.setAttribute('aria-pressed',String(wide))}b.addEventListener('click',()=>{wide=!wide;setWide()});setWide();` +
      `paint(Number(config.settings?.x??55),Number(config.settings?.y??48))})();`)
  }
,
  ...sculptures.slice(1)
];
