import { widgetMedia } from './generated/widget-media.mjs';
import { widgetMasks } from './generated/widget-masks.mjs';

// Self-contained, original composition patterns. All animations are bounded or user-driven.
const shared = (`
.exp{width:min(100%,700px);border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);border-radius:12px;overflow:hidden;font-family:system-ui;` +
  `box-shadow:0 18px 38px #0003;background:var(--surface);color:var(--readable-ink,var(--ink))}
.exp-stage{position:relative;height:clamp(208px,50vw,310px);isolation:isolate;overflow:hidden}
.exp-label{position:absolute;z-index:3;top:14px;left:16px;font-size:10px;font-weight:700;letter-spacing:.16em}
.exp-tools{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 15px;font:12px system-ui;` +
  `border-top:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
.exp-tools label{display:flex;align-items:center;gap:8px;min-width:0;flex:1}
.exp-tools input{width:100%;min-width:40px;accent-color:var(--accent)}
.exp-tools button{color:var(--readable-ink,var(--ink));border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);border-radius:5px;padding:8px 11px;` +
  `background:var(--surface);font-weight:650}
.exp-tools button:hover{border-color:var(--accent)}
.exp-title{font:750 clamp(28px,6vw,58px)/.96 system-ui;letter-spacing:-.055em}
`);
const effect = (id, title, category, description, html, css, js) => ({id, title, category, description, html, css: shared+css, js});
const sliderRuntime = (selector, paint) => (`(()=>{const root=document.querySelector('${selector}'),s=root.querySelector('input'),b=root.querySelector('button'),config=globalThis.motionLabConfig||{},copy=(key,fallback)=>` +
  `typeof config.text?.[key]==='string'?config.text[key]:fallback;const progress=Number(config.settings?.initialProgress);` +
  `if(Number.isFinite(progress))s.value=Math.min(100,Math.max(0,progress));let a=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const draw=()=>` +
  `{${paint}};s.addEventListener('input',()=>{cancelAnimationFrame(a);a=0;draw()});b?.addEventListener('click',()=>{cancelAnimationFrame(a);let from=+s.value,to=from>` +
  `50?0:100,t0=performance.now(),ms=parseFloat(getComputedStyle(root).getPropertyValue('--duration'))||700;function tick(t){` +
  `let q=reduced.matches?1:Math.min(1,(t-t0)/ms);s.value=Math.round(from+(to-from)*(q*q*(3-2*q)));draw();if(q<1)a=requestAnimationFrame(tick)}` +
  `a=requestAnimationFrame(tick)});window.addEventListener('pagehide',()=>cancelAnimationFrame(a),{once:true});draw()})();`);
// Copy layers are independent of the moving matte. A single progress value drives
// both opacities with an intentional quiet interval; reverse and scrub are exact.
const chapterTextPaint = (`const p=+s.value/100,smooth=(from,to,x)=>{let t=Math.max(0,Math.min(1,(x-from)/(to-from)));return t*t*(3-2*t)},a=1-smooth(.13,.40,p),b=smooth(.56,.84,p);` +
  `for(const [key,opacity,dy] of [['a',a,-10*smooth(.13,.40,p)],['b',b,10*(1-b)]]){let layer=root.querySelector('.copy-'+key);` +
  `layer.style.opacity=String(opacity);layer.style.visibility=opacity===0?'hidden':'visible';layer.style.transform='translateY('+dy+'px)';` +
  `layer.setAttribute('aria-hidden',String(opacity===0))}`);
