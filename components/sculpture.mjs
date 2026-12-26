// Original procedural meshes. Shared vertices and interpolated normals avoid face seams.
function sculptureRuntime() {
  const root = document.querySelector('[data-sculpture]');
  const canvas = root.querySelector('canvas');
  const slider = root.querySelector('input');
  const materialButton = root.querySelector('[data-material]');
  const play = root.querySelector('[data-play]');
  const status = root.querySelector('[data-status]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const config=globalThis.motionLabConfig||{};
  const copy=(key,fallback)=>typeof config.text?.[key]==='string'?config.text[key]:fallback;
  const setting=(key,fallback)=>config.settings?.[key]??fallback;
  const toRgb=hex=>typeof hex==='string'&&/^#[0-9a-f]{6}$/i.test(hex)
    ? [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    : null;
  const gl = canvas.getContext('webgl', { antialias:true, alpha:true, powerPreference:'low-power' });
  if (!gl) { status.textContent = copy('unavailable','3D unavailable · static illustration'); slider.disabled = materialButton.disabled = play.disabled = true; return; }
  const vertex = `
attribute vec3 p; attribute vec3 n;
uniform float angle, tilt, aspect, fit;
varying vec3 vN, vP;
vec3 rot(vec3 q) {
  float c=cos(angle),s=sin(angle),a=cos(tilt),b=sin(tilt);
  q=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);
  return vec3(q.x,a*q.y-b*q.z,b*q.y+a*q.z);
}
void main(){
  vec3 q=rot(p); vN=rot(n); vP=q;
  float d=5.6-q.z;
  gl_Position=vec4(q.x*fit/aspect,q.y*fit,d*1.01005-.201005,d);
}`;
  const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vN,vP;
uniform vec3 base, lightTint;
uniform float metal, roughness, studio, satin;
// A broad area-light approximation, with no hard reflection-strip boundary.
float area(vec3 r,vec3 axis,float softness){
  return pow(max(dot(r,axis),0.),softness);
}
void main(){
  vec3 N=normalize(vN), V=normalize(vec3(0.,0.,5.6)-vP), R=reflect(-V,N);
  vec3 key=normalize(vec3(-.65,.85,.72)), fill=normalize(vec3(.75,.22,.68));
  vec3 rim=normalize(vec3(.25,.84,-.68));
  float d=smoothstep(-.24,1.,dot(N,key)),e=smoothstep(-.24,1.,dot(N,fill)),k=smoothstep(-.25,1.,dot(N,rim));
  float nv=clamp(dot(N,V),0.,1.), fres=pow(1.-nv,4.);
  float broad=area(R,key,mix(12.,5.,roughness));
  float bounce=area(R,fill,mix(9.,4.,roughness));
  float top=area(R,rim,6.);
  float glaze=pow(max(dot(N,normalize(key+V)),0.),mix(25.,11.,roughness));
  vec3 sky=mix(vec3(.22,.25,.31),vec3(.74,.76,.79),studio);
  vec3 floorCol=mix(vec3(.12,.11,.12),vec3(.52,.48,.43),studio);
  vec3 env=mix(floorCol,sky,smoothstep(-.70,.80,R.y));
  vec3 diffuse=base*(.28+.64*d+.37*e+.19*k);
  vec3 f0=mix(vec3(.075),base,metal);
  vec3 studioKey=mix(vec3(1.,.97,.91),lightTint,.24);
  vec3 reflected=(env*.63+studioKey*broad*.78+
    vec3(.91,.96,1.)*bounce*.53+vec3(.95,.88,.81)*top*.36)*f0;
  reflected+=vec3(1.,.98,.93)*glaze*(.11+.16*(1.-metal));
  reflected+=mix(vec3(.12,.18,.24),vec3(.34,.38,.42),studio)*fres*.39;
  vec3 light=diffuse*(1.-metal*.68)+reflected;
  if(satin>.5){
    // Helix: deliberately diffuse satin, with a very broad continuous reflection.
    // No strip, horizon edge, specular cutoff or strong grazing-angle line.
    float a=.5+.5*dot(N,key), b=.5+.5*dot(N,fill);
    float broadGlaze=pow(clamp(.5+.5*dot(R,key),0.,1.),3.2);
    float softRim=pow(1.-nv,2.);
    vec3 satinBase=base*(.28+.59*a+.27*b);
    vec3 bounceLight=mix(vec3(.11,.13,.17),vec3(.37,.35,.32),studio);
    light=satinBase+bounceLight*(.14+.12*softRim)+
      mix(vec3(1.,.94,.85),lightTint,.24)*broadGlaze*(.12+.10*metal);
  }
  light=light/(vec3(.68)+light);
  gl_FragColor=vec4(pow(clamp(light,0.,1.),vec3(.72)),1.);
}`;
  function shader(type, source) {
    const s=gl.createShader(type); gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s;
  }
  let program;
  try {
    program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  } catch { status.textContent=copy('unavailable','3D unavailable · static illustration');slider.disabled=materialButton.disabled=play.disabled=true;return; }
  const tau=2*Math.PI, mode=root.dataset.sculpture, N=320, M=80;
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s);
  const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>mul(a,1/(Math.hypot(...a)||1));
  // Generous clearance at crossings and gentler lobe curvature. All paths are closed.
  function path(t) {
    if(mode==='ribbon') return [1.20*Math.cos(t),1.20*Math.sin(t),.22*Math.sin(2*t)];
    if(mode==='helix') {
      // A three-wave swept ring, not the earlier tight five-lobe profile.
      // Three sinusoidal waves have continuous derivatives at every revolution.
      const r=1.27+.075*Math.cos(3*t);
      return [r*Math.cos(t),r*Math.sin(t),.185*Math.sin(3*t)];
    }
    return [(1.09+.43*Math.cos(3*t))*Math.cos(2*t),(1.09+.43*Math.cos(3*t))*Math.sin(2*t),.43*Math.sin(3*t)];
  }
  const width=mode==='ribbon'?.34:mode==='helix'?.20:.205;
  const thick=mode==='ribbon'?.075:width;
  const crossSection=Array.from({length:N},(_,i)=>{
    const t=i/N*tau,c=path(t),tang=norm(sub(path(t+.0001),path(t-.0001)));
    const side=norm(cross(tang,[0,0,1])),up=norm(cross(side,tang));
    const spin=mode==='ribbon'?2*t:0;
    return {c,a:add(mul(side,Math.cos(spin)),mul(up,Math.sin(spin))),b:add(mul(side,-Math.sin(spin)),mul(up,Math.cos(spin)))};
  });
  const positions=crossSection.map(({c,a,b})=>Array.from({length:M},(_,j)=>{
    const u=j/M*tau;
    return add(c,add(mul(a,width*Math.cos(u)),mul(b,thick*Math.sin(u))));
  }));
  const vertices=[],indices=[];
  // Circular tube normals are analytic radial vectors, independent of derivative
  // precision or the changing tangent frame. Ribbon normals use shared neighbors.
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){
    const v=positions[i][j],radial=sub(v,crossSection[i].c);
    let normal=norm(radial);
    if(mode==='ribbon'){
      const dt=sub(positions[(i+1)%N][j],positions[(i+N-1)%N][j]);
      const du=sub(positions[i][(j+1)%M],positions[i][(j+M-1)%M]);
      normal=norm(cross(dt,du));
      if(dot(normal,radial)<0)normal=mul(normal,-1);
    }
    vertices.push(...v,...normal);
    const a=i*M+j,b=((i+1)%N)*M+j,c=((i+1)%N)*M+(j+1)%M,d=i*M+(j+1)%M;
    indices.push(a,b,c,a,c,d);
  }
  gl.useProgram(program);
  const vertexBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [name,offset] of [['p',0],['n',12]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);}
  const indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const uniforms=Object.fromEntries(['angle','tilt','aspect','fit','base','lightTint','metal','roughness','studio','satin'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.enable(gl.DEPTH_TEST);if(mode==='helix'){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);}gl.clearColor(0,0,0,0);
  const styles=[
    {name:copy('porcelain','Porcelain'),metal:.04,roughness:.54},
    {name:copy('titanium','Titanium'),metal:.94,roughness:.42},
    {name:copy('jade','Jade'),metal:.17,roughness:.52},
    {name:copy('copper','Copper'),metal:.90,roughness:.47}
  ];
  const materialColor=toRgb(config.colors?.material)|| (mode==='ribbon'?[.71,.77,.80]:mode==='helix'?[.83,.48,.29]:[.87,.76,.63]);
  const lightColor=toRgb(config.colors?.light)||toRgb(getComputedStyle(root).getPropertyValue('--accent').trim())||[1,.97,.91];
  const surfaceColor=config.colors?.stage||getComputedStyle(root).getPropertyValue('--surface').trim();
  const color=surfaceColor.match(/^#([0-9a-f]{6})$/i);
  const studio=color?(.2126*parseInt(color[1].slice(0,2),16)+.7152*parseInt(color[1].slice(2,4),16)+.0722*parseInt(color[1].slice(4,6),16)>140?1:0):1;
  root.classList.toggle('studio-dark',studio===0);
  // The gallery's 200–1400 ms motion setting drives an inverse-speed orbit:
  // one revolution in 4.2–20 seconds, 10.15 seconds at the 700 ms default.
  const rawDuration=getComputedStyle(root).getPropertyValue('--duration').trim();
  const parsed=parseFloat(rawDuration);
  const durationMs=Number.isFinite(parsed)?(rawDuration.endsWith('ms')?parsed:rawDuration.endsWith('s')?parsed*1000:parsed):700;
  const period=Math.max(4200,Math.min(20000,Math.max(200,Math.min(1400,durationMs))*14.5));
  const radiansPerMs=tau/period;
  const initialFinish=mode==='ribbon'?1:mode==='helix'?3:0;
  const requestedFinish=Number(setting('finish',initialFinish));
  let material=Number.isInteger(requestedFinish)&&requestedFinish>=0&&requestedFinish<styles.length?requestedFinish:initialFinish;
  slider.value=String(Math.max(0,Math.min(359,Number(setting('orbitAngle',22))||0)));
  let angle=+slider.value*Math.PI/180, tilt=Math.max(-1.2,Math.min(1.2,Number(setting('tilt',mode==='helix'?28:17))*Math.PI/180)),frame=0,last=null,playing=setting('autoRotate',true)&&!reduced.matches,inView=true,suspended=false,disposed=false;
  const visible=()=>!suspended&&!disposed&&inView&&!document.hidden;
  function draw(time) {
    frame=0;
    if(playing&&visible()){angle+=(last===null?0:Math.min(50,time-last))*radiansPerMs;angle=(angle+tau)%tau;slider.value=Math.round(angle*180/Math.PI)%360;}
    last=time;
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(1.8,devicePixelRatio||1);
    const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uniforms.angle,angle);gl.uniform1f(uniforms.tilt,tilt);gl.uniform1f(uniforms.aspect,w/h);gl.uniform1f(uniforms.fit,(mode==='knot'?3.10:3.34)*Math.min(1,w/h));gl.uniform1f(uniforms.studio,studio);gl.uniform1f(uniforms.satin,mode==='helix'?1:0);
    gl.uniform3fv(uniforms.base,materialColor);gl.uniform3fv(uniforms.lightTint,lightColor);gl.uniform1f(uniforms.metal,styles[material].metal);gl.uniform1f(uniforms.roughness,styles[material].roughness);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    root.classList.add('rendered');
    if(playing&&visible()) schedule();
  }
  function schedule(){if(!suspended&&!disposed&&!frame)frame=requestAnimationFrame(draw);}
  function setPlay(on){playing=on&&!reduced.matches;last=null;play.disabled=reduced.matches;play.textContent=reduced.matches?copy('manual','Manual orbit'):playing?copy('pause','Pause'):copy('rotate','Rotate');play.setAttribute('aria-pressed',String(playing));schedule();}
  materialButton.textContent=styles[material].name;
  materialButton.addEventListener('click',()=>{material=(material+1)%styles.length;materialButton.textContent=styles[material].name;globalThis.motionLabUpdateDefaults?.({settings:{finish:String(material)}});schedule();});
  slider.addEventListener('input',()=>{setPlay(false);angle=+slider.value*Math.PI/180;schedule();});
  play.addEventListener('click',()=>setPlay(!playing));
  let dragging=false,prevX=0,prevY=0;
  canvas.addEventListener('pointerdown',e=>{setPlay(false);dragging=true;prevX=e.clientX;prevY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;angle=(angle+(e.clientX-prevX)*.012+tau)%tau;tilt=Math.max(-1.2,Math.min(1.2,tilt+(e.clientY-prevY)*.009));prevX=e.clientX;prevY=e.clientY;slider.value=Math.round(angle*180/Math.PI)%360;schedule();});
  for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>dragging=false);
  const ro=new ResizeObserver(schedule);ro.observe(canvas);
  const io=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;last=null;if(visible())schedule();});io.observe(canvas);
  reduced.addEventListener('change',()=>setPlay(false));
  document.addEventListener('visibilitychange',()=>{last=null;if(visible())schedule();});
  window.addEventListener('pagehide',event=>{
    cancelAnimationFrame(frame);frame=0;last=null;suspended=true;
    if(!event.persisted){disposed=true;ro.disconnect();io.disconnect();gl.deleteBuffer(vertexBuffer);gl.deleteBuffer(indexBuffer);gl.deleteProgram(program);}
  });
  window.addEventListener('pageshow',event=>{if(event.persisted&&!disposed){suspended=false;last=null;schedule();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);playing=false;root.classList.remove('rendered');status.textContent=copy('contextLost','3D paused · replay to restore');});
  status.textContent=copy('live','LIVE GEOMETRY · STUDIO LIGHT');setPlay(playing);
}
const css = (`
.stage .sculpture{width:min(100%,760px);overflow:hidden;border-radius:15px;color:var(--readable-ink,var(--ink));background:var(--surface);` +
  `border:1px solid color-mix(in srgb,var(--ink) 20%,transparent);box-shadow:0 18px 46px #231b1320;font-family:system-ui}
.stage .sculpture-field{height:clamp(245px,53vw,365px);position:relative;isolation:isolate;` +
  `background:radial-gradient(ellipse at 35% 25%,color-mix(in srgb,var(--studio-surface,var(--surface)) 72%,white),var(--studio-surface,var(--surface)) 46%,` +
  `color-mix(in srgb,var(--studio-surface,var(--surface)) 64%,var(--ink)) 100%);overflow:hidden;color:var(--readable-ink,var(--ink))}
.stage .sculpture-field::before{content:'';position:absolute;inset:0;background:linear-gradient(116deg,transparent 45%,#fff9 46%,transparent 62%);` +
  `opacity:.35;pointer-events:none}
.stage .sculpture-field::after{content:'';position:absolute;left:24%;right:24%;bottom:9%;height:7%;background:#5c514b5c;filter:blur(15px);border-radius:50%;` +
  `z-index:-1}
.stage .studio-dark .sculpture-field{background:radial-gradient(ellipse at 36% 25%,color-mix(in srgb,var(--studio-surface,var(--surface)) 65%,var(--ink)),` +
  `var(--studio-surface,var(--surface)) 45%,color-mix(in srgb,var(--studio-surface,var(--surface)) 77%,black) 100%);color:var(--readable-ink,var(--ink))}
.stage .studio-dark .sculpture-field::after{background:#0009}
.stage .sculpture canvas{inset:0;position:absolute;width:100%;height:100%;touch-action:pan-y;cursor:grab;opacity:0}
.stage .sculpture.rendered canvas{opacity:1}
.stage .sculpture.rendered .sculpture-fallback{display:none}
.stage .sculpture-fallback{position:absolute;left:50%;top:50%;width:126px;height:126px;transform:translate(-50%,-50%) rotate(-24deg);` +
  `border:24px solid var(--material-color,var(--accent));border-radius:42%;box-shadow:inset 4px 4px 7px #38323b,0 10px 30px #39313a55}
.stage .sculpture-caption{position:absolute;left:18px;top:16px;padding:4px 6px;border-radius:5px;` +
  `color:var(--readable-on-studio-surface,var(--readable-ink));background:var(--studio-surface,var(--surface));font:700 10px/1.5 system-ui;` +
  `letter-spacing:.15em;pointer-events:none}
.stage .sculpture-caption small{display:block;font:11px system-ui;letter-spacing:.065em;color:inherit;opacity:1;margin-top:5px}
.stage .sculpture-instruction{position:absolute;bottom:15px;right:18px;padding:3px 5px;border-radius:5px;` +
  `color:var(--readable-on-studio-surface,var(--readable-ink));background:var(--studio-surface,var(--surface));font:10px system-ui;letter-spacing:.055em;` +
  `pointer-events:none}
.stage .sculpture-controls{padding:12px;display:flex;align-items:center;gap:9px;flex-wrap:wrap;font:12px system-ui}
.stage .sculpture-controls label{display:flex;align-items:center;gap:8px;min-width:100px;flex:1}
.stage .sculpture-controls input{width:100%;min-width:50px;accent-color:var(--accent)}
.stage .sculpture-controls button{background:color-mix(in srgb,var(--surface) 92%,var(--ink));color:var(--readable-ink,var(--ink));` +
  `border:1px solid color-mix(in srgb,var(--ink) 26%,transparent);padding:10px 12px;min-height:40px;border-radius:8px;cursor:pointer;font-weight:650}
.stage .sculpture-controls button:hover{border-color:var(--accent)}
.stage .sculpture-controls button:focus-visible{outline:2px solid var(--focus-ring,var(--ink));outline-offset:-3px}
.stage .sculpture-controls button:disabled{opacity:.55;cursor:not-allowed}
@media(max-width:420px){.stage .sculpture-controls label{flex-basis:100%}.stage .sculpture-controls button{flex:1}.stage .sculpture-field{` +
  `height:clamp(214px,66vw,280px)}.stage .sculpture-caption{left:10px;top:10px}.stage .sculpture-instruction{right:10px;bottom:8px}}
`);
function study(id, title, description, mode, subtitle){
  const field = (initial, label, limit = 64) => ({initial, label, limit});
  const initialColor = mode === 'ribbon'?'#B5C4CC': mode === 'helix'?'#D47A4A': '#DEC2A1';
  const defaultFinish = mode === 'ribbon'?'1': mode === 'helix'?'3': '0';
  const textSchema = {
    subtitle: field(subtitle, 'Study label'),
    instruction: field('DRAG TO INSPECT · 360°', 'Interaction hint'),
    orbit: field('Orbit', 'Orbit label'),
    rotate: field('Rotate', 'Rotate button', 24),
    pause: field('Pause', 'Pause button', 24),
    manual: field('Manual orbit', 'Reduced motion label'),
    porcelain: field('Porcelain', 'Porcelain finish label', 24),
    titanium: field('Titanium', 'Titanium finish label', 24),
    jade: field('Jade', 'Jade finish label', 24),
    copper: field('Copper', 'Copper finish label', 24),
    preparing: field('Preparing 3D…', 'Loading status'),
    live: field('LIVE GEOMETRY · STUDIO LIGHT', 'Ready status'),
    unavailable: field('3D unavailable · static illustration', 'Unavailable status'),
    contextLost: field('3D paused · replay to restore', 'Context lost status')
  };
  const colorSchema = {
    base: {initial: 'base', token: '--base', label: 'Canvas background'},
    surface: {initial: 'surface', token: '--surface', label: 'Control surface'},
    ink: {initial: 'ink', token: '--ink', label: 'Text'},
    muted: {initial: 'muted', token: '--muted', label: 'Secondary text'},
    stage: {initial: 'surface', token: '--studio-surface', label: 'Studio background'},
    material: {initial: initialColor, token: '--material-color', label: 'Sculpture color'},
    light: {initial: 'accent', token: '--studio-light', label: 'Studio light tint'}
  };
  const settingsSchema = {
    finish: {
      type: 'select',
      persistFromPreview: true,
      initial: defaultFinish,
      label: 'Material finish',
      options: ['Porcelain', 'Titanium', 'Jade', 'Copper'].map((label, index) => ({value: String(index), label}))
    },
    orbitAngle: {type: 'number', initial: 22, min: 0, max: 359, step: 1, label: 'Starting orbit angle (°)'},
    tilt: {type: 'number', initial: mode === 'helix'?28: 17, min: -65, max: 65, step: 1, label: 'Starting tilt (°)'},
    autoRotate: {type: 'toggle', initial: true, label: 'Rotate automatically'}
  };
  return {
    id,
    title,
    description,
    category: 'Cinematic 3D',
    textSchema,
    colorSchema,
    settingsSchema,
    html: (`<section class="sculpture" data-sculpture="${mode}"><div class="sculpture-field"><div class="sculpture-fallback" aria-hidden="true"></div><canvas role="img" aria-label="${title}, smooth sculptural form. Drag to rotate."></canvas><div class="sculpture-caption"><span data-ml-text="subtitle">${subtitle}</span><small data-status data-ml-text="preparing">Preparing 3D…</small></div><span class="sculpture-instruction" data-ml-text="instruction">` +
      `DRAG TO INSPECT · 360°</span></div><div class="sculpture-controls"><label><span data-ml-text="orbit">Orbit</span>` +
      ` <input type="range" min="0" max="359" value="22"></label><button data-material type="button">Material</button>` +
      `<button data-play type="button" aria-pressed="false">Rotate</button></div></section>`),
    css,
    js: '('+sculptureRuntime.toString()+')();'
  };
}
export const effects = [
  study('ceramic-knot', 'Porcelain Orbit', 'A continuous ceramic knot with smooth interpolated surface normals, studio highlights, full rotation and four material finishes. Drag to explore, or adjust the motion-speed setting to change orbit speed.', 'knot', 'FORM / 01'),
  study('silk-ribbon', 'Liquid Titanium', 'A continuous twisted metallic ribbon, rotating in three dimensions with broad, continuous studio light. Adjust motion speed to change the orbit.', 'ribbon', 'FORM / 02'),
  study('helix-loop', 'Helix of Light', 'A continuous satin-metal ring sweeping through three gentle helical waves; rotate the smooth sculptural profile and adjust motion speed to change its orbit.', 'helix', 'FORM / 03')
];