// Typography uses the selected palette on the authored scene itself, not only
// the surrounding preview. Resolve contrast-safe text colors against both ends
// (and their midpoint) of each background, keeping the raw accent in the tint.
function typographyPaletteRuntime(selector,kind){
  const root=document.querySelector(selector);if(!root)return;
  const stage=root.querySelector(kind==='editorial'?'.editorial-stage':'.typeform-stage'),style=getComputedStyle(stage);
  const read=(name,fallback)=>{const raw=style.getPropertyValue(name).trim();return /^#[0-9a-f]{6}$/i.test(raw)?raw:fallback};
  const parse=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const hex=rgb=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  const lum=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const surface=parse(read('--type-scene',read('--surface','#f3eadf'))),base=parse(read('--type-scene-end',read('--base',hex(surface)))),rawInk=parse(read('--type-letter',read('--ink','#29201b'))),accent=parse(read('--type-letter-accent',read('--accent','#c13721')));
  const bgA=mix(surface,accent,kind==='editorial'?.10:.16),bgB=mix(surface,base,kind==='editorial'?.28:.34);
  const backgrounds=[bgA,mix(bgA,bgB,.5),bgB],minimum=c=>Math.min(...backgrounds.map(bg=>contrast(c,bg)));
  const black=[0,0,0],white=[255,255,255];
  const ink=minimum(rawInk)>=4.8?rawInk:minimum(black)>minimum(white)?black:white;
  // Preserve as much of the selected accent hue as contrast allows. When a
  // custom accent is near the background, move it only as far towards ink as needed.
  function readable(color){for(let i=0;i<=100;i++){let c=mix(color,ink,i/100);if(minimum(c)>=4.8)return c}return ink}
  const accessibleAccent=readable(accent);
  const faceTop=readable(mix(accessibleAccent,ink,.17)),faceMid=accessibleAccent,faceBottom=readable(mix(accessibleAccent,ink,.37));
  const depth=mix(mix(accessibleAccent,ink,.68),surface,.30);
  const cast=mix(ink,surface,.35);
  for(const [key,color] of Object.entries({
    '--type-background-a':bgA,'--type-background-b':bgB,'--type-ink':ink,'--type-accent':accessibleAccent,
    '--type-face-top':faceTop,'--type-face-mid':faceMid,'--type-face-bottom':faceBottom,'--type-depth':depth,'--type-cast':cast
  }))stage.style.setProperty(key,hex(color));
}
const typographyPalette = (selector, kind) => '('+typographyPaletteRuntime.toString()+')('+JSON.stringify(selector)+','+JSON.stringify(kind)+');';
export const effects = [
  effect('threshold-curtain', 'Threshold / Curtain', 'Page Transitions', 'A cinematic chapter transition. The outgoing copy resolves before the incoming copy appears; scrub from either direction or play the handoff.',
(`<section class="exp threshold"><div class="exp-stage curtain"><div class="scene scene-a"><div class="sun"></div></div><div class="scene scene-b">` +
  `<div class="moon"></div></div><div class="gate"></div><div class="threshold-copy copy-a" aria-hidden="false"><small data-ml-text="chapterA">` +
  `CHAPTER 01 / SOLSTICE</small><strong class="exp-title"><span data-ml-text="titleA1">Before</span><br><span data-ml-text="titleA2">the shift.</span></strong>` +
  `</div><div class="threshold-copy copy-b" aria-hidden="true"><small data-ml-text="chapterB">CHAPTER 02 / BLUE HOUR</small><strong class="exp-title">` +
  `<span data-ml-text="titleB1">Everything</span><br><span data-ml-text="titleB2">changes.</span></strong></div></div><div class="exp-tools"><label>` +
  `<span data-ml-text="slider">Transition</span><input type="range" min="0" max="100" value="0"></label><button data-ml-text="play">Play / reverse</button>` +
  `</div></section>`),
(`.threshold .curtain{--p:0%}.threshold .scene{position:absolute;inset:0;overflow:hidden}.threshold .threshold-copy{position:absolute;inset:0;display:flex;` +
  `flex-direction:column;justify-content:center;gap:12px;padding:7%;color:var(--scene-copy-readable,var(--scene-copy,#fff6e9));z-index:3;pointer-events:none;` +
  `text-shadow:0 2px 16px #16182750;will-change:opacity,transform}.threshold .copy-b{opacity:0;visibility:hidden}.threshold .threshold-copy small{` +
  `font-size:10px;letter-spacing:.16em}.threshold .threshold-copy strong{position:relative;max-width:100%;overflow-wrap:break-word}.threshold .scene-a{` +
  `background:linear-gradient(125deg,color-mix(in srgb,var(--scene-a) 20%,#111) 0%,color-mix(in srgb,var(--scene-a) 42%,#111) 66%,color-mix(in srgb,` +
  `var(--scene-a) 72%,var(--surface)))}.threshold .scene-b{` +
  `background:linear-gradient(125deg,color-mix(in srgb,var(--scene-b) 20%,#0c1020),color-mix(in srgb,var(--scene-b) 42%,#101522) 65%,color-mix(in srgb,` +
  `var(--scene-b) 72%,var(--surface)));clip-path:inset(0 calc(100% - var(--p)) 0 0)}.threshold .sun,.threshold .moon{position:absolute;right:9%;top:50%;` +
  `width:43%;aspect-ratio:1;border-radius:50%;transform:translateY(-50%);` +
  `background:radial-gradient(circle at 35% 29%,color-mix(in srgb,var(--light-a) 22%,white),var(--light-a) 40%,color-mix(in srgb,var(--light-a) 55%,#261521) ` +
  `76%);box-shadow:0 0 50px color-mix(in srgb,var(--light-a) 36%,transparent)}.threshold .moon{` +
  `background:radial-gradient(circle at 33% 25%,color-mix(in srgb,var(--light-b) 22%,white),var(--light-b) 43%,color-mix(in srgb,var(--light-b) 58%,#101b36) ` +
  `75%);box-shadow:0 0 50px color-mix(in srgb,var(--light-b) 36%,transparent)}.threshold .gate{position:absolute;left:var(--p);top:0;bottom:0;width:5px;` +
  `background:color-mix(in srgb,var(--accent) 45%,white);box-shadow:0 0 28px 8px color-mix(in srgb,var(--accent) 55%,transparent);transform:translateX(-50%);` +
  `opacity:var(--gate,0);z-index:2;pointer-events:none}`),
sliderRuntime('.threshold', `root.querySelector('.curtain').style.setProperty('--p',s.value+'%');root.querySelector('.curtain').style.setProperty('--gate',Math.sin(+s.value/100*Math.PI));`+chapterTextPaint)),
  effect('prism-portal', 'Prism Portal', 'Page Transitions', 'An iris transition with light-catching concentric bands and a sequential text handoff. Scrub forward or back without overlapping chapters.',
(`<section class="exp portal"><div class="exp-stage portal-stage"><div class="portal-a"><i></i></div><div class="portal-b"><i></i></div>` +
  `<div class="portal-ring"></div><div class="portal-copy copy-a" aria-hidden="false"><span class="exp-label" data-ml-text="chapterA">A / MATERIAL</span>` +
  `<strong class="exp-title"><span data-ml-text="titleA1">Enter</span><br><span data-ml-text="titleA2">another</span><br><span data-ml-text="titleA3">` +
  `world.</span></strong></div><div class="portal-copy copy-b" aria-hidden="true"><span class="exp-label" data-ml-text="chapterB">B / CHROMATIC</span>` +
  `<strong class="exp-title"><span data-ml-text="titleB1">Beyond</span><br><span data-ml-text="titleB2">the frame.</span></strong></div></div>` +
  `<div class="exp-tools"><label><span data-ml-text="slider">Aperture</span><input type="range" min="0" max="100" value="0"></label>` +
  `<button data-ml-text="play">Open / close</button></div></section>`),
(`.portal-stage{--r:0%;background:color-mix(in srgb,var(--scene-a) 18%,#111);color:var(--scene-copy-readable,var(--scene-copy,#fff))}.portal-a,.portal-b{` +
  `position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 65%,color-mix(in srgb,var(--scene-a) 52%,#151827),color-mix(in srgb,` +
  `var(--scene-a) 19%,#10131d) 70%)}.portal-b{clip-path:circle(var(--r) at 50% 50%);` +
  `background:radial-gradient(ellipse at center 70%,color-mix(in srgb,var(--light-b) 75%,var(--scene-b)),color-mix(in srgb,var(--scene-b) 53%,#21122a) 46%,` +
  `color-mix(in srgb,var(--scene-b) 31%,#141325) 80%)}.portal-a i,.portal-b i{position:absolute;inset:10% 16%;border-radius:50%;` +
  `border:1px solid color-mix(in srgb,var(--light-a) 80%,transparent);` +
  `box-shadow:0 0 35px color-mix(in srgb,var(--light-a) 32%,transparent),inset 0 0 28px color-mix(in srgb,var(--light-a) 21%,transparent);` +
  `transform:rotate(-25deg) scaleX(.75)}.portal-b i{border-color:var(--light-b);box-shadow:0 0 30px color-mix(in srgb,var(--light-b) 62%,transparent)}` +
  `.portal-copy{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:8%;` +
  `color:var(--scene-copy-readable,var(--scene-copy,#fff7eb));text-shadow:0 2px 18px #322541bb;z-index:3;pointer-events:none;will-change:opacity,transform}` +
  `.portal-copy strong{position:relative;max-width:100%;overflow-wrap:break-word;text-shadow:0 2px 16px #000c}.portal-copy::before{content:"";` +
  `position:absolute;inset:12%;background:radial-gradient(ellipse at 50% 50%,#0009,transparent 72%);pointer-events:none;z-index:-1}.portal-stage .copy-b{` +
  `opacity:0;visibility:hidden}.portal-ring{position:absolute;left:50%;top:50%;width:calc(var(--r)*2);aspect-ratio:1;transform:translate(-50%,-50%);` +
  `border-radius:50%;border:2px solid color-mix(in srgb,var(--accent) 36%,white);box-shadow:0 0 22px var(--accent);opacity:var(--ring,0);pointer-events:none;` +
  `z-index:2}`),
sliderRuntime('.portal', `const st=root.querySelector('.portal-stage');st.style.setProperty('--r',(+s.value*1.15)+'%');st.style.setProperty('--ring',Math.sin(+s.value/100*Math.PI));`+chapterTextPaint)),
  effect('architectural-tunnel', 'Vanishing Point', 'Storytelling', 'Walk through an original vaulted gallery. Stone ribs, continuous floor slabs and receding light are projected from spatial geometry; the same scrub position always produces the same scene.',
(`<section class="exp tunnel"><div class="exp-tools story-tools"><label><span data-ml-text="slider">Journey</span>` +
  `<input type="range" min="0" max="100" value="0"></label><button data-ml-text="play">Play / reverse</button></div><div class="exp-stage tunnel-stage">` +
  `<canvas aria-label="Perspective stone gallery with vaulted ribs" role="img"></canvas><div class="tunnel-copy"><small data-ml-text="study">` +
  `AN ARCHITECTURAL STUDY · 01</small><strong class="exp-title"><span data-ml-text="titleA1">Beyond</span><br><span data-ml-text="titleA2">` +
  `the threshold.</span></strong></div><span class="exp-label" data-ml-text="label">VIRTUAL CAMERA / WALKTHROUGH</span>` +
  `<output class="tunnel-position" aria-hidden="true">0.0 m</output></div></section>`),
(`.exp.tunnel{width:min(100%,760px);align-self:start}.tunnel .story-tools{border-top:0;border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent);` +
  `padding:8px 12px}.tunnel-stage{height:min(clamp(230px,53vw,370px),max(195px,calc(100dvh - 104px)));` +
  `background:radial-gradient(ellipse,var(--tunnel-fog),var(--tunnel-wall) 90%);color:var(--scene-copy-readable,var(--scene-copy,#fff))}.tunnel-stage canvas{` +
  `position:absolute;inset:0;width:100%;height:100%}.tunnel-stage::after{content:'';position:absolute;inset:0;` +
  `background:linear-gradient(90deg,#1013199e,transparent 58%);pointer-events:none;z-index:1}.tunnel-copy{position:absolute;left:6%;bottom:12%;z-index:2;` +
  `display:grid;gap:10px;pointer-events:none;text-shadow:0 2px 18px #0c161d77}.tunnel-copy small{font-size:10px;letter-spacing:.14em;` +
  `color:var(--scene-copy-readable,var(--scene-copy,#fff8ed));font-weight:700}.tunnel-copy strong{color:var(--scene-copy-readable,var(--scene-copy,#fff9ef));` +
  `font:500 clamp(32px,7.2vw,69px)/.94 Georgia,serif;letter-spacing:-.055em}.tunnel-stage .exp-label{top:15px;left:6%;` +
  `color:var(--scene-copy-readable,var(--scene-copy,#fff9ef));background:#101319b8;padding:7px 9px;border:1px solid #fff4;border-radius:2px;font-size:9px}` +
  `.tunnel-position{position:absolute;bottom:12%;right:6%;z-index:2;font:600 11px ui-monospace,monospace;` +
  `color:var(--scene-copy-readable,var(--scene-copy,#fff9ef));padding:.5em .8em;background:#101319b8;border:1px solid #fff3;border-radius:3px}` +
  `.tunnel .exp-tools button{min-height:40px;white-space:nowrap}.tunnel .exp-tools input{min-height:32px}@media(max-width:420px){.tunnel-copy{bottom:10%}` +
  `.tunnel-position{bottom:10%}.tunnel .exp-tools button{padding-inline:8px}}`),
(`(()=>{const root=document.querySelector('.tunnel'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),slider=root.querySelector('input'),` +
  `button=root.querySelector('button'),copy=root.querySelector('.tunnel-copy strong'),label=root.querySelector('.tunnel-position');if(!ctx){` +
  `button.disabled=slider.disabled=true;return}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),style=getComputedStyle(root),config=globalThis.motionLabConfig||{},say=(key,fallback)=>` +
  `typeof config.text?.[key]==='string'?config.text[key]:fallback;
const hex=(token,fallback)=>{const c=style.getPropertyValue(token).trim();return /^#[0-9a-f]{6}$/i.test(c)?c:fallback};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),str=a=>'rgb('+a.join(',')+')';
const accent=hex('--accent','#bb7852'),stone=rgb(hex('--tunnel-stone','#ebdabb')),floor=rgb(hex('--tunnel-floor','#9e9380')),wall=rgb(hex('--tunnel-wall',` +
  `'#b7ad99')),mist=rgb(hex('--tunnel-fog','#eeddb5')),lightColor=rgb(hex('--tunnel-light','#fff0c4')),shadow=rgb(hex('--tunnel-shadow','#514746'));
const palette={fog:mist,floor,wall,roof:mix(wall,stone,.58),stone,face:mix(stone,shadow,.56)};
const position=Number(config.settings?.initialProgress);if(Number.isFinite(position))slider.value=Math.max(0,Math.min(100,position));
canvas.setAttribute('aria-label',say('canvasLabel','Perspective stone gallery with vaulted ribs'));
let frame=0,mode=-1,lastP=-1;const steps=28,spacing=1.8,floorY=-1.7,wallY=.25,rad=2.18,archH=1.68;
const arc=Array.from({length:33},(_,i)=>{const t=Math.PI*i/32;return [rad*Math.cos(t),wallY+archH*Math.sin(t)]});
const profile=[[rad,floorY],...arc,[-rad,floorY]];
function draw(){
const rect=canvas.getBoundingClientRect(),dpr=Math.min(1.75,devicePixelRatio||1),cw=Math.max(1,Math.round(rect.width*dpr)),ch=Math.max(1,` +
  `Math.round(rect.height*dpr));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.setTransform(dpr,0,0,dpr,0,0);` +
  `const w=rect.width,h=rect.height;if(!w||!h)return;
const p=+slider.value/100,cam=.72+p*19.8,eyeX=.18*Math.sin(p*Math.PI*1.6),eyeY=-.45+.13*Math.sin(p*Math.PI),f=h*.92,cx=w*(.58-.06*Math.sin(p*Math.PI)),` +
  `cy=h*.47;
const project=(x,y,z)=>{const k=f/Math.max(.12,z-cam);return[cx+(x-eyeX)*k,cy-(y-eyeY)*k]};
const fog=(rgb,z,k=1)=>{const t=Math.min(.94,1-Math.exp(-Math.max(0,z-cam)*.048));return 'rgb('+rgb.map((v,i)=>` +
  `Math.round(Math.min(255,v*k*(1-t)+palette.fog[i]*t))).join(',')+')'};
function poly(points,color,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=color;` +
  `ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.65;ctx.stroke()}}
const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.75);glow.addColorStop(0,str(lightColor));glow.addColorStop(.25,str(mix(mist,wall,.4)));` +
  `glow.addColorStop(1,str(mix(wall,shadow,.73)));ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
// Long floor slabs and vault panels are generated from common world coordinates. Draw back to front.
for(let i=steps;i>=0;i--){const z=i*spacing,z2=z+spacing;if(z2<=cam+.13)continue;const near=Math.max(z,cam+.13),mid=(near+z2)*.5;
for(let j=0;j<profile.length-1;j++){let [x1,y1]=profile[j],[x2,y2]=profile[j+1],tone=j===0||j===profile.length-2?palette.wall:palette.roof,` +
  `shade=.84+.15*Math.sin(Math.PI*j/(profile.length-1));` +
  `poly([project(x1,y1,near),project(x2,y2,near),project(x2,y2,z2),project(x1,y1,z2)],fog(tone,mid,shade+(i%2)*.015));}
for(let tile=0;tile<4;tile++){let a=-rad+tile*rad/2,b=a+rad/2;` +
  `poly([project(a,floorY,near),project(b,floorY,near),project(b,floorY,z2),project(a,floorY,z2)],fog(palette.floor,mid,.91+((i+tile)%2)*.075),` +
  `fog(palette.face,mid,.85))}
if(z<cam+.15)continue;
const depth=.32,ribWidth=.245,front=z-.035,back=z+depth;
for(let j=0;j<profile.length-1;j++){let [x1,y1]=profile[j],[x2,y2]=profile[j+1];let inner=(x,y)=>` +
  `[x*(1-ribWidth/rad),y<=wallY?y:wallY+(y-wallY)*(1-ribWidth/archH)];let [ix1,iy1]=inner(x1,y1),[ix2,iy2]=inner(x2,y2);
const u=j/(profile.length-1),lit=.94+.16*Math.sin(Math.PI*u)+.05*Math.cos(Math.PI*u);
poly([project(ix1,iy1,front),project(ix2,iy2,front),project(ix2,iy2,back),project(ix1,iy1,back)],fog(palette.face,z,.65+.20*Math.sin(Math.PI*u)));
poly([project(ix1,iy1,front),project(ix2,iy2,front),project(x2,y2,front),project(x1,y1,front)],fog(palette.stone,z,lit));
ctx.beginPath();ctx.moveTo(...project(ix1,iy1,front));ctx.lineTo(...project(ix2,iy2,front));ctx.strokeStyle=fog(palette.stone,z,1.13);` +
  `ctx.lineWidth=Math.min(2,Math.max(.5,f/(z-cam)*.003));ctx.stroke();
}
// Recessed vertical light slits and a contact shadow along the floor edge.
if(i%2===0){for(const side of [-1,1]){let x=side*(rad-.013),a=z+depth+.17,b=a+.12,y0=-1.2,y1=-.02;` +
  `poly([project(x,y0,a),project(x,y1,a),project(x,y1,b),project(x,y0,b)],fog(palette.face,z,.59));` +
  `poly([project(x,y0+.065,a+.036),project(x,y1-.065,a+.036),project(x,y1-.065,b-.036),project(x,y0+.065,b-.036)],fog(lightColor,z,1.03));}}
for(const side of [-1,1]){const x=side*(rad-.026),y=floorY+.26;` +
  `poly([project(x,y,front),project(x,y+.073,front),project(x,y+.073,back+.42),project(x,y,back+.42)],fog(palette.stone,z,1.12));ctx.beginPath();` +
  `let a=project(x,y+.073,front),b=project(x,y+.073,back+.42);ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=Math.max(.8,Math.min(4,f/(z-cam)*.012));` +
  `ctx.strokeStyle=accent;ctx.globalAlpha=Math.max(.18,1-(z-cam)*.026);ctx.stroke();ctx.globalAlpha=1;}
}
const light=ctx.createRadialGradient(cx,cy,1,cx,cy,h*.42);light.addColorStop(0,'rgba('+lightColor.join(',')+',.23)');light.addColorStop(1,'#ffffff00');` +
  `ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#18232912');shade.addColorStop(.66,'#18232900');shade.addColorStop(1,'#17282d53');` +
  `ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
const section=Math.min(2,Math.floor(p*3));if(mode!==section){mode=section;` +
  `const lines=[[say('titleA1','Beyond'),say('titleA2','the threshold.')],[say('titleB1','A quiet'),say('titleB2','passage.')],[say('titleC1','Into'),` +
  `say('titleC2','the light.')]][mode];copy.replaceChildren(document.createTextNode(lines[0]),document.createElement('br'),document.createTextNode(lines[1]))}` +
  `label.value=lastP===p?label.value:(p*19.8).toFixed(1)+' m';lastP=p;
}
const ro=new ResizeObserver(draw);ro.observe(canvas);slider.addEventListener('input',()=>{cancelAnimationFrame(frame);draw()});` +
  `button.addEventListener('click',()=>{cancelAnimationFrame(frame);const from=+slider.value,to=from>` +
  `50?0:100,start=performance.now(),ms=parseFloat(getComputedStyle(root).getPropertyValue('--duration'))||700;function tick(t){` +
  `let p=reduced.matches?1:Math.min(1,(t-start)/(ms*2.7));slider.value=from+(to-from)*(p*p*(3-2*p));draw();if(p<1)frame=requestAnimationFrame(tick)}` +
  `frame=requestAnimationFrame(tick)});window.addEventListener('pagehide',event=>{cancelAnimationFrame(frame);frame=0;if(!event.persisted)ro.disconnect()});` +
  `window.addEventListener('pageshow',event=>{if(event.persisted)draw()});draw()})();`)),
  effect('ribbon-story', 'Ribbon Narrative', 'Storytelling', 'A sculptural metallic ribbon threads three chapters together. The continuous surface unfolds as the timeline is scrubbed, preserving the exact forward / reverse story state.',
(`<section class="exp ribbon-story"><div class="exp-tools story-tools"><label><span data-ml-text="slider">Story</span>` +
  `<input type="range" min="0" max="100" value="29"></label><button data-ml-text="play">Play / reverse</button></div><div class="exp-stage ribbon-stage">` +
  `<span class="exp-label" data-ml-text="label">MOTION STUDY / CONTINUITY</span>` +
  `<svg viewBox="0 0 680 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ribbon-metal" x1="0" y1="0" x2=".15" y2="1">` +
  `<stop style="stop-color:color-mix(in srgb,var(--ribbon-metal) 35%,var(--ribbon-highlight))"/><stop offset=".15" style="stop-color:var(--ribbon-highlight)"/>` +
  `<stop offset=".28" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 80%,var(--ribbon-back))"/>` +
  `<stop offset=".51" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 68%,var(--ribbon-highlight))"/>` +
  `<stop offset=".62" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 61%,var(--ribbon-back))"/>` +
  `<stop offset=".8" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 30%,var(--ribbon-highlight))"/>` +
  `<stop offset="1" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 52%,var(--ribbon-back))"/></linearGradient>` +
  `<linearGradient id="ribbon-back" x1="0" y1="1" x2="1" y2="0"><stop style="stop-color:var(--ribbon-back)"/>` +
  `<stop offset=".4" style="stop-color:color-mix(in srgb,var(--ribbon-back) 30%,var(--ribbon-highlight))"/>` +
  `<stop offset=".65" style="stop-color:color-mix(in srgb,var(--ribbon-back) 75%,var(--ribbon-metal))"/>` +
  `<stop offset="1" style="stop-color:color-mix(in srgb,var(--ribbon-back) 35%,var(--ribbon-highlight))"/></linearGradient><linearGradient id="ribbon-edge">` +
  `<stop style="stop-color:var(--ribbon-highlight)"/><stop offset=".46" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 32%,var(--ribbon-highlight))"/>` +
  `<stop offset=".8" style="stop-color:var(--ribbon-highlight)"/>` +
  `<stop offset="1" style="stop-color:color-mix(in srgb,var(--ribbon-metal) 55%,var(--ribbon-back))"/></linearGradient>` +
  `<filter id="ribbon-shadow" x="-30%" y="-60%" width="160%" height="250%"><feGaussianBlur stdDeviation="14"/></filter><mask id="ribbon-reveal">` +
  `<path class="trace" pathLength="100" d="M-60 255 C95 245 105 21 255 67 S360 290 475 222 S540 70 741 88" fill="none" stroke="white" stroke-width="130" ` +
  `stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"/></mask></defs><g class="ribbon-ghost">` +
  `<path d="M-60 255 C95 245 105 21 255 67 S360 290 475 222 S540 70 741 88" fill="none" stroke-width="55" style="stroke:color-mix(in srgb,var(--ribbon-back) ` +
  `18%,transparent)" stroke-linecap="round"/></g><g mask="url(#ribbon-reveal)">` +
  `<path d="M-60 272 C95 262 105 38 255 84 S360 307 475 239 S540 87 741 105" fill="none" stroke-width="64" style="stroke:color-mix(in srgb,var(--ribbon-back) ` +
  `40%,transparent)" filter="url(#ribbon-shadow)"/><path d="M-60 232 C91 205 95 -9 265 42 C383 78 366 237 463 195 C545 159 524 35 740 60 L740 114 C563 83 564 ` +
  `213 482 248 C355 318 338 126 241 94 C116 53 122 279 -60 280 Z" fill="url(#ribbon-back)" style="stroke:var(--ribbon-back)" stroke-width=".8"/>` +
  `<path d="M-60 232 C91 205 95 -9 265 42 C383 78 366 237 463 195 C545 159 524 35 740 60 L740 105 C561 73 556 204 478 239 C360 302 342 118 245 84 C116 38 122 ` +
  `266 -60 269 Z" fill="url(#ribbon-metal)"/><path d="M-60 232 C91 205 95 -9 265 42 C383 78 366 237 463 195 C545 159 524 35 740 60" fill="none" ` +
  `stroke="url(#ribbon-edge)" stroke-width="2"/><path d="M-60 269 C122 266 116 38 245 84 C342 118 360 302 478 239 C556 204 561 73 740 105" fill="none" ` +
  `style="stroke:var(--ribbon-back)" stroke-opacity=".5" stroke-width="1.3"/></g><circle r="4" cx="0" cy="0" class="bead"/></svg><div class="chapter">` +
  `<small data-ml-text="chapterA">01 / ARRIVAL</small><strong class="exp-title" data-ml-text="titleA">Begin.</strong><span data-ml-text="detailA">` +
  `Follow the continuous thread.</span></div><span class="ribbon-progress">01 / 03</span></div></section>`),
(`.exp.ribbon-story{width:min(100%,760px);align-self:start}.ribbon-story .story-tools{border-top:0;` +
  `border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent);padding:8px 12px}.ribbon-stage{` +
  `height:min(clamp(230px,52vw,360px),max(195px,calc(100dvh - 104px)));` +
  `background:radial-gradient(ellipse at 38% 20%,color-mix(in srgb,var(--ribbon-scene) 75%,var(--ribbon-highlight)),var(--ribbon-scene) 70%);` +
  `color:var(--readable-ink,var(--ink))}.ribbon-stage>.exp-label{color:var(--readable-on-ribbon-scene,var(--readable-ink));` +
  `background:var(--ribbon-scene,var(--surface));padding:3px 5px;border-radius:5px}.ribbon-stage svg{position:absolute;inset:0;width:100%;height:100%;` +
  `pointer-events:none}.ribbon-stage .bead{fill:var(--ribbon-highlight);stroke:var(--accent);stroke-width:1;filter:drop-shadow(0 0 5px var(--accent))}` +
  `.ribbon-stage .chapter{position:absolute;left:6%;bottom:8%;padding:15px 17px;background:var(--surface);` +
  `border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:11px;display:grid;gap:7px;max-width:67%;box-shadow:0 12px 30px #37251c15;` +
  `backdrop-filter:blur(8px)}.ribbon-stage .chapter small{font:650 10px system-ui;letter-spacing:.14em;color:var(--readable-muted,var(--muted));opacity:1}` +
  `.ribbon-stage .chapter .exp-title{font:450 clamp(36px,7.5vw,64px)/.94 Georgia,serif;color:var(--readable-ink,var(--ink));letter-spacing:-.065em}` +
  `.ribbon-stage .chapter span{font:12px system-ui;color:var(--readable-muted,var(--muted));opacity:16}.ribbon-progress{position:absolute;right:6%;bottom:9%;` +
  `font:600 11px ui-monospace,monospace;color:var(--readable-on-ribbon-scene,var(--readable-ink));background:var(--ribbon-scene,var(--surface));` +
  `padding:3px 5px;border-radius:5px}.ribbon-story .exp-tools button{min-height:40px;white-space:nowrap}.ribbon-story .exp-tools input{min-height:32px}`),
sliderRuntime('.ribbon-story', (`const p=+s.value/100,path=root.querySelector('.trace'),bead=root.querySelector('.bead'),chapter=root.querySelector('.chapter');` +
  `path.style.strokeDashoffset=100-100*p;let q=path.getPointAtLength(path.getTotalLength()*p);bead.setAttribute('cx',q.x);bead.setAttribute('cy',q.y);` +
  `const chapters=[[copy('chapterA','01 / ARRIVAL'),copy('titleA','Begin.'),copy('detailA','Follow the continuous thread.')],[copy('chapterB','02 / ` +
  `TRANSFORMATION'),copy('titleB','Evolve.'),copy('detailB','One motion becomes another.')],[copy('chapterC','03 / RESOLUTION'),copy('titleC','Arrive.'),` +
  `copy('detailC','A single story, end to end.')]];let i=Math.min(2,Math.floor(p*3));chapter.querySelector('small').textContent=chapters[i][0];` +
  `chapter.querySelector('strong').textContent=chapters[i][1];chapter.querySelector('span').textContent=chapters[i][2];` +
  `root.querySelector('.ribbon-progress').textContent='0'+(i+1)+' / 03';`))),
  effect('editorial-float', 'Editorial Entrance', 'Typography', 'A typographic opening with editable copy, a palette-matched scene and contrast-safe accent lettering. Each line reveals through a soft mask; replay anytime.',
(`<section class="exp editorial"><div class="exp-stage editorial-stage"><span class="exp-label" data-ml-text="label">TYPE STUDY / 01</span>` +
  `<div class="editorial-word"><div><strong data-ml-text="line1">Make the</strong></div><div><em data-ml-text="line2">ordinary</em></div><div>` +
  `<strong data-ml-text="line3">remarkable.</strong></div></div><div class="editorial-rule"></div></div><div class="exp-tools"><span data-ml-text="caption">` +
  `Three lines. One rhythm.</span><button data-ml-text="replay">Replay entrance</button></div></section>`),
(`.editorial-stage{height:clamp(245px,51vw,355px);background:linear-gradient(140deg,var(--type-background-a,color-mix(in srgb,var(--surface) 90%,` +
  `var(--accent))),var(--type-background-b,var(--surface)));color:var(--type-ink,var(--ink));padding:42px 7% 27px;display:grid;align-items:center}` +
  `.editorial-word{font:750 clamp(30px,7.9vw,70px)/1.03 system-ui;letter-spacing:-.055em;width:100%;max-width:100%;min-width:0}.editorial-word div{` +
  `overflow:hidden;padding-bottom:.14em;max-width:100%}.editorial-word strong,.editorial-word em{display:block;overflow-wrap:anywhere;white-space:normal;` +
  `max-width:100%;animation:ml-type var(--duration) var(--ease) both}.editorial-word em{font:400 italic 1.03em/1.04 Georgia,serif;` +
  `color:var(--type-accent,var(--ink));animation-delay:var(--editorial-stagger,100ms)}.editorial-word div:last-child strong{` +
  `animation-delay:var(--editorial-delay,200ms)}.editorial-rule{position:absolute;right:7%;bottom:6%;width:15%;height:1px;` +
  `background:var(--type-accent,var(--accent));animation:ml-rule var(--duration) var(--ease) both;transform-origin:right}@keyframes ml-type{from{` +
  `transform:translateY(110%);opacity:0}to{transform:translateY(0);opacity:1}}@keyframes ml-rule{from{transform:scaleX(0)}to{transform:scaleX(1)}}`),
typographyPalette('.editorial', 'editorial')+(`(()=>{const root=document.querySelector('.editorial'),stage=root.querySelector('.editorial-stage'),word=root.querySelector('.editorial-word');` +
  `const stagger=Number(globalThis.motionLabConfig?.settings?.staggerMs??100),delay=Number.isFinite(stagger)?Math.max(0,Math.min(400,stagger)):100;` +
  `stage.style.setProperty('--editorial-stagger',delay+'ms');stage.style.setProperty('--editorial-delay',(delay*2)+'ms');function fit(){word.style.fontSize='';` +
  `const computed=getComputedStyle(word),box=getComputedStyle(stage);` +
  `let base=parseFloat(computed.fontSize)||36,available=stage.clientHeight-parseFloat(box.paddingTop)-parseFloat(box.paddingBottom);` +
  `if(!Number.isFinite(available)||available<=0)return;for(let size=base;size>=14;size-=1){word.style.fontSize=size+'px';` +
  `if(word.scrollHeight<=available+1&&word.scrollWidth<=word.clientWidth+1)break}}if(typeof ResizeObserver==='function'){let observer=new ResizeObserver(fit);` +
  `observer.observe(stage);window.addEventListener('pagehide',event=>{if(!event.persisted)observer.disconnect()});window.addEventListener('pageshow',event=>{` +
  `if(event.persisted)fit()})}fit();document.fonts?.ready.then(fit);root.querySelector('button').addEventListener('click',()=>{` +
  `word.querySelectorAll('strong,em').forEach(n=>{n.style.animation='none';void n.offsetWidth;n.style.animation=''})})})();`)),
  effect('kinetic-headline', 'Kinetic Letterform', 'Typography', 'A palette-matched dimensional headline with editable copy and contrast-safe accent shading. Scrub its depth and perspective for a dramatic but legible transformation.',
(`<section class="exp typeform"><div class="exp-stage typeform-stage"><span class="exp-label" data-ml-text="label">TYPE / DEPTH / MOTION</span>` +
  `<div class="typeform-word"><span aria-hidden="true" data-ml-text="word">FORM.</span><strong data-ml-text="word">FORM.</strong><small data-ml-text="caption">` +
  `NOT JUST A WORD.</small></div></div><div class="exp-tools"><label><span data-ml-text="slider">Depth</span><input type="range" min="0" max="100" value="45">` +
  `</label><button data-ml-text="play">Push / return</button></div></section>`),
(`.typeform-stage{display:grid;place-items:center;background:radial-gradient(ellipse at center,var(--type-background-a,color-mix(in srgb,var(--surface) 84%,` +
  `var(--accent))),var(--type-background-b,var(--surface)) 75%);color:var(--type-ink,var(--ink));perspective:550px;--depth:15px;--turn:-5deg}.typeform-word{` +
  `position:relative;text-align:center;width:74%;min-width:0;max-width:100%;transform:rotateY(var(--turn));transform-style:preserve-3d;` +
  `--word-size:clamp(52px,16vw,124px)}.typeform-word strong,.typeform-word span{display:block;font:900 var(--word-size)/1.02 system-ui;letter-spacing:-.055em;` +
  `white-space:normal;overflow-wrap:anywhere;max-width:100%;text-wrap:balance}.typeform-word span{position:absolute;inset:0;` +
  `transform:translate3d(min(var(--depth),clamp(12px,4vw,28px)),min(var(--depth),clamp(12px,4vw,28px)),-40px);color:var(--type-depth,var(--muted));` +
  `text-shadow:0 10px 18px color-mix(in srgb,var(--type-cast,var(--ink)) 38%,transparent)}.typeform-word strong{position:relative;transform:translateZ(35px);` +
  `background:linear-gradient(var(--type-face-top,var(--ink)),var(--type-face-mid,var(--ink)) 62%,var(--type-face-bottom,var(--ink)));background-clip:text;` +
  `color:transparent;filter:drop-shadow(0 3px 1px color-mix(in srgb,var(--type-cast,var(--ink)) 60%,transparent))}.typeform-word small{display:block;` +
  `letter-spacing:.24em;font-size:10px;margin-top:19px}`),
typographyPalette('.typeform', 'kinetic')+sliderRuntime('.typeform', (`const st=root.querySelector('.typeform-stage'),word=root.querySelector('.typeform-word');if(word.querySelector('[data-ml-text="word"]').textContent.length>` +
  `8)word.style.setProperty('--word-size','clamp(25px,8vw,72px)');st.style.setProperty('--depth',(3+25*+s.value/100)+'px');` +
  `st.style.setProperty('--turn',(-26+52*+s.value/100)+'deg')`))),
  effect('focus-cards', 'Focus / Spatial Cards', 'Interface Systems', 'Give a selected feature the spotlight: expand a dimensional card, gently dim its neighbors, and reveal useful details without losing context.',
(`<section class="exp focus-cards"><div class="exp-stage focus-stage"><span class="exp-label" data-ml-text="label">CHOOSE A CAPABILITY</span>` +
  `<div class="focus-grid"><button class="focus-card" aria-pressed="false"><span class="orb-icon"></span><b data-ml-text="title1">Design</b>` +
  `<small data-ml-text="detail1">Curate the experience.</small></button><button class="focus-card" aria-pressed="false"><span class="cube-icon"></span>` +
  `<b data-ml-text="title2">Build</b><small data-ml-text="detail2">Compose the system.</small></button><button class="focus-card" aria-pressed="false">` +
  `<span class="wave-icon"></span><b data-ml-text="title3">Refine</b><small data-ml-text="detail3">Verify every detail.</small></button></div></div>` +
  `<div class="exp-tools"><span aria-live="polite" data-ml-text="prompt">Select a card to explore.</span><button data-reset data-ml-text="reset">` +
  `Reset focus</button></div></section>`),
(`.focus-stage{display:grid;place-items:center;background:radial-gradient(ellipse at 60% 40%,color-mix(in srgb,var(--accent) 14%,var(--focus-scene)),` +
  `var(--focus-scene));perspective:900px}.focus-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;width:92%;max-width:550px}.focus-card{` +
  `min-width:0;border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);background:var(--focus-card);` +
  `color:var(--focus-card-ink,var(--readable-ink,var(--ink)));padding:13px 8px;text-align:left;border-radius:10px;cursor:pointer;` +
  `transition:transform var(--duration) var(--ease),opacity var(--duration) var(--ease),box-shadow var(--duration) var(--ease)}.focus-card b,.focus-card small{` +
  `display:block}.focus-card b{font-size:17px;margin-top:18px}.focus-card small{font-size:10px;line-height:1.3;margin-top:6px;` +
  `color:var(--focus-card-ink,var(--readable-ink,var(--ink)));opacity:.78}.focus-card span{display:block;margin:10px auto;width:42px;height:42px;` +
  `transition:transform var(--duration) var(--ease)}.orb-icon{border-radius:50%;` +
  `background:radial-gradient(circle at 32% 26%,var(--focus-highlight),var(--focus-orb) 37%,color-mix(in srgb,var(--focus-orb) 44%,#23202a) 77%);` +
  `box-shadow:0 12px 15px #0005}.cube-icon{border-radius:9px;` +
  `background:linear-gradient(135deg,var(--focus-highlight),var(--focus-cube),color-mix(in srgb,var(--focus-cube) 45%,#23202a));` +
  `box-shadow:inset -5px -6px 9px #0005,0 12px 14px #0005;transform:rotate(20deg)}.wave-icon{border-radius:50%;border:9px solid var(--focus-ring-material);` +
  `box-shadow:inset 2px 3px 6px #0008,0 12px 14px #0005;transform:rotateX(35deg) rotateY(-30deg)}.focus-grid.active .focus-card:not([aria-pressed=true]){` +
  `opacity:.48;transform:scale(.95)}.focus-card[aria-pressed=true]{transform:scale(1.08) translateY(-8px);z-index:2;border-color:var(--accent);` +
  `box-shadow:0 18px 34px #0005}.focus-card[aria-pressed=true] span{transform:rotate(-18deg) scale(1.23)}`),
(`(()=>{const r=document.querySelector('.focus-cards'),g=r.querySelector('.focus-grid'),cards=[...g.querySelectorAll('button')],` +
  `label=r.querySelector('.exp-tools span'),config=globalThis.motionLabConfig||{}` +
  `,prompt=typeof config.text?.prompt==='string'?config.text.prompt:'Select a card to explore.';function select(card){cards.forEach(x=>` +
  `x.setAttribute('aria-pressed',String(x===card)));g.classList.toggle('active',!!card);` +
  `label.textContent=card?card.querySelector('b').textContent+': '+card.querySelector('small').textContent:prompt}cards.forEach(c=>` +
  `c.addEventListener('click',()=>select(c.getAttribute('aria-pressed')==='true'?null:c)));r.querySelector('[data-reset]').onclick=()=>select(null);` +
  `const initial=config.settings?.initialCard;select(initial==='0'||initial==='1'||initial==='2'?cards[Number(initial)]:null)})();`)),
  effect('request-lifecycle', 'Lifecycle / Verified', 'Interface Systems', 'An illustrative, accessible process sequence with animated signal propagation. Fictional stages only; does not authenticate or send data.',
(`<section class="exp lifecycle"><div class="exp-stage life-stage"><span class="exp-label"><span data-ml-text="label">SYSTEM</span>` +
  ` / FICTIONAL WORKFLOW</span><div class="life-orb"><i></i><b aria-live="polite" data-ml-text="stage1">Intake</b><small>STAGE 01 / 04</small></div>` +
  `<div class="life-rail"><i></i><span data-ml-text="rail1">IN</span><span data-ml-text="rail2">CHECK</span><span data-ml-text="rail3">DATA</span>` +
  `<span data-ml-text="rail4">OUT</span></div></div><div class="exp-tools"><label><span data-ml-text="slider">Workflow</span>` +
  `<input type="range" min="0" max="100" value="0"></label><button data-ml-text="play">Run / reverse</button></div></section>`),
(`.life-stage{background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--life-scene) 63%,var(--life-glow)),color-mix(in srgb,var(--life-scene) 42%,` +
  `#111b21) 71%);display:grid;place-items:center;color:var(--scene-copy-readable,var(--scene-copy,#e5f6ec));--step:0%}.life-orb{display:flex;` +
  `align-items:center;flex-direction:column;gap:10px;position:relative}.life-orb i{height:62px;width:62px;display:block;border-radius:50%;` +
  `background:radial-gradient(circle at 28% 25%,var(--life-highlight),var(--life-glow) 37%,color-mix(in srgb,var(--life-glow) 42%,#11282d) 68%);` +
  `box-shadow:0 0 30px color-mix(in srgb,var(--life-glow) 52%,transparent),inset -6px -4px 12px #111b21;transform:scale(var(--orb,1))}.life-orb b{` +
  `font:750 clamp(27px,6vw,43px)/1 system-ui;letter-spacing:-.035em}.life-orb small{font-size:10px;letter-spacing:.17em;` +
  `color:var(--scene-copy-readable,var(--scene-copy,#e5f6ec));opacity:.8}.life-rail{position:absolute;left:10%;right:10%;bottom:12%;display:flex;` +
  `justify-content:space-between;border-top:1px solid color-mix(in srgb,var(--life-glow) 60%,transparent);gap:3px;padding-top:9px}.life-rail i{` +
  `position:absolute;left:0;top:-2px;height:3px;width:var(--step);background:var(--accent);box-shadow:0 0 12px var(--accent)}.life-rail span{font-size:9px;` +
  `letter-spacing:.07em;color:var(--scene-copy-readable,var(--scene-copy,#e5f6ec));opacity:.85}`),
sliderRuntime('.lifecycle', (`let p=+s.value/100,q=Math.min(3,Math.floor(p*4)),names=[copy('stage1','Intake'),copy('stage2','Verified'),copy('stage3','Persisted'),copy('stage4',` +
  `'Delivered')];root.querySelector('.life-orb b').textContent=names[q];` +
  `root.querySelector('.life-orb small').textContent=copy('stagePrefix','STAGE')+' 0'+(q+1)+' / 04';let st=root.querySelector('.life-stage');` +
  `st.style.setProperty('--step',100*p+'%');st.style.setProperty('--orb',1+.12*Math.sin(p*Math.PI*4)**2)`))),
  effect('liquid-contact', 'Light / Contact Reveal', 'Interface Systems', 'A contact CTA changes into a luminous, dimensional information panel on activation. The revealed example address is fictional.',
(`<section class="exp contact-reveal"><div class="exp-stage contact-stage"><span class="exp-label" data-ml-text="label">A CALL TO ACTION</span>` +
  `<div class="contact-pitch"><strong class="exp-title" data-ml-text="title">Let’s talk.</strong><button class="contact-button" aria-expanded="false">` +
  `<span data-ml-text="cta">Start a conversation</span><i aria-hidden="true">↗</i></button><div class="contact-address" hidden><span data-ml-text="address">` +
  `hello@example.com</span><small>Illustrative contact address</small></div></div></div><div class="exp-tools"><span data-ml-text="hint">` +
  `Click or press Enter to reveal.</span><button data-close data-ml-text="reset">Reset</button></div></section>`),
(`.contact-stage{display:grid;place-items:center;background:linear-gradient(135deg,var(--contact-scene),color-mix(in srgb,var(--accent) 15%,` +
  `var(--contact-scene)));color:var(--contact-ink-readable,var(--readable-ink,var(--ink)))}.contact-pitch{width:82%;max-width:400px;display:grid;gap:22px}` +
  `.contact-button{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px;border-radius:9px;` +
  `background:var(--accent);color:var(--on-accent,var(--ink));border:1px solid #fff5;box-shadow:0 14px 25px #0004,inset 0 1px 0 #fff8;font-weight:750;` +
  `overflow:hidden}.contact-button::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#fff7 49%,transparent 66%);` +
  `transform:translateX(-150%);transition:transform var(--duration) var(--ease);pointer-events:none}` +
  `.contact-button:hover::after,.contact-button[aria-expanded=true]::after{transform:translateX(145%)}.contact-button i{font-style:normal;font-size:23px}` +
  `.contact-address{font:700 clamp(17px,5vw,30px)/1.1 system-ui;letter-spacing:-.025em;animation:ml-address var(--duration) var(--ease) both;` +
  `overflow-wrap:anywhere}.contact-address small{display:block;font:11px system-ui;letter-spacing:.1em;margin-top:7px;` +
  `color:var(--contact-ink-readable,var(--readable-ink,var(--ink)));opacity:.8}@keyframes ml-address{from{opacity:0;transform:translateY(13px) scale(.94);` +
  `filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}`),
(`(()=>{const root=document.querySelector('.contact-reveal'),b=root.querySelector('.contact-button'),a=root.querySelector('.contact-address'),` +
  `config=globalThis.motionLabConfig||{},copy=(key,fallback)=>typeof config.text?.[key]==='string'?config.text[key]:fallback;function set(open){` +
  `b.setAttribute('aria-expanded',String(open));a.hidden=!open;` +
  `b.querySelector('span').textContent=open?copy('revealed','Contact revealed'):copy('cta','Start a conversation')}b.addEventListener('click',()=>` +
  `set(a.hidden));root.querySelector('[data-close]').onclick=()=>set(false);set(config.settings?.initialOpen===true)})();`))
];


// Authored fields for the nine original studies. Default values live next to
// their semantic hooks; the gallery only serializes validated scalar values.
const field = (initial, label, limit = 64, group = 'Copy') => ({initial, label, limit, group});
const color = (initial, token, label, group = 'Artwork') => ({initial, token, label, group});
const progress = initial => ({type: 'number', initial, label: 'Starting progress (%)', min: 0, max: 100, step: 1});
const foundationColors = {
  base: color('base', '--base', 'Preview background', 'Theme'),
  surface: color('surface', '--surface', 'Control surface', 'Theme'),
  ink: color('ink', '--ink', 'Control text', 'Theme'),
  muted: color('muted', '--muted', 'Secondary text', 'Theme')
};
const sceneColors = {
  ...foundationColors,
  sceneA: color('accent', '--scene-a', 'First scene'),
  sceneB: color('#597888', '--scene-b', 'Second scene'),
  lightA: color('accent', '--light-a', 'First light / material'),
  lightB: color('#81A7D9', '--light-b', 'Second light / material'),
  copy: color('#FFF7EB', '--scene-copy', 'Scene lettering')
};
const transitionFields = (first, second, slider, play) => ({
  chapterA: field(first[0], 'First chapter label', 44, 'First chapter'),
  titleA1: field(first[1], 'First headline line 1', 32, 'First chapter'),
  titleA2: field(first[2], 'First headline line 2', 32, 'First chapter'),
  ...(first[3]?{titleA3: field(first[3], 'First headline line 3', 32, 'First chapter')}: {}),
  chapterB: field(second[0], 'Second chapter label', 44, 'Second chapter'),
  titleB1: field(second[1], 'Second headline line 1', 32, 'Second chapter'),
  titleB2: field(second[2], 'Second headline line 2', 32, 'Second chapter'),
  slider: field(slider, 'Slider label', 24, 'Controls'),
  play: field(play, 'Play button', 24, 'Controls')
});
const typeColors = {
  ...foundationColors,
  scene: color('surface', '--type-scene', 'Scene start'),
  sceneEnd: color('base', '--type-scene-end', 'Scene end'),
  letter: color('ink', '--type-letter', 'Main lettering'),
  letterAccent: color('accent', '--type-letter-accent', 'Accent lettering')
};
const studyCustomization = {
  'threshold-curtain': {
    textSchema: transitionFields(['CHAPTER 01 / SOLSTICE', 'Before', 'the shift.'], ['CHAPTER 02 / BLUE HOUR', 'Everything', 'changes.'], 'Transition', 'Play / reverse'),
    colorSchema: sceneColors,
    settingsSchema: {initialProgress: progress(0)}
  },
  'prism-portal': {
    textSchema: transitionFields(['A / MATERIAL', 'Enter', 'another', 'world.'], ['B / CHROMATIC', 'Beyond', 'the frame.'], 'Aperture', 'Open / close'),
    colorSchema: {
      ...sceneColors,
      sceneB: color('#9C4755', '--scene-b', 'Second scene'),
      lightB: color('#E6B069', '--light-b', 'Second light / material')
    },
    settingsSchema: {initialProgress: progress(0)}
  },
  'architectural-tunnel': {
    textSchema: {
      study: field('AN ARCHITECTURAL STUDY · 01', 'Study label', 48),
      label: field('VIRTUAL CAMERA / WALKTHROUGH', 'Camera label', 48),
      canvasLabel: field('Perspective stone gallery with vaulted ribs', 'Accessible canvas description', 80),
      titleA1: field('Beyond', 'First chapter line 1', 30, 'First chapter'),
      titleA2: field('the threshold.', 'First chapter line 2', 30, 'First chapter'),
      titleB1: field('A quiet', 'Second chapter line 1', 30, 'Second chapter'),
      titleB2: field('passage.', 'Second chapter line 2', 30, 'Second chapter'),
      titleC1: field('Into', 'Third chapter line 1', 30, 'Third chapter'),
      titleC2: field('the light.', 'Third chapter line 2', 30, 'Third chapter'),
      slider: field('Journey', 'Slider label', 24, 'Controls'),
      play: field('Play / reverse', 'Play button', 24, 'Controls')
    },
    colorSchema: {
      ...foundationColors,
      stone: color('surface', '--tunnel-stone', 'Vault ribs'),
      floor: color('#9E9380', '--tunnel-floor', 'Floor slabs'),
      wall: color('accent', '--tunnel-wall', 'Walls and vault'),
      fog: color('base', '--tunnel-fog', 'Distant atmosphere'),
      light: color('#FFF0C4', '--tunnel-light', 'Recessed lights'),
      shadow: color('#514746', '--tunnel-shadow', 'Contact shadows'),
      copy: color('#FFF9EF', '--scene-copy', 'Scene lettering')
    },
    settingsSchema: {initialProgress: progress(0)}
  },
  'ribbon-story': {
    textSchema: {
      label: field('MOTION STUDY / CONTINUITY', 'Study label', 48),
      slider: field('Story', 'Slider label', 24, 'Controls'),
      play: field('Play / reverse', 'Play button', 24, 'Controls'),
      chapterA: field('01 / ARRIVAL', 'First chapter label', 32, 'First chapter'),
      titleA: field('Begin.', 'First title', 28, 'First chapter'),
      detailA: field('Follow the continuous thread.', 'First detail', 72, 'First chapter'),
      chapterB: field('02 / TRANSFORMATION', 'Second chapter label', 32, 'Second chapter'),
      titleB: field('Evolve.', 'Second title', 28, 'Second chapter'),
      detailB: field('One motion becomes another.', 'Second detail', 72, 'Second chapter'),
      chapterC: field('03 / RESOLUTION', 'Third chapter label', 32, 'Third chapter'),
      titleC: field('Arrive.', 'Third title', 28, 'Third chapter'),
      detailC: field('A single story, end to end.', 'Third detail', 72, 'Third chapter')
    },
    colorSchema: {
      ...foundationColors,
      scene: color('surface', '--ribbon-scene', 'Stage background'),
      material: color('accent', '--ribbon-metal', 'Ribbon metal'),
      back: color('#65584E', '--ribbon-back', 'Ribbon shadow side'),
      highlight: color('#FFF4DC', '--ribbon-highlight', 'Ribbon highlight')
    },
    settingsSchema: {initialProgress: progress(29)}
  },
  'editorial-float': {
    textSchema: {
      label: field('TYPE STUDY / 01', 'Study label', 48),
      line1: field('Make the', 'First line', 24, 'Headline'),
      line2: field('ordinary', 'Accent line', 24, 'Headline'),
      line3: field('remarkable.', 'Third line', 24, 'Headline'),
      caption: field('Three lines. One rhythm.', 'Footer caption', 54, 'Controls'),
      replay: field('Replay entrance', 'Replay button', 24, 'Controls')
    },
    colorSchema: typeColors,
    settingsSchema: {staggerMs: {type: 'number', initial: 100, label: 'Line stagger (ms)', min: 0, max: 400, step: 25}}
  },
  'kinetic-headline': {
    textSchema: {
      label: field('TYPE / DEPTH / MOTION', 'Study label', 48),
      word: field('FORM.', 'Headline', 18, 'Headline'),
      caption: field('NOT JUST A WORD.', 'Subtitle', 54, 'Headline'),
      slider: field('Depth', 'Slider label', 24, 'Controls'),
      play: field('Push / return', 'Play button', 24, 'Controls')
    },
    colorSchema: typeColors,
    settingsSchema: {initialProgress: progress(45)}
  },
  'focus-cards': {
    textSchema: {
      label: field('CHOOSE A CAPABILITY', 'Study label', 48),
      title1: field('Design', 'First card title', 20, 'First card'),
      detail1: field('Curate the experience.', 'First card detail', 54, 'First card'),
      title2: field('Build', 'Second card title', 20, 'Second card'),
      detail2: field('Compose the system.', 'Second card detail', 54, 'Second card'),
      title3: field('Refine', 'Third card title', 20, 'Third card'),
      detail3: field('Verify every detail.', 'Third card detail', 54, 'Third card'),
      prompt: field('Select a card to explore.', 'Unselected status', 54, 'Controls'),
      reset: field('Reset focus', 'Reset button', 24, 'Controls')
    },
    colorSchema: {
      ...foundationColors,
      scene: color('surface', '--focus-scene', 'Stage background'),
      card: color('surface', '--focus-card', 'Card surface'),
      cardInk: color('ink', '--focus-card-text', 'Card lettering'),
      orb: color('accent', '--focus-orb', 'First object'),
      cube: color('accent', '--focus-cube', 'Second object'),
      ring: color('accent', '--focus-ring-material', 'Third object'),
      highlight: color('#FFF6DB', '--focus-highlight', 'Lighting highlight')
    },
    settingsSchema: {initialCard: {
      type: 'select',
      initial: 'none',
      label: 'Starting focused card',
      options: [{value: 'none', label: 'None'}, {value: '0', label: 'First card'}, {value: '1', label: 'Second card'}, {value: '2', label: 'Third card'}]
    }}
  },
  'request-lifecycle': {
    textSchema: {
      label: field('SYSTEM', 'Study label', 24),
      stage1: field('Intake', 'First stage', 24, 'Workflow'),
      stage2: field('Verified', 'Second stage', 24, 'Workflow'),
      stage3: field('Persisted', 'Third stage', 24, 'Workflow'),
      stage4: field('Delivered', 'Fourth stage', 24, 'Workflow'),
      stagePrefix: field('STAGE', 'Stage count prefix', 16, 'Workflow'),
      rail1: field('IN', 'First rail label', 14, 'Workflow'),
      rail2: field('CHECK', 'Second rail label', 14, 'Workflow'),
      rail3: field('DATA', 'Third rail label', 14, 'Workflow'),
      rail4: field('OUT', 'Fourth rail label', 14, 'Workflow'),
      slider: field('Workflow', 'Slider label', 24, 'Controls'),
      play: field('Run / reverse', 'Play button', 24, 'Controls')
    },
    colorSchema: {
      ...foundationColors,
      scene: color('surface', '--life-scene', 'Stage background'),
      glow: color('accent', '--life-glow', 'Signal orb'),
      highlight: color('#F4FFDA', '--life-highlight', 'Lighting highlight'),
      copy: color('#E5F6EC', '--scene-copy', 'Scene lettering')
    },
    settingsSchema: {initialProgress: progress(0)}
  },
  'liquid-contact': {
    textSchema: {
      label: field('A CALL TO ACTION', 'Study label', 48),
      title: field('Let’s talk.', 'Headline', 35),
      cta: field('Start a conversation', 'CTA label', 36, 'Controls'),
      revealed: field('Contact revealed', 'Revealed-state CTA', 36, 'Controls'),
      address: field('hello@example.com', 'Illustrative address / contact text', 80, 'Contact'),
      hint: field('Click or press Enter to reveal.', 'Footer hint', 60, 'Controls'),
      reset: field('Reset', 'Reset button', 24, 'Controls')
    },
    colorSchema: {
      ...foundationColors,
      scene: color('surface', '--contact-scene', 'Stage background'),
      copy: color('ink', '--contact-copy', 'Scene lettering')
    },
    settingsSchema: {initialOpen: {type: 'toggle', initial: false, label: 'Start with contact revealed'}}
  }
};

// Calculate readable lettering on the actual configured scene, independently of
// the gallery shell. Contrast adjustments affect lettering only; material colors
// remain exactly as selected. This also handles near-background custom colors.
function experienceInkRuntime(id){
  const root=document.querySelector('.exp');if(!root)return;
  const style=getComputedStyle(root),read=(name,fallback)=>{const value=style.getPropertyValue(name).trim();return /^#[0-9a-f]{6}$/i.test(value)?value:fallback};
  const rgb=value=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const lum=a=>a.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const black=[0,0,0],white=[255,255,255],format=a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join('');
  function choose(role,requested,bgs){const color=rgb(requested),score=c=>Math.min(...bgs.map(bg=>contrast(c,bg)));
    if(score(color)>=4.5){root.style.setProperty(role,format(color));return;}
    const ink=score(black)>=score(white)?black:white;for(let i=1;i<=100;i++){const candidate=mix(color,ink,i/100);if(score(candidate)>=4.5){root.style.setProperty(role,format(candidate));return;}}
    root.style.setProperty(role,format(ink));
  }
  const surface=rgb(read('--surface','#f0f4ee')),accent=rgb(read('--accent','#23cb91')),ink=read('--ink','#29201b');
  if(id==='threshold-curtain'){
    const a=rgb(read('--scene-a','#23cb91')),b=rgb(read('--scene-b','#597888'));
    choose('--scene-copy-readable',read('--scene-copy','#fff7eb'),[mix(rgb('#111111'),a,.42),mix(rgb('#101522'),b,.42)]);
  }else if(id==='prism-portal'){
    const a=rgb(read('--scene-a','#23cb91')),b=rgb(read('--scene-b','#9c4755')),light=rgb(read('--light-b','#e6b069'));
    choose('--scene-copy-readable',read('--scene-copy','#fff7eb'),[mix(mix(rgb('#151827'),a,.52),black,.40),mix(mix(b,light,.75),black,.60)]);
  }else if(id==='architectural-tunnel'){
    const wall=rgb(read('--tunnel-wall','#b7ad99')),fog=rgb(read('--tunnel-fog','#eeddb5'));
    choose('--scene-copy-readable',read('--scene-copy','#fff9ef'),[mix(wall,black,.62),mix(fog,black,.62)]);
  }else if(id==='focus-cards'){
    choose('--focus-card-ink',read('--focus-card-text',ink),[rgb(read('--focus-card','#f0f4ee'))]);
  }else if(id==='request-lifecycle'){
    const scene=rgb(read('--life-scene','#334b47')),glow=rgb(read('--life-glow','#84d0a4'));
    choose('--scene-copy-readable',read('--scene-copy','#e5f6ec'),[mix(glow,scene,.63)]);
    choose('--life-edge-ink',read('--scene-copy','#e5f6ec'),[mix(rgb('#111b21'),scene,.42)]);
  }else if(id==='liquid-contact'){
    const scene=rgb(read('--contact-scene','#f0f4ee'));
    choose('--contact-ink-readable',read('--contact-copy',ink),[scene,mix(scene,accent,.15)]);
  }
}

// In a short preview the fixed stage must not crop a newly authored headline.
function fitExperienceCopy(){
  const root=document.querySelector('.exp');if(!root||typeof root.querySelectorAll!=='function')return;
  const stage=root.querySelector('.exp-stage');if(!stage)return;
  const items=[...root.querySelectorAll('.threshold-copy strong,.portal-copy strong,.tunnel-copy strong,.contact-pitch strong')];if(!items.length)return;
  function fit(){for(const item of items){
    item.style.fontSize='';const size=parseFloat(getComputedStyle(item).fontSize);if(!Number.isFinite(size)||!stage.clientHeight)continue;
    const maxHeight=stage.clientHeight*.56;
    for(let px=size;px>=18;px-=1){item.style.fontSize=px+'px';if(item.scrollHeight<=maxHeight&&item.scrollWidth<=item.clientWidth+1)break;}
  }}
  let resize,mutations;if(typeof ResizeObserver==='function'){resize=new ResizeObserver(fit);resize.observe(stage);}
  if(typeof MutationObserver==='function'){mutations=new MutationObserver(fit);for(const item of items)mutations.observe(item,{childList:true,characterData:true,subtree:true});}
  window.addEventListener('pagehide',event=>{if(!event.persisted){resize?.disconnect();mutations?.disconnect();}});
  window.addEventListener('pageshow',event=>{if(event.persisted)fit()});fit();
}

const editableTools = (`
.exp{color:var(--readable-ink,var(--ink))}
.exp-tools button:focus-visible,.focus-card:focus-visible,.contact-button:focus-visible{outline:2px solid var(--focus-ring,var(--readable-ink,var(--ink)));` +
  `outline-offset:3px}
.exp-tools button{color:var(--readable-ink,var(--ink))}
.exp-title,.focus-card b,.focus-card small,.life-rail span,.contact-button span{overflow-wrap:anywhere}
.exp-tools label span,.exp-tools button{min-width:0;overflow-wrap:anywhere}
.exp-tools label span{flex:0 1 auto;color:var(--readable-muted,var(--muted))}
.exp-tools label input{flex:1;min-width:40px}
.exp-tools button{max-width:55%}
.tunnel-copy{max-width:78%}.focus-card{padding-block:10px}.focus-card b{font-size:clamp(13px,3.8vw,17px)}.focus-card small{font-size:clamp(9px,2.6vw,11px)}` +
  `.focus-card span{margin:6px auto}
.life-stage .exp-label,.life-rail span{color:var(--life-edge-ink,var(--scene-copy-readable,var(--ink)));opacity:1}
`);
for (const descriptor of effects){
  const customization = studyCustomization[descriptor.id];
  if (!customization)continue;
  Object.assign(descriptor, customization);
  descriptor.css+=editableTools;
  // These roles are resolved before component scripts paint their first frame.
  descriptor.js = '('+experienceInkRuntime.toString()+')('+JSON.stringify(descriptor.id)+');'+descriptor.js;
  if (['threshold-curtain', 'prism-portal', 'architectural-tunnel', 'liquid-contact'].includes(descriptor.id))descriptor.js+='('+fitExperienceCopy.toString()+')();';
}

// Material role masks are original Blender RGB emission passes. Recolor in
// linear light and leave unmasked pixels and the source alpha unchanged.
export function recolorMaterialPixels(original,mask,roles){
  const toLinear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const fromLinear=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*Math.max(0,v)**(1/2.4)-.055));
  const lum=rgb=>.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  const clamp=v=>Math.min(.98,Math.max(.02,v));
  const odds=v=>v/(1-v),resolution=4096;
  const srgbToLinear=Float32Array.from({length:256},(_,i)=>toLinear(i));
  const linearToSrgb=Uint8Array.from({length:resolution+1},(_,i)=>fromLinear(i/resolution));
  const rgb=hex=>[1,3,5].map(i=>srgbToLinear[parseInt(hex.slice(i,i+2),16)]);
  // Precompute one small luminance/tint table per role, avoiding exponentiation
  // and per-pixel allocations when several animation states need recoloring.
  const tables=roles.map(role=>{
    if(!role||role.value.toUpperCase()===role.original.toUpperCase())return null;
    const color=rgb(role.value),lightness=lum(color),table=new Float32Array((resolution+1)*3);
    const exposure=odds(clamp(lightness))/odds(clamp(lum(rgb(role.original))));
    for(let i=0;i<=resolution;i++){
      const l=i/resolution,level=l*exposure/(1-l+l*exposure);
      for(let c=0;c<3;c++)table[i*3+c]=level<=lightness?(lightness>0?color[c]*level/lightness:0):color[c]+(1-color[c])*(level-lightness)/Math.max(1e-9,1-lightness);
    }
    return table;
  });
  const output=new Uint8ClampedArray(original);
  for(let i=0;i<original.length;i+=4){
    if(original[i+3]===0)continue;
    const denominator=Math.max(255,mask[i]+mask[i+1]+mask[i+2]);
    const r=tables[0]?mask[i]/denominator:0,g=tables[1]?mask[i+1]/denominator:0,b=tables[2]?mask[i+2]/denominator:0,total=r+g+b;
    if(total===0)continue;
    const sr=srgbToLinear[original[i]],sg=srgbToLinear[original[i+1]],sb=srgbToLinear[original[i+2]],index=Math.round(resolution*(.2126*sr+.7152*sg+.0722*sb))*3,keep=1-total;
    let red=sr*keep,green=sg*keep,blue=sb*keep;
    if(r){red+=tables[0][index]*r;green+=tables[0][index+1]*r;blue+=tables[0][index+2]*r}
    if(g){red+=tables[1][index]*g;green+=tables[1][index+1]*g;blue+=tables[1][index+2]*g}
    if(b){red+=tables[2][index]*b;green+=tables[2][index+1]*b;blue+=tables[2][index+2]*b}
    output[i]=linearToSrgb[Math.round(resolution*Math.max(0,Math.min(1,red)))];
    output[i+1]=linearToSrgb[Math.round(resolution*Math.max(0,Math.min(1,green)))];
    output[i+2]=linearToSrgb[Math.round(resolution*Math.max(0,Math.min(1,blue)))];
  }
  return output;
}
function widgetMaterials(root,artworks,roleDefaults,composite){
  const colors=globalThis.motionLabConfig?.colors||{};
  const roles=roleDefaults.map(role=>role?{original:role.original,value:/^#[0-9a-f]{6}$/i.test(colors[role.key]||'')?colors[role.key]:role.original}:null);
  if(!roles.some(role=>role&&role.original.toUpperCase()!==role.value.toUpperCase()))return;
  const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src});
  async function recolor(art){
    const node=root.querySelector(art.selector);if(!node)throw Error('Missing material artwork');
    const original=art.background?getComputedStyle(node).backgroundImage.slice(4,-1).replace(/^"|"$/g,''):node.src;
    const [image,mask]=await Promise.all([load(original),load(art.mask)]);
    if(image.naturalWidth!==mask.naturalWidth||image.naturalHeight!==mask.naturalHeight)throw Error('Material mask dimensions');
    const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const context=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
    context.drawImage(image,0,0);const source=context.getImageData(0,0,w,h);
    context.clearRect(0,0,w,h);context.drawImage(mask,0,0);
    const pixels=context.getImageData(0,0,w,h);source.data.set(composite(source.data,pixels.data,roles));
    context.putImageData(source,0,0);const url=canvas.toDataURL('image/png');await load(url);return {art,url};
  }
  // Swap complete state sequences together, so a running animation never
  // transitions between a recolored frame and an original-color frame.
  Promise.all(artworks.map(recolor)).then(results=>{
    if(!root.isConnected)return;
    for(const {art,url} of results){const node=root.querySelector(art.selector);if(node){if(art.background)node.style.backgroundImage='url("'+url+'")';else node.src=url;}}
    root.dataset.materialState='ready';
  }).catch(()=>{
    root.dataset.materialState='unavailable';
    const notice=root.querySelector('[data-material-status]');if(notice){notice.hidden=false;notice.textContent='Material preview unavailable; original artwork retained.';}
  });
}
const materialRole = (key, original, label, initial = original) => ({key, original, label, initial});
const glassRoles = [materialRole('glass', '#23CB91', 'Crystal tint', 'accent'), materialRole('ceramic', '#17483E', 'Ceramic crown'), materialRole('trim', '#C0CDCF', 'Titanium trim')];
const orbitRoles = [materialRole('dialGlass', '#23CB91', 'Sea-glass tint', 'accent'), materialRole('dialBase', '#253C40', 'Graphite dial'), materialRole('trim', '#C0CDCF', 'Titanium rim')];
const gelRoles = [materialRole('gel', '#23CB91', 'Gel material', 'accent'), null, null];
const trackerRoles = [materialRole('core', '#23CB91', 'Core lights', 'accent'), materialRole('pedestal', '#203630', 'Graphite pedestal'), materialRole('trim', '#C0CDCF', 'Metal rail')];
const artwork = (name, selector, background = false) => ({mask: widgetMasks[name], selector, background});
const timerArtwork = kind => kind === 'hourglass'?[artwork('liquid-hourglass', '.hourglass-vessel', true)]: [artwork('orbital-timer', '.orbital-vessel', true)];
const breatheArtwork = ['rest', 'inhale', 'exhale', 'squeeze'].map((name, index) => artwork('breathe-'+name, '[data-breathe-form="'+index+'"]'));
const trackerArtwork = ['plan', 'design', 'build', 'verify', 'launch', 'complete'].map((name, index) => artwork('tracker-'+name, '[data-state-art="'+index+'"]'));
const materialsScript = (selector, artworks, roles) => ';('+widgetMaterials.toString()+')(document.querySelector('+JSON.stringify(selector)+'),'+JSON.stringify(artworks)+','+JSON.stringify(roles)+','+recolorMaterialPixels.toString()+');';
const roleColors = roles => Object.fromEntries(roles.filter(Boolean).map(({key, label, initial}) => [key, {initial, label, token: '--widget-'+key}]));
const widgetColors = {
  base: {initial: 'surface', label: 'Canvas background', token: '--base'},
  surface: {initial: 'surface', label: 'Panel surface', token: '--surface'},
  ink: {initial: 'ink', label: 'Text color', token: '--ink'},
  muted: {initial: 'muted', label: 'Secondary text', token: '--muted'}
};
const word = (initial, label, limit = 72, group = 'Copy') => ({initial, label, limit, group});
const whole = (initial, min, max, label) => ({type: 'number', initial, min, max, step: 1, label});
const choice = (initial, options, label) => ({type: 'select', initial, options, label});
const materialNotice = '<p data-material-status role="status" hidden></p>';
const timerWords = kind => ({
  kicker: word(kind === 'hourglass'?'OBJECT / TIME': 'ORBIT / TIME', 'Section label', 32),
  heading: word(kind === 'hourglass'?'Time, made tangible.': 'Count every moment.', 'Heading', 42),
  ...(kind === 'hourglass'?{}: {remainingLabel: word('REMAINING', 'Dial label', 18)}),
  minutesLabel: word('Minutes', 'Minutes field', 18),
  secondsLabel: word('Seconds', 'Seconds field', 18),
  presetLabel: word('Preset', 'Preset field', 20),
  customPreset: word('Custom', 'Custom preset', 20),
  ready: word('Ready', 'Idle status', 30, 'States'),
  running: word('Running', 'Running status', 30, 'States'),
  paused: word('Paused', 'Paused status', 30, 'States'),
  complete: word('Complete', 'Complete status', 30, 'States'),
  invalid: word('Set a valid time', 'Invalid status', 34, 'States'),
  start: word('Start', 'Start button', 20, 'Controls'),
  pause: word('Pause', 'Pause button', 20, 'Controls'),
  resume: word('Resume', 'Resume button', 20, 'Controls'),
  restart: word('Restart', 'Restart button', 20, 'Controls'),
  reset: word('Reset', 'Reset button', 20, 'Controls'),
  readyHint: word('Set a duration from 1 second to 99:59.', 'Duration hint', 95, 'States'),
  completeHint: word('Time is up. Restart or set a new duration.', 'Completion hint', 95, 'States')
});
const timerDefaults = {minutes: {...whole(0, 0, 99, 'Default minutes'), persistFromPreview: true}, seconds: {...whole(15, 0, 59, 'Default seconds'), persistFromPreview: true}};

// Functional studies: the clock and workflow are deliberately independent of
// rendering and use the same state logic in the preview and exported source.
export function createHourglassClock(now, initial=15000){
  let duration=initial,elapsed=0,started=null,paused=false;
  const read=()=>Math.max(0,duration-Math.min(duration,elapsed+(started===null?0:Math.max(0,now()-started))));
  function snapshot(){const remaining=read();if(!remaining){elapsed=duration;started=null}
    return {duration,remaining,progress:1-remaining/duration,state:!remaining?'complete':started!==null?'running':paused?'paused':'ready'};}
  return {
    snapshot,
    start(){let s=snapshot();if(s.state==='complete'){elapsed=0;started=null}if(started===null){started=now();paused=false}return snapshot()},
    pause(){const s=snapshot();if(started!==null){elapsed=duration-s.remaining;started=null;paused=true}return snapshot()},
    reset(next=duration){if(!Number.isFinite(next)||next<=0)throw new RangeError('Duration must be positive');duration=next;elapsed=0;started=null;paused=false;return snapshot()}
  };
}
export function createStepFlow(total=5,initial=0){
  const start=Math.min(total-1,Math.max(0,Math.floor(initial)||0));let current=start;
  return {
    snapshot(){return {current,total,complete:current===total,progress:current/total}},
    next(){current=Math.min(total,current+1);return this.snapshot()},
    back(){current=Math.max(0,current-1);return this.snapshot()},
    reset(){current=start;return this.snapshot()}
  };
}
const widgetArt = {hourglass: '', track: widgetMedia["tracker-complete"]};
const trackerStateArt = [widgetMedia["tracker-plan"], widgetMedia["tracker-design"], widgetMedia["tracker-build"], widgetMedia["tracker-verify"], widgetMedia["tracker-launch"]];
const widgetStyle = (`
.stage:has(.functional-widget){background:var(--base,var(--surface))}
.functional-widget{width:min(100%,740px);padding:15px;display:grid;gap:12px;color:var(--readable-ink,var(--ink));` +
  `background:linear-gradient(135deg,var(--surface),color-mix(in srgb,var(--surface) 94%,var(--accent)));` +
  `box-shadow:0 18px 45px color-mix(in srgb,var(--ink) 15%,transparent);border-color:color-mix(in srgb,var(--ink) 18%,transparent)}
.functional-widget h2{margin:0;font:750 clamp(23px,5vw,36px)/1.08 system-ui;letter-spacing:-.045em}.widget-kicker{font:700 10px/1.5 system-ui;` +
  `letter-spacing:.17em;color:var(--readable-muted,var(--muted));text-transform:uppercase;margin:0 0 5px}
.functional-widget p{font:13px/1.5 system-ui;color:var(--readable-muted,var(--muted));margin:0}
.widget-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.widget-actions button,.widget-actions select{min-height:44px;` +
  `background:var(--surface);color:var(--readable-ink,var(--ink));border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);border-radius:8px;` +
  `padding:7px 13px;font:650 13px system-ui}.widget-actions button:hover:not(:disabled){border-color:var(--accent)}` +
  `.widget-actions button:disabled,.widget-actions select:disabled{opacity:.45;cursor:not-allowed}
.widget-actions .widget-primary{background:color-mix(in srgb,var(--accent) 16%,var(--surface));color:var(--readable-ink,var(--ink));` +
  `border-color:var(--accent);box-shadow:0 5px 12px color-mix(in srgb,var(--accent) 25%,transparent)}.widget-actions .widget-primary:focus-visible{` +
  `outline-offset:3px}.widget-actions label{font:650 12px system-ui;color:var(--readable-ink,var(--ink));display:grid;gap:3px;flex:1;min-width:108px}` +
  `.widget-status{display:flex;gap:7px;align-items:center;font-size:12px;font-weight:650}.widget-status::before{content:'';width:7px;height:7px;flex:none;` +
  `border-radius:50%;background:var(--accent);box-shadow:0 0 12px var(--accent)}
@media(max-width:470px){.functional-widget{padding:11px;gap:10px}.widget-actions button{flex:1}.widget-actions label{flex-basis:100%}}
`);
const focusArt = {
  hourglass: widgetMedia["liquid-hourglass"],
  orbit: widgetMedia["orbital-timer"],
  breathe: [widgetMedia["breathe-rest"], widgetMedia["breathe-inhale"], widgetMedia["breathe-exhale"], widgetMedia["breathe-squeeze"]]
};
export function parseTimerDuration(minutes,seconds){
  const minRaw=String(minutes).trim(),secRaw=String(seconds).trim(),m=Number(minRaw),s=Number(secRaw);
  if(!/^\d{1,2}$/.test(minRaw)||!/^\d{1,2}$/.test(secRaw)||!Number.isInteger(m)||!Number.isInteger(s)||m<0||m>99||s<0||s>59||m+s===0)return null;
  return (m*60+s)*1000;
}
function timerMarkup(kind){
  const hourglass = kind === 'hourglass';
  const art = hourglass?(`<svg class="sand-art" viewBox="0 0 560 560"><defs><linearGradient id="ml-sand-color" x1="0" y1="0" x2="1" y2="1">` +
    `<stop stop-color="var(--sand-light,#f7e6b1)"/><stop offset=".47" stop-color="var(--sand-mid,#c99a4d)"/>` +
    `<stop offset="1" stop-color="var(--sand-dark,#a57230)"/></linearGradient><clipPath id="ml-upper-chamber">` +
    `<path d="M195.33 95.15 C192.83 97.87 184.06 105.30 180.35 111.46 C176.64 117.62 173.25 124.33 173.08 132.12 C172.91 139.91 174.28 148.43 179.35 158.21 ` +
    `C184.42 168.00 194.62 181.04 203.49 190.83 C212.37 200.62 223.44 208.41 232.60 216.93 C241.76 225.45 251.82 233.97 258.45 241.94 C265.08 249.91 269.66 ` +
    `259.80 272.36 264.78 C275.06 269.76 274.16 269.30 274.68 271.84 C275.20 274.38 275.35 278.64 275.48 280.00 L284.52 280.00 C284.65 278.64 284.80 274.38 ` +
    `285.32 271.84 C285.84 269.30 284.94 269.76 287.64 264.78 C290.34 259.80 294.92 249.91 301.55 241.94 C308.18 233.97 318.24 225.45 327.40 216.93 C336.56 ` +
    `208.41 347.63 200.62 356.51 190.83 C365.38 181.04 375.58 168.00 380.65 158.21 C385.72 148.43 387.09 139.91 386.92 132.12 C386.75 124.33 383.36 117.62 ` +
    `379.65 111.46 C375.94 105.30 367.17 97.87 364.67 95.15 Z"/></clipPath><clipPath id="ml-lower-chamber">` +
    `<path d="M275.48 280.00 C275.35 281.36 275.20 285.62 274.68 288.16 C274.16 290.70 275.06 290.24 272.36 295.22 C269.66 300.20 265.08 310.09 258.45 318.06 ` +
    `C251.82 326.03 241.76 334.55 232.60 343.07 C223.44 351.59 212.37 359.38 203.49 369.17 C194.62 378.96 184.42 392.00 179.35 401.79 C174.28 411.57 172.91 ` +
    `420.09 173.08 427.88 C173.25 435.67 176.64 442.38 180.35 448.54 C184.06 454.70 192.83 462.13 195.33 464.85 L364.67 464.85 C367.17 462.13 375.94 454.70 ` +
    `379.65 448.54 C383.36 442.38 386.75 435.67 386.92 427.88 C387.09 420.09 385.72 411.57 380.65 401.79 C375.58 392.00 365.38 378.96 356.51 369.17 C347.63 ` +
    `359.38 336.56 351.59 327.40 343.07 C318.24 334.55 308.18 326.03 301.55 318.06 C294.92 310.09 290.34 300.20 287.64 295.22 C284.94 290.24 285.84 290.70 ` +
    `285.32 288.16 C284.80 285.62 284.65 281.36 284.52 280.00 Z"/></clipPath></defs><g clip-path="url(#ml-upper-chamber)">` +
    `<rect class="sand-upper" x="168" y="116" width="224" height="164" fill="url(#ml-sand-color)"/>` +
    `<path class="sand-upper-surface" fill="none" stroke="var(--sand-surface,#fff4c0)" stroke-width="2" opacity=".7"/></g><g clip-path="url(#ml-lower-chamber)">` +
    `<path class="sand-lower" fill="url(#ml-sand-color)"/>` +
    `<path class="sand-lower-surface" fill="none" stroke="var(--sand-surface,#fff4c0)" stroke-width="2" opacity=".65"/></g>` +
    `<path class="sand-stream" d="M280 280 L280 436" stroke="var(--sand-stream,#cfaa65)" stroke-width="3" stroke-linecap="round" opacity="0"/></svg>` +
    `<div class="hourglass-vessel"></div>`): (`<div class="orbital-vessel"></div><svg class="orbital-arc" viewBox="0 0 560 560" aria-hidden="true">` +
    `<circle class="orbital-progress" cx="280" cy="280" r="174.46" pathLength="1" fill="none" stroke="var(--widget-ring,var(--accent))" stroke-width="13.35" ` +
    `stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 280 280)"/></svg><div class="orbital-center">` +
    `<span data-ml-text="remainingLabel">REMAINING</span><strong data-orbit-digits>0:15</strong></div>`);
  return (`<section class="exp functional-widget focus-timer ${hourglass?'hourglass-widget':'orbital-widget'}" aria-label="${hourglass?'Working hourglass timer':'Working orbital timer'}"><header><div class="widget-kicker" data-ml-text="kicker">${hourglass?'OBJECT / TIME':'ORBIT / TIME'}</div><h2 data-ml-text="heading">${hourglass?'Time, made tangible.':'Count every moment.'}</h2></header><div class="timer-body"><div class="timer-art ${hourglass?'hourglass-art':'orbital-art'}" aria-hidden="true">${art}</div><div class="timer-readout"><div class="widget-status" data-timer-state role="status" data-ml-text="ready">Ready</div>` +
    `<div class="timer-digits" data-timer-remaining role="timer" aria-live="off" aria-label="15 seconds remaining">0:15</div>` +
    `<progress data-timer-progress max="1" value="0" aria-label="Elapsed time"></progress><div class="timer-fields"><label><span data-ml-text="minutesLabel">` +
    `Minutes</span><input type="number" inputmode="numeric" min="0" max="99" step="1" value="0" data-timer-minutes></label><label>` +
    `<span data-ml-text="secondsLabel">Seconds</span><input type="number" inputmode="numeric" min="0" max="59" step="1" value="15" data-timer-seconds></label>` +
    `<label class="timer-preset"><span data-ml-text="presetLabel">Preset</span><select data-timer-duration><option value="15000">15 sec</option>` +
    `<option value="60000">1 min</option><option value="180000">3 min</option><option value="300000">5 min</option><option value="600000">10 min</option>` +
    `<option value="custom" data-ml-text="customPreset">Custom</option></select></label></div><p data-timer-note aria-live="polite" data-ml-text="readyHint">` +
    `Set a duration from 1 second to 99:59.</p><div class="widget-actions"><button class="widget-primary" data-timer-start data-ml-text="start">Start</button>` +
    `<button data-timer-reset data-ml-text="reset">Reset</button></div></div></div>${materialNotice}</section>`);
}
const timerCSS = kind => widgetStyle+(`
.focus-timer{padding:12px 15px;gap:8px}.timer-body{display:grid;grid-template-columns:minmax(146px,1fr) minmax(205px,1.2fr);align-items:center;` +
  `gap:clamp(10px,3vw,25px)}.timer-art{width:min(100%,310px);aspect-ratio:1;position:relative;justify-self:center;` +
  `background:radial-gradient(ellipse at center,color-mix(in srgb,var(--accent) 8%,var(--surface)),transparent 68%);isolation:isolate}
.sand-art,.hourglass-vessel,.orbital-vessel,.orbital-arc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}` +
  `.hourglass-vessel,.orbital-vessel{background-size:contain;background-position:center;background-repeat:no-repeat;filter:drop-shadow(0 9px 10px #17251e22)}.${kind==='hourglass'?'hourglass-vessel':'orbital-vessel'}{background-image:url('${focusArt[kind]}')}
.orbital-center{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:4px;pointer-events:none;` +
  `color:var(--readable-ink,var(--ink))}.orbital-center span,.orbital-center strong{justify-self:center;background:var(--surface);border-radius:5px;` +
  `padding:2px 5px}.orbital-center span{font:650 clamp(7px,1.3vw,10px) system-ui;letter-spacing:.14em}.orbital-center strong{` +
  `font:800 clamp(21px,6vw,50px)/1 system-ui;letter-spacing:-.06em;font-variant-numeric:tabular-nums}.orbital-progress{` +
  `filter:drop-shadow(0 0 7px color-mix(in srgb,var(--widget-ring,var(--accent)) 60%,transparent))}
.timer-readout{min-width:0;display:grid;gap:8px}.timer-digits{font:800 clamp(38px,8vw,68px)/1 system-ui;letter-spacing:-.055em;white-space:nowrap;` +
  `font-variant-numeric:tabular-nums}.timer-readout progress{width:100%;height:7px;accent-color:var(--accent);border:0;border-radius:100px}` +
  `.timer-readout progress::-webkit-progress-bar{background:color-mix(in srgb,var(--ink) 14%,transparent);border-radius:100px}` +
  `.timer-readout progress::-webkit-progress-value{background:var(--accent);border-radius:100px}
.timer-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(74px,1.3fr);gap:5px}.timer-fields label{display:grid;min-width:0;gap:3px;` +
  `font:650 11px system-ui}.timer-fields input,.timer-fields select{width:100%;min-width:0;height:40px;` +
  `border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);border-radius:7px;padding:4px 5px;color:var(--readable-ink,var(--ink));` +
  `background:var(--surface);font:650 13px system-ui}.timer-fields [aria-invalid=true]{border:2px solid #d75c4f}.timer-readout p{font-size:11px;` +
  `min-height:32px;line-height:1.4}.timer-readout .widget-actions{display:grid;grid-template-columns:1fr 1fr}.timer-readout .widget-actions button{min-width:0}
@media(max-width:470px){.focus-timer{padding:10px;gap:6px}.timer-body{grid-template-columns:minmax(90px,1fr) minmax(166px,1.55fr);gap:5px}.timer-readout{` +
  `gap:6px}.timer-digits{font-size:clamp(32px,10vw,48px)}.timer-fields{grid-template-columns:1fr 1fr}.timer-preset{grid-column:1/-1}` +
  ` .timer-fields input,.timer-fields select{height:44px}.timer-readout .widget-actions{gap:5px}.timer-readout .widget-actions button{padding-inline:5px}}
`);
function countdownWidget(clockFactory,parseDuration,kind){
  const {text:copy={},settings:config={},colors={}}=globalThis.motionLabConfig||{};
  const root=document.querySelector(kind==='hourglass'?'.hourglass-widget':'.orbital-widget'),q=s=>root.querySelector(s),select=q('[data-timer-duration]'),minutes=q('[data-timer-minutes]'),seconds=q('[data-timer-seconds]'),toggle=q('[data-timer-start]'),reset=q('[data-timer-reset]'),remaining=q('[data-timer-remaining]'),status=q('[data-timer-state]'),progress=q('[data-timer-progress]'),note=q('[data-timer-note]'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),clock=clockFactory(()=>performance.now());
  const upper=q('.sand-upper'),upperSurface=q('.sand-upper-surface'),lower=q('.sand-lower'),lowerSurface=q('.sand-lower-surface'),stream=q('.sand-stream'),orbit=q('.orbital-progress'),orbitDigits=q('[data-orbit-digits]');
  let frame=0,timeout=0,lastState='',lastSecond=-1,valid=true,lastAccepted=15000,lastNote='';
  if(kind==='hourglass'&&/^#[0-9a-f]{6}$/i.test(colors.sand||'')&&colors.sand.toUpperCase()!=='#C99A4D'){
    root.style.setProperty('--sand-light','color-mix(in srgb,var(--widget-sand) 45%,white)');root.style.setProperty('--sand-mid','var(--widget-sand)');root.style.setProperty('--sand-dark','color-mix(in srgb,var(--widget-sand) 72%,black)');root.style.setProperty('--sand-surface','color-mix(in srgb,var(--widget-sand) 27%,white)');root.style.setProperty('--sand-stream','color-mix(in srgb,var(--widget-sand) 78%,white)');
  }
  // Camera-measured inner chamber width at sampled heights. Integrate the
  // screen-space area once, then use cumulative area to drive both fill levels.
  const contour=[[95.15,195.33],[111.46,180.35],[132.12,173.08],[158.21,179.35],[190.83,203.49],[216.93,232.6],[241.94,258.45],[264.78,272.36],[271.84,274.68],[280,275.48]];
  function widthAt(y){y=y>280?560-y:y;if(y<=contour[0][0])return 560-2*contour[0][1];for(let i=1;i<contour.length;i++){const a=contour[i-1],b=contour[i];if(y<=b[0])return 560-2*(a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]));}return 0}
  function cumulative(start,end,step){let table=[{y:start,area:0}],area=0;for(let y=start+step;step>0?y<=end:y>=end;y+=step){area+=(widthAt(y-step)+widthAt(y))*.5;table.push({y,area})}return table}
  const upperArea=cumulative(116,280,1),lowerArea=cumulative(464,280,-1),totalArea=upperArea.at(-1).area;
  function level(table,target){let i=table.findIndex(item=>item.area>=target);if(i<=0)return i===0?table[0].y:table.at(-1).y;let a=table[i-1],b=table[i],f=(target-a.area)/(b.area-a.area);return a.y+(b.y-a.y)*f}

  function stop(){cancelAnimationFrame(frame);clearTimeout(timeout);frame=timeout=0}
  function paintNote(text){if(text!==lastNote){note.textContent=text;lastNote=text}}
  function showDuration(ms){minutes.value=String(Math.floor(ms/60000));seconds.value=String(Math.floor(ms/1000)%60);select.value=[15000,60000,180000,300000,600000].includes(ms)?String(ms):'custom'}
  function validateInputs(persist=false){
    const value=parseDuration(minutes.value,seconds.value);
    valid=value!==null;minutes.setAttribute('aria-invalid',String(!valid));seconds.setAttribute('aria-invalid',String(!valid));toggle.disabled=!valid;
    if(valid){lastAccepted=value;clock.reset(value)}else{clock.reset(lastAccepted)}
    lastSecond=-1;lastState='';refresh();
    if(valid&&persist)globalThis.motionLabUpdateDefaults?.({settings:{minutes:Number(minutes.value),seconds:Number(seconds.value)}});
  }
  function paint(){
    const s=clock.snapshot(),p=s.progress,sec=Math.ceil(s.remaining/1000),formatted=valid?(Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')):'--:--';
    if(lastSecond!==sec||!valid){remaining.textContent=formatted;remaining.setAttribute('aria-label',valid?sec+' seconds remaining':'Invalid duration');if(orbitDigits)orbitDigits.textContent=formatted;lastSecond=sec}
    if(lastState!==s.state){const labels={ready:copy.ready??'Ready',running:copy.running??'Running',paused:copy.paused??'Paused',complete:copy.complete??'Complete'};status.textContent=valid?labels[s.state]:(copy.invalid??'Set a valid time');toggle.textContent={ready:copy.start??'Start',running:copy.pause??'Pause',paused:copy.resume??'Resume',complete:copy.restart??'Restart'}[s.state];select.disabled=minutes.disabled=seconds.disabled=s.state==='running';root.dataset.state=valid?s.state:'invalid';lastState=s.state}
    paintNote(!valid?'Enter 0–99 whole minutes and 0–59 whole seconds; total must be at least one second.':s.state==='complete'?(copy.completeHint??'Time is up. Restart or set a new duration.'):(copy.readyHint??'Set a duration from 1 second to 99:59.'));
    progress.value=valid?p:0;
    if(kind==='hourglass'){
      const topY=level(upperArea,totalArea*p),poolY=level(lowerArea,totalArea*p),heapHeight=16*Math.sin(Math.PI*p),bottomY=Math.max(280,poolY-heapHeight);
      upper.setAttribute('y',topY);upper.setAttribute('height',Math.max(0,280-topY));
      upperSurface.setAttribute('d','M168 '+topY+' Q280 '+(topY-2)+' 392 '+topY);upperSurface.style.opacity=p>=1?'0':'.7';
      lower.setAttribute('d',p===0?'M280 465':('M168 465 L168 '+(poolY+heapHeight*.55)+' Q235 '+(poolY+heapHeight*.12)+' 280 '+bottomY+' Q325 '+(poolY+heapHeight*.12)+' 392 '+(poolY+heapHeight*.55)+' L392 465 Z'));
      lowerSurface.setAttribute('d',p===0?'M280 465':('M168 '+(poolY+heapHeight*.55)+' Q235 '+(poolY+heapHeight*.12)+' 280 '+bottomY+' Q325 '+(poolY+heapHeight*.12)+' 392 '+(poolY+heapHeight*.55)));lowerSurface.style.opacity=p===0?'0':'.65';
      stream.setAttribute('d','M280 280 L280 '+Math.max(281,bottomY));stream.style.opacity=s.state==='running'&&!reduced.matches&&p<1?'.9':'0';
    }else{orbit.setAttribute('stroke-dashoffset',String(1-p));orbit.style.opacity=p===0?'0':'1'}
    if(s.state==='running'){if(reduced.matches)timeout=setTimeout(paint,Math.min(1000,s.remaining));else frame=requestAnimationFrame(paint)}
  }
  const refresh=()=>{stop();paint()};
  toggle.addEventListener('click',()=>{if(!valid)return;clock.snapshot().state==='running'?clock.pause():clock.start();refresh()});
  reset.addEventListener('click',()=>{showDuration(lastAccepted);valid=true;minutes.setAttribute('aria-invalid','false');seconds.setAttribute('aria-invalid','false');toggle.disabled=false;clock.reset(lastAccepted);lastSecond=-1;lastState='';refresh()});
  select.addEventListener('change',()=>{if(select.value!=='custom'){showDuration(Number(select.value));validateInputs(true)}else minutes.focus()});
  for(const input of [minutes,seconds])input.addEventListener('input',()=>{select.value='custom';validateInputs(true)});
  reduced.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('pagehide',event=>{stop();if(!event.persisted){reduced.removeEventListener?.('change',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)}});window.addEventListener('pageshow',refresh);
  minutes.value=String(config.minutes??0);seconds.value=String(config.seconds??15);const initial=parseDuration(minutes.value,seconds.value);if(initial!==null)showDuration(initial);else select.value='custom';validateInputs();
}
export function breathPhase(snapshot,inhaleMs=4000,exhaleMs=6000){
  const elapsed=Math.max(0,snapshot.duration-snapshot.remaining),complete=snapshot.state==='complete';
  const cycleMs=inhaleMs+exhaleMs;
  if(complete)return {name:'Complete',cycle:Math.ceil(snapshot.duration/cycleMs),phaseRemaining:0,amount:0};
  const cycle=Math.floor(elapsed/cycleMs)+1,within=elapsed%cycleMs,inhale=within<inhaleMs;
  const x=inhale?within/inhaleMs:1-(within-inhaleMs)/exhaleMs,amount=x*x*(3-2*x);
  return {name:inhale?'Breathe in':'Breathe out',cycle,phaseRemaining:inhale?inhaleMs-within:cycleMs-within,amount};
}
const breatheMarkup = () => (`<section class="exp functional-widget breathe-widget" aria-label="Gentle breathing and interactive stress ball"><header>` +
  `<div class="widget-kicker" data-ml-text="kicker">FOCUS / BREATHE</div><h2 data-ml-text="heading">A moment to reset.</h2></header><div class="breathe-body">` +
  `<button type="button" class="breathe-ball" data-breathe-ball aria-label="Press and hold the stress ball" aria-pressed="false">${focusArt.breathe.map((src,i)=>'<img class="breathe-form" data-breathe-form="'+i+'" src="'+src+'" alt="">').join('')}<span class="ball-instruction" data-ml-text="pressHint">Press &amp; hold</span></button><div class="breathe-readout">` +
  `<div class="widget-status" data-breathe-state role="status" data-ml-text="ready">Ready</div>` +
  `<strong data-breathe-phase role="status" data-ml-text="readyCue">Breathe at your pace.</strong>` +
  `<span class="breathe-seconds" data-breathe-remaining role="timer" aria-live="off">0:30</span>` +
  `<progress data-breathe-progress max="1" value="0" aria-label="Guide progress"></progress><p data-breathe-cycle>3 gentle cycles · 4 sec in, 6 sec out.</p>` +
  `<label><span data-ml-text="lengthLabel">Session length</span><select data-breathe-cycles><option value="3">3 cycles / 30 sec</option><option value="6">` +
  `6 cycles / 1 min</option><option value="12">12 cycles / 2 min</option><option value="18">18 cycles / 3 min</option></select></label>` +
  `<div class="widget-actions"><button class="widget-primary" data-breathe-start data-ml-text="start">Start guide</button>` +
  `<button data-breathe-reset data-ml-text="reset">Reset</button></div></div></div><p class="breathe-note">` +
  `An optional breathing cue. Keep it comfortable and stop whenever you like. The stress ball works independently.</p>${materialNotice}</section>`);
const breatheCSS = widgetStyle+(`
.breathe-widget{gap:8px;padding:12px 15px}.breathe-body{display:grid;grid-template-columns:minmax(135px,1fr) minmax(198px,1fr);align-items:center;gap:15px}` +
  `.breathe-ball{width:min(100%,310px);aspect-ratio:1;border:0;border-radius:50%;` +
  `background:radial-gradient(ellipse at center,color-mix(in srgb,var(--accent) 9%,var(--surface)),transparent 70%);position:relative;isolation:isolate;` +
  `justify-self:center;touch-action:none;cursor:grab;--breath:0;--squeeze:0}.breathe-ball:active{cursor:grabbing}.breathe-form{position:absolute;inset:0;` +
  `width:100%;height:100%;object-fit:contain;pointer-events:none;opacity:0;filter:drop-shadow(0 8px 10px #0002);` +
  `mask-image:linear-gradient(to right,transparent,#000 11%,#000 86%,transparent),linear-gradient(to bottom,transparent,#000 11%,#000 88%,transparent);` +
  `mask-composite:intersect;transform-origin:49.5% 49%;transition:opacity 130ms ease-out}.breathe-form[data-breathe-form="0"]{opacity:1;` +
  `transform:scale(calc(1.18 * var(--ball-size,1)))}.breathe-form[data-breathe-form="1"]{opacity:var(--inhale-opacity,0);` +
  `transform:scale(calc(1.073 * var(--ball-size,1)))}.breathe-form[data-breathe-form="2"]{opacity:var(--exhale-opacity,0);` +
  `transform:scale(calc(1.231 * var(--ball-size,1)))}.breathe-form[data-breathe-form="3"]{opacity:0;transform:scale(1.18)}` +
  `.breathe-ball[data-squeezed=true] .breathe-form[data-breathe-form="0"],.breathe-ball[data-squeezed=true] .breathe-form[data-breathe-form="1"],` +
  `.breathe-ball[data-squeezed=true] .breathe-form[data-breathe-form="2"]{opacity:0}.breathe-ball[data-squeezed=true] .breathe-form[data-breathe-form="3"]{` +
  `opacity:1}.ball-instruction{position:absolute;bottom:2%;left:0;right:0;color:var(--readable-ink,var(--ink));font:650 11px system-ui;pointer-events:none}
.breathe-readout{display:grid;gap:7px;min-width:0}.breathe-readout strong{font:750 clamp(20px,5vw,33px)/1.07 system-ui;letter-spacing:-.045em;` +
  `min-height:2.15em}.breathe-seconds{font:750 32px/1 system-ui;letter-spacing:-.035em;font-variant-numeric:tabular-nums}.breathe-readout progress{width:100%;` +
  `height:7px;accent-color:var(--accent)}.breathe-readout p{font-size:11px;min-height:30px}.breathe-readout label{display:grid;font:650 11px system-ui;gap:4px}` +
  `.breathe-readout select{min-height:40px;color:var(--readable-ink,var(--ink));background:var(--surface);` +
  `border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);border-radius:7px;padding:4px 8px;font:650 13px system-ui}.breathe-readout .widget-actions{` +
  `display:grid;grid-template-columns:1fr 1fr;gap:5px}.breathe-readout .widget-actions button{padding-inline:5px}.breathe-note{font-size:11px!important;` +
  `line-height:1.35!important}
@media(max-width:470px){.breathe-widget{padding:10px}.breathe-body{grid-template-columns:minmax(95px,1fr) minmax(155px,1.35fr);gap:5px}.breathe-readout{` +
  `gap:5px}.breathe-readout strong{font-size:20px}.breathe-seconds{font-size:25px}.breathe-readout .widget-actions button{font-size:12px}}
@media(prefers-reduced-motion:reduce){.breathe-form{transition:none!important}.breathe-form[data-breathe-form="0"]{transform:scale(1.18)!important}}
`);
function breatheWidget(clockFactory,phaseFactory){
  const {text:copy={},settings:config={}}=globalThis.motionLabConfig||{};
  const inhale=Math.min(8,Math.max(2,Math.round(Number(config.inhale)||4))),exhale=Math.min(10,Math.max(2,Math.round(Number(config.exhale)||6))),cycleMs=(inhale+exhale)*1000;
  const sessionChoices=[3,6,12,18],initialCycles=sessionChoices.includes(config.cycles)?config.cycles:3;
  const root=document.querySelector('.breathe-widget'),q=s=>root.querySelector(s),ball=q('[data-breathe-ball]'),select=q('[data-breathe-cycles]'),toggle=q('[data-breathe-start]'),reset=q('[data-breathe-reset]'),phase=q('[data-breathe-phase]'),remaining=q('[data-breathe-remaining]'),status=q('[data-breathe-state]'),progress=q('[data-breathe-progress]'),cycleLabel=q('[data-breathe-cycle]'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),clock=clockFactory(()=>performance.now(),initialCycles*cycleMs);
  select.value=String(initialCycles);ball.setAttribute('aria-label',copy.ballLabel||'Press and hold the stress ball');
  // Recalculate the option times when the pacing is explicitly configured.
  for(const option of select.options||[]){const n=Number(option.value),seconds=n*(inhale+exhale),minutes=Math.floor(seconds/60),remainder=seconds%60;option.textContent=n+' '+(copy.cyclesWord??'cycles')+' / '+(minutes?minutes+' min'+(remainder?' '+remainder+' sec':''):seconds+' sec');}
  let frame=0,timeout=0,releaseTimer=0,lastClick=-Infinity,lastSecond=-1,lastPhase='',lastState='';
  function stop(){cancelAnimationFrame(frame);clearTimeout(timeout);frame=timeout=0}
  function squeeze(pressed){ball.dataset.squeezed=String(pressed);ball.setAttribute('aria-pressed',String(pressed));ball.style.setProperty('--squeeze',pressed?'1':'0')}
  function release(){clearTimeout(releaseTimer);lastClick=performance.now();squeeze(false)}
  ball.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();ball.focus();ball.setPointerCapture?.(event.pointerId);squeeze(true)});
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])ball.addEventListener(type,release);
  ball.addEventListener('keydown',event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();if(!event.repeat)squeeze(true)}});
  ball.addEventListener('keyup',event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();release()}});
  ball.addEventListener('click',event=>{if(event.detail===0&&performance.now()-lastClick>180){squeeze(true);clearTimeout(releaseTimer);releaseTimer=setTimeout(release,300)}});
  function paint(){
    const s=clock.snapshot(),p=phaseFactory(s,inhale*1000,exhale*1000),sec=Math.ceil(s.remaining/1000),phaseText=s.state==='ready'?(copy.readyCue??'Breathe at your pace.'):s.state==='complete'?(copy.completeCue??'Well done.'):p.name==='Breathe in'?(copy.inhaleCue??'Breathe in'):(copy.exhaleCue??'Breathe out');
    if(lastSecond!==sec){remaining.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');remaining.setAttribute('aria-label',sec+' seconds remaining');lastSecond=sec}
    if(lastState!==s.state){status.textContent={ready:copy.ready??'Ready',running:copy.running??'Guided session',paused:copy.paused??'Paused',complete:copy.complete??'Complete'}[s.state];toggle.textContent={ready:copy.start??'Start guide',running:copy.pause??'Pause',paused:copy.resume??'Resume',complete:copy.restart??'Restart'}[s.state];select.disabled=s.state==='running';root.dataset.state=s.state;lastState=s.state}
    if(lastPhase!==phaseText){phase.textContent=phaseText;lastPhase=phaseText}
    const cycles=Math.round(s.duration/cycleMs),cycleText=s.state==='ready'?cycles+' '+(copy.gentleCycles??'gentle cycles')+' · '+inhale+' sec '+(copy.inWord??'in')+', '+exhale+' sec '+(copy.outWord??'out')+'.':s.state==='complete'?cycles+' '+(copy.cyclesComplete??'cycles complete.'):((copy.cyclePrefix??'Cycle')+' '+p.cycle+' / '+cycles+' · '+Math.ceil(p.phaseRemaining/1000)+'s '+(p.name==='Breathe in'?(copy.inWord??'in'):(copy.outWord??'out')));if(cycleLabel.textContent!==cycleText)cycleLabel.textContent=cycleText;
    progress.value=s.progress;
    const animated=!reduced.matches&&s.state!=='ready'&&s.state!=='complete';
    ball.style.setProperty('--breath',String(animated?p.amount:0));
    // Scale-compensate known Blender mesh sizes so the crossfaded outlines
    // coincide, while the actual lighting and shape states breathe.
    ball.style.setProperty('--ball-size',String(animated?.96+.14*p.amount:1));
    ball.style.setProperty('--inhale-opacity',String(animated?Math.max(0,2*p.amount-1):0));
    ball.style.setProperty('--exhale-opacity',String(animated?Math.max(0,1-2*p.amount):0));
    ball.dataset.phase=p.name;
    if(s.state==='running'){if(reduced.matches)timeout=setTimeout(paint,Math.min(250,s.remaining));else frame=requestAnimationFrame(paint)}
  }
  const refresh=()=>{stop();paint()};
  toggle.addEventListener('click',()=>{clock.snapshot().state==='running'?clock.pause():clock.start();refresh()});
  reset.addEventListener('click',()=>{clock.reset();release();refresh()});select.addEventListener('change',()=>{const chosen=Number(select.value);if(!sessionChoices.includes(chosen))return;clock.reset(chosen*cycleMs);refresh();globalThis.motionLabUpdateDefaults?.({settings:{cycles:chosen}})});
  reduced.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('pagehide',event=>{stop();release();if(!event.persisted){reduced.removeEventListener?.('change',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)}});window.addEventListener('pageshow',refresh);paint();
}
const stepNames = ['Plan', 'Design', 'Build', 'Verify', 'Launch'];
const stepDescriptions = [
  'Define the result and what success means.',
  'Shape the experience before implementation.',
  'Turn the design into a working system.',
  'Check the result against clear acceptance criteria.',
  'Deliver a reviewed, complete release.'
];
const stepMarkup = (`<section class="exp functional-widget step-widget" aria-label="Five-step progress tracker"><header><div class="widget-kicker" data-ml-text="kicker">` +
  `WORKFLOW / PROGRESS</div><h2 data-ml-text="heading">Every step matters.</h2></header><div class="step-plate" aria-hidden="true"><div class="step-rail">` +
  `</div>${trackerStateArt.map((src,i)=>'<img class="step-art" data-state-art="'+i+'" data-visible="'+(i===0)+'" src="'+src+'" alt="">').join('')}<img class="step-art" data-state-art="5" data-visible="false" src="${widgetArt.track}" alt=""><div class="step-lights">${stepNames.map(()=>'<i></i>').join('')}</div></div><ol class="step-labels">${stepNames.map((name,i)=>'<li data-step-index="'+i+'"><b>0'+(i+1)+'</b><span data-ml-text="stepName'+i+'">'+name+'</span></li>').join('')}</ol><div class="step-detail"><div class="widget-status" data-step-current role="status">Step 1 of 5: Plan</div><p data-step-description>${stepDescriptions[0]}</p><progress data-step-progress max="5" value="0" aria-label="Completed steps"></progress></div><div class="widget-actions">` +
  `<button data-step-back disabled data-ml-text="back">Back</button><button class="widget-primary" data-step-next>Next: Design</button>` +
  `<button data-step-reset data-ml-text="reset">Reset</button></div>${materialNotice}</section>`);
const stepCSS = widgetStyle+(`
.step-widget{gap:10px}.step-plate{width:100%;aspect-ratio:900/240;position:relative;isolation:isolate;--step-fill:0%;border-radius:9px;` +
  `background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--accent) 9%,var(--surface)),transparent 72%)}
.step-art{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity var(--duration) var(--ease);` +
  `pointer-events:none}.step-art[data-visible=true]{opacity:1}.step-rail{position:absolute;left:14.29%;right:14.29%;top:59%;height:1.6%;z-index:1;` +
  `background:color-mix(in srgb,var(--ink) 15%,transparent);border-radius:30px;overflow:hidden}.step-rail::before{content:'';display:block;` +
  `width:var(--step-fill);height:100%;background:var(--accent);box-shadow:0 0 15px var(--accent);transition:width var(--duration) var(--ease)}.step-lights{` +
  `position:absolute;inset:0 5.35%;display:grid;grid-template-columns:repeat(5,1fr);align-items:start;padding-top:9.3%;pointer-events:none;z-index:2}` +
  `.step-lights i{justify-self:center;position:relative;width:38%;aspect-ratio:1.52;border-radius:50%;background:transparent;box-shadow:0 0 0 0 transparent;` +
  `transition:background var(--duration),box-shadow var(--duration),transform var(--duration);transform:scale(.85)}` +
  `.step-lights i[data-light=complete],.step-lights i[data-light=active]{` +
  `background:radial-gradient(ellipse at 36% 24%,color-mix(in srgb,var(--accent) 43%,white),var(--accent) 52%,color-mix(in srgb,var(--accent) 54%,#17221f));` +
  `box-shadow:0 0 7px 3px color-mix(in srgb,var(--accent) 65%,transparent),0 0 20px 5px color-mix(in srgb,var(--accent) 35%,transparent);transform:scale(1)}` +
  `.step-lights i[data-light=active]{background:transparent;` +
  `box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 40%,transparent),0 0 22px 8px color-mix(in srgb,var(--accent) 45%,transparent)}
.step-labels{padding:0;margin:-7px 5.35% 0;list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));font:650 12px/1.2 system-ui;` +
  `text-align:center;gap:2px}.step-labels li{display:grid;gap:3px;color:var(--readable-muted,var(--muted));overflow-wrap:anywhere;padding:4px 1px;` +
  `border-bottom:2px solid transparent}.step-labels b{font:600 10px ui-monospace,monospace}.step-labels li[aria-current=step]{` +
  `color:var(--readable-ink,var(--ink));border-bottom-color:var(--accent)}.step-labels li[data-completed=true]{color:var(--readable-ink,var(--ink))}` +
  `.step-labels li[data-completed=true] b::after{content:' ✓';color:var(--readable-ink,var(--ink))}
.step-detail{border:1px solid color-mix(in srgb,var(--ink) 15%,transparent);border-radius:8px;background:var(--surface);padding:10px 12px;display:grid;` +
  `gap:6px}.step-detail progress{width:100%;height:7px;accent-color:var(--accent)}.step-widget .widget-actions button{flex:1}
@media(max-width:470px){.step-labels{font-size:10px}.step-labels b{font-size:9px}.step-detail{padding:8px}.step-widget .widget-actions button{` +
  `padding-inline:5px;font-size:12px}}
`);
function stepWidget(flowFactory,names,descriptions){
  const {text:copy={},settings:config={}}=globalThis.motionLabConfig||{};
  names=names.map((name,i)=>copy['stepName'+i]??name);descriptions=descriptions.map((description,i)=>copy['stepDescription'+i]??description);
  const root=document.querySelector('.step-widget'),flow=flowFactory(names.length,Number(config.initialStep)||0),items=[...root.querySelectorAll('[data-step-index]')],lights=[...root.querySelectorAll('.step-lights i')],plate=root.querySelector('.step-plate'),art=[...root.querySelectorAll('[data-state-art]')],back=root.querySelector('[data-step-back]'),next=root.querySelector('[data-step-next]'),reset=root.querySelector('[data-step-reset]'),status=root.querySelector('[data-step-current]'),description=root.querySelector('[data-step-description]'),progress=root.querySelector('[data-step-progress]');
  function paint(){const s=flow.snapshot();items.forEach((item,i)=>{if(i===s.current)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');item.dataset.completed=String(i<s.current);lights[i].dataset.light=i<s.current?'complete':i===s.current?'active':'pending'});art.forEach((image,i)=>image.dataset.visible=String(i===s.current));plate.style.setProperty('--step-fill',Math.min(100,s.current/(s.total-1)*100)+'%');progress.value=s.current;status.textContent=s.complete?(copy.completePrefix??'All')+' '+s.total+' '+(copy.completeSuffix??'steps complete'):(copy.stepPrefix??'Step')+' '+(s.current+1)+' '+(copy.ofWord??'of')+' '+s.total+': '+names[s.current];description.textContent=s.complete?(copy.completeDescription??'The workflow is complete. You can review any earlier step or reset.'):descriptions[s.current];back.disabled=s.current===0;next.disabled=s.complete;next.textContent=s.complete?(copy.completeButton??'Complete'):s.current===s.total-1?(copy.finish??'Finish'):(copy.next??'Next:')+' '+names[s.current+1];root.dataset.step=String(s.current)}
  const nextStep=()=>{flow.next();paint()},backStep=()=>{flow.back();paint()};next.addEventListener('click',nextStep);back.addEventListener('click',backStep);reset.addEventListener('click',()=>{flow.reset();paint()});root.addEventListener('keydown',event=>{if(event.target.matches('button')&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();if(event.key==='ArrowLeft'&&!back.disabled)backStep();if(event.key==='ArrowRight'&&!next.disabled)nextStep()}});paint();
}
const breatheWords = {
  kicker: word('FOCUS / BREATHE', 'Section label', 32),
  heading: word('A moment to reset.', 'Heading', 42),
  pressHint: word('Press & hold', 'Stress ball hint', 28),
  ballLabel: word('Press and hold the stress ball', 'Stress ball accessible name', 60),
  lengthLabel: word('Session length', 'Session field', 26),
  readyCue: word('Breathe at your pace.', 'Idle cue', 45, 'Cues'),
  inhaleCue: word('Breathe in', 'Inhale cue', 32, 'Cues'),
  exhaleCue: word('Breathe out', 'Exhale cue', 32, 'Cues'),
  completeCue: word('Well done.', 'Completion cue', 42, 'Cues'),
  ready: word('Ready', 'Idle status', 25, 'States'),
  running: word('Guided session', 'Running status', 30, 'States'),
  paused: word('Paused', 'Paused status', 25, 'States'),
  complete: word('Complete', 'Completed status', 25, 'States'),
  start: word('Start guide', 'Start button', 22, 'Controls'),
  pause: word('Pause', 'Pause button', 18, 'Controls'),
  resume: word('Resume', 'Resume button', 20, 'Controls'),
  restart: word('Restart', 'Restart button', 20, 'Controls'),
  reset: word('Reset', 'Reset button', 20, 'Controls'),
  cyclesWord: word('cycles', 'Cycle choice suffix', 18, 'Progress labels'),
  gentleCycles: word('gentle cycles', 'Session summary', 24, 'Progress labels'),
  inWord: word('in', 'Inhale suffix', 14, 'Progress labels'),
  outWord: word('out', 'Exhale suffix', 14, 'Progress labels'),
  cyclesComplete: word('cycles complete.', 'Completed cycles suffix', 26, 'Progress labels'),
  cyclePrefix: word('Cycle', 'Current cycle prefix', 20, 'Progress labels')
};
const breatheDefaults = {
  cycles: {...choice(3, [3, 6, 12, 18].map(value => ({value, label: String(value)+' cycles'})), 'Default session cycles'), persistFromPreview: true},
  inhale: whole(4, 2, 8, 'Inhale seconds'),
  exhale: whole(6, 2, 10, 'Exhale seconds')
};
const trackerWords = {
  kicker: word('WORKFLOW / PROGRESS', 'Section label', 32),
  heading: word('Every step matters.', 'Heading', 42),
  ...Object.fromEntries(stepNames.flatMap((name, i) => [['stepName'+i, word(name, 'Step '+(i+1)+' name', 19, 'Steps')], ['stepDescription'+i, word(stepDescriptions[i], 'Step '+(i+1)+' description', 100, 'Steps')]])),
  back: word('Back', 'Back button', 18, 'Controls'),
  next: word('Next:', 'Next button prefix', 18, 'Controls'),
  finish: word('Finish', 'Finish button', 20, 'Controls'),
  completeButton: word('Complete', 'Complete button', 20, 'Controls'),
  reset: word('Reset', 'Reset button', 20, 'Controls'),
  stepPrefix: word('Step', 'Step status prefix', 18, 'Progress labels'),
  ofWord: word('of', 'Step count separator', 12, 'Progress labels'),
  completePrefix: word('All', 'Completion prefix', 18, 'Progress labels'),
  completeSuffix: word('steps complete', 'Completion suffix', 30, 'Progress labels'),
  completeDescription: word('The workflow is complete. You can review any earlier step or reset.', 'Completion description', 120, 'Progress labels')
};
const trackerDefaults = {initialStep: choice(0, stepNames.map((_, value) => ({value, label: 'Step '+(value+1)})), 'Starting step')};
function timerEffect(kind){
  const hourglass = kind === 'hourglass', roles = hourglass?glassRoles: orbitRoles;
  const descriptor = effect(hourglass?'hourglass-timer': 'orbital-timer', hourglass?'Hourglass / Time': 'Orbital Timer', 'Timers & Focus', hourglass?'A true custom countdown with original Blender crystal artwork and live sand depletion. Enter any duration from one second to 99:59; start, pause, resume or reset. Independently tint crystal, ceramic, titanium and sand.': 'A true custom countdown framed by an original dimensional orbital sculpture. Tint the sea-glass, graphite, titanium and progress ring independently; enter any duration up to 99:59 and start, pause, resume or reset.', timerMarkup(kind), timerCSS(kind), '('+countdownWidget.toString()+')('+createHourglassClock.toString()+','+parseTimerDuration.toString()+','+JSON.stringify(kind)+');'+materialsScript(hourglass?'.hourglass-widget': '.orbital-widget', timerArtwork(kind), roles));
  return {
    ...descriptor,
    textSchema: timerWords(kind),
    settingsSchema: timerDefaults,
    colorSchema: {
      ...widgetColors,
      ...roleColors(roles),
      ...(hourglass?{sand: {initial: '#C99A4D', label: 'Sand color', token: '--widget-sand'}}: {ring: {initial: 'accent', label: 'Progress ring color', token: '--widget-ring'}})
    }
  };
}
effects.push(
  timerEffect('hourglass'), timerEffect('orbit'),
  {
    ...effect('breathe-stress-ball', 'Breathe / Stress Ball', 'Timers & Focus', 'An optional visual guide with configurable inhale and exhale cues and an interactive Gel stress ball. Tint the original Blender gel artwork, adjust comfortable session pacing, and squeeze with touch, pointer or keyboard independently of the guide. Reduced motion and pause are supported; stop whenever you like.', breatheMarkup(), breatheCSS, '('+breatheWidget.toString()+')('+createHourglassClock.toString()+','+breathPhase.toString()+');'+materialsScript('.breathe-widget', breatheArtwork, gelRoles)),
    textSchema: breatheWords,
    settingsSchema: breatheDefaults,
    colorSchema: {...widgetColors, ...roleColors(gelRoles)}
  },
  {
    ...effect('dimensional-step-tracker', 'Dimensional Step Tracker', 'Interface Systems', 'A five-step workflow with six original Blender-rendered image states, customizable step names, descriptions and starting step. Tint the core lights, graphite and metal independently; sequential controls, progress and keyboard navigation remain functional.', stepMarkup, stepCSS, '('+stepWidget.toString()+')('+createStepFlow.toString()+','+JSON.stringify(stepNames)+','+JSON.stringify(stepDescriptions)+');'+materialsScript('.step-widget', trackerArtwork, trackerRoles)),
    textSchema: trackerWords,
    settingsSchema: trackerDefaults,
    colorSchema: {...widgetColors, ...roleColors(trackerRoles)}
  }
);
