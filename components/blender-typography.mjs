// Original Blender geometry studies. Editable strings are assembled from
// licensed, baked bevel meshes and rendered by a small local WebGL pipeline.
// No external runtime, downloaded images, or remote font dependencies.
export async function blenderTypographyRuntime(mode){
  const root=document.querySelector('.blender-type'),canvas=root.querySelector('canvas'),fallback=root.querySelector('[data-ml-text="word"]'),button=root.querySelector('[data-3d-replay]'),status=root.querySelector('[data-3d-status]');let kit=window.__motionLabGlyphKit;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),copy=globalThis.motionLabConfig?.text||{};
  const label=(key,otherwise)=>typeof copy[key]==='string'?copy[key]:otherwise;
  const fail=message=>{root.dataset.render='fallback';status.textContent=message;button.disabled=true;canvas.hidden=true;};
  if(kit?.encoding==='gzip-base64'){
    if(typeof DecompressionStream!=='function'){fail(label('fallbackUnpack','This browser cannot unpack the Blender geometry offline. Your editable lettering remains visible.'));return}
    try{const compressed=Uint8Array.from(atob(kit.data),c=>c.charCodeAt(0));const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));kit=JSON.parse(await new Response(stream).text())}catch(error){fail(label('fallbackDecode','The Blender geometry could not be unpacked. Your editable lettering remains visible.'));return}
  }
  const word=fallback.textContent.normalize('NFC'),characters=Array.from(word);
  if(!kit?.glyphs||!characters.some(c=>c!==' ')||characters.some(c=>c!==' '&&!Object.hasOwn(kit.glyphs,c))){fail(label('fallbackUnsupported','This text is shown as accessible live lettering. The 3D kit does not contain every character in this phrase.'));return}
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl){fail(label('fallbackUnavailable','3D rendering is unavailable. Your editable text remains visible.'));return}
  const style=getComputedStyle(root),read=(key,alt)=>{const value=style.getPropertyValue(key).trim();return /^#[a-f0-9]{6}$/i.test(value)?[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255):alt};
  const surface=read('--ml-ground',read('--surface',[.95,.97,.96])),base=read('--base',surface),accent=read('--ml-material',read('--accent',[.23,.8,.56])),ink=read('--ink',[.09,.17,.15]),lightTint=read('--ml-light',[1,1,1]);
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},norm=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)},sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const identity=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
  const translate=(x,y,z)=>{const m=identity();m[12]=x;m[13]=y;m[14]=z;return m};
  const scale=(x,y,z)=>{const m=identity();m[0]=x;m[5]=y;m[10]=z;return m};
  const rx=t=>{const m=identity(),c=Math.cos(t),s=Math.sin(t);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m};
  const ry=t=>{const m=identity(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m};
  const rz=t=>{const m=identity(),c=Math.cos(t),s=Math.sin(t);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m};
  const look=(e,t)=>{const z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
  const ortho=(l,r,b,t,n,f)=>new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
  const perspective=(fov,aspect,n,f)=>{const q=1/Math.tan(fov/2);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
  const vsShadow=`attribute vec3 aPosition;uniform mat4 uModel,uLightVP;void main(){gl_Position=uLightVP*uModel*vec4(aPosition,1.0);}`;
  const fsShadow=`precision highp float;void main(){float d=min(gl_FragCoord.z,.999999);vec3 v=fract(d*vec3(1.0,255.0,65025.0));v-=v.yzz*vec3(1.0/255.0,1.0/255.0,0.0);gl_FragColor=vec4(v,1.0);}`;
  const vsMain=`attribute vec3 aPosition,aNormal;uniform mat4 uModel,uViewProjection,uLightVP;varying vec3 vWorld,vNormal;varying vec4 vShadow;void main(){vec4 w=uModel*vec4(aPosition,1.0);vWorld=w.xyz;vNormal=normalize(mat3(uModel)*aNormal);vShadow=uLightVP*w;gl_Position=uViewProjection*w;}`;
  const fsMain=`precision highp float;varying vec3 vWorld,vNormal;varying vec4 vShadow;uniform vec3 uEye,uLight,uAccent,uSurface,uBase,uInk,uLightTint;uniform sampler2D uShadow;uniform float uTexel,uMode,uPhase,uGround;
float unpackDepth(vec3 color){return dot(color,vec3(1.0,1.0/255.0,1.0/65025.0));}
float shadeShadow(vec3 n){vec3 p=vShadow.xyz/vShadow.w*.5+.5;if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0||p.z>1.0)return 1.0;float bias=max(.0013,.0035*(1.0-max(0.0,dot(n,uLight))));float visible=0.0;for(int y=-2;y<=2;y++){for(int x=-2;x<=2;x++){float s=unpackDepth(texture2D(uShadow,p.xy+vec2(float(x),float(y))*uTexel*1.55).rgb);visible+=p.z-bias<=s?1.0:0.0;}}return mix(.45,1.0,visible/25.0);}
float band(float x,float centre,float width){return exp(-pow((x-centre)/width,2.0));}
void main(){vec3 n=normalize(vNormal),v=normalize(uEye-vWorld),h=normalize(uLight+v),r=reflect(-v,n);float diffuse=max(0.0,dot(n,uLight));float rim=pow(1.0-max(0.0,dot(n,v)),3.0);float shadow=shadeShadow(n);float studio=band(r.x+.22*r.y,-.6+1.2*uPhase,.15)+.65*band(r.y,.72,.12)+.32*band(r.x,.75,.22);float spec=pow(max(dot(n,h),0.0),48.0);vec3 color;float alpha=1.0;
if(uGround>.5){float distanceToStudio=length(vWorld.xz*vec2(.095,.09));float vignette=clamp(distanceToStudio,0.0,1.0);vec3 ground=mix(uBase,uSurface,.35+vignette*.55);vec3 floor=ground*(.82+.18*shadow)+mix(uAccent,uSurface,.75)*.012;vec3 studioBackground=mix(uSurface,uBase,.45);color=mix(floor,studioBackground,smoothstep(.55,1.38,distanceToStudio));gl_FragColor=vec4(clamp(color,0.0,1.0),1.0);return;}
if(uMode<.5){vec3 ceramic=mix(uAccent,uInk,.28);color=ceramic*(.46+uLightTint*.56*diffuse*shadow)+vec3(.16,.18,.18)*rim+uLightTint*spec*.78*shadow;}
else if(uMode<1.5){vec3 alloy=mix(vec3(.68,.73,.78),uAccent,.43);float sweep=band(r.x+vWorld.x*.15,-.7+1.4*uPhase,.40);float broad=band(r.y,-.25,.42);float upper=band(vWorld.y*.55+r.y,.28,.22);vec3 reflected=alloy*(.34+.31*broad+.35*sweep+.36*studio);color=reflected+uLightTint*(.18*sweep+.10*upper+spec*.64+rim*.37);}
else if(uMode<2.5){vec3 glass=mix(uSurface,uAccent,.73);float refraction=band(r.x+.5*n.y,.18+.18*sin(uPhase*6.283),.21);float internalBand=band(vWorld.y*.75+r.y,.25,.18);vec3 transmitted=mix(glass,uBase,.16)*(.66+uLightTint*.32*diffuse*shadow)+uAccent*refraction*.20;vec3 polishedEdge=mix(uAccent,uInk,.43);color=mix(transmitted,polishedEdge,rim*.38)+uLightTint*(rim*.38+studio*.26+spec*.72+internalBand*.20);alpha=.76+rim*.20;}
else {vec3 lacquer=mix(uAccent,uInk,.18);color=lacquer*(.39+uLightTint*.65*diffuse*shadow)+uLightTint*(studio*.16+spec*.58+rim*.25);}
gl_FragColor=vec4(clamp(color,0.0,1.0),alpha);}`;
  const resources={programs:[],buffers:[],textures:[],framebuffers:[],renderbuffers:[]};
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){let log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(log||'Shader unavailable')}return s}
  function program(v,f){const p=gl.createProgram(),a=shader(gl.VERTEX_SHADER,v),b=shader(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const log=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw Error(log||'Program unavailable')}resources.programs.push(p);return p}
  function buffer(target,bytes){const b=gl.createBuffer();resources.buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,bytes,gl.STATIC_DRAW);return b}
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  function read16(s,signed){const raw=bytes(s),view=new DataView(raw.buffer),array=signed?new Int16Array(raw.length/2):new Uint16Array(raw.length/2);if(raw.length%2)throw Error('Mesh alignment');for(let i=0;i<array.length;i++)array[i]=signed?view.getInt16(i*2,true):view.getUint16(i*2,true);return array}
  function mesh(position,normal,index){if(position.length!==normal.length||position.length%3||index.length%3||!index.length||index.some(i=>i>=position.length/3))throw Error('Invalid mesh');return {p:buffer(gl.ARRAY_BUFFER,position),n:buffer(gl.ARRAY_BUFFER,normal),i:buffer(gl.ELEMENT_ARRAY_BUFFER,index),count:index.length}}
  const loaded=new Map;
  function glyph(c){if(loaded.has(c))return loaded.get(c);const item=kit.glyphs[c],p=Float32Array.from(read16(item.p,true),n=>n/(kit.units||4096)),raw=bytes(item.n),n=Float32Array.from(raw,v=>(v>127?v-256:v)/(kit.normalUnits||127)),i=read16(item.i,false);if(!Number.isFinite(item.advance)||item.advance<=0)throw Error('Invalid glyph metrics');const m={...mesh(p,n,i),advance:item.advance};loaded.set(c,m);return m}
  let shadowProgram,mainProgram,ground,texture,framebuffer,depth,shadowSize=512;
  try{
    shadowProgram=program(vsShadow,fsShadow);mainProgram=program(vsMain,fsMain);
    ground=mesh(new Float32Array([-20,-.13,-20,20,-.13,-20,20,-.13,20,-20,-.13,20]),new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),new Uint16Array([0,2,1,0,3,2]));
    for(const c of characters)if(c!==' ')glyph(c);
    shadowSize=Math.min(1024,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    texture=gl.createTexture();resources.textures.push(texture);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shadowSize,shadowSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    depth=gl.createRenderbuffer();resources.renderbuffers.push(depth);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,shadowSize,shadowSize);
    framebuffer=gl.createFramebuffer();resources.framebuffers.push(framebuffer);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }catch(error){fail(label('fallbackInit','The 3D scene could not initialize. Your editable text remains visible.'));return}
  const u=(p,n)=>gl.getUniformLocation(p,n),a=(p,n)=>gl.getAttribLocation(p,n);
  const shadowLoc={p:a(shadowProgram,'aPosition'),model:u(shadowProgram,'uModel'),light:u(shadowProgram,'uLightVP')};
  const mainLoc={p:a(mainProgram,'aPosition'),n:a(mainProgram,'aNormal'),model:u(mainProgram,'uModel'),view:u(mainProgram,'uViewProjection'),lightVP:u(mainProgram,'uLightVP'),eye:u(mainProgram,'uEye'),light:u(mainProgram,'uLight'),accent:u(mainProgram,'uAccent'),surface:u(mainProgram,'uSurface'),base:u(mainProgram,'uBase'),ink:u(mainProgram,'uInk'),lightTint:u(mainProgram,'uLightTint'),shadow:u(mainProgram,'uShadow'),texel:u(mainProgram,'uTexel'),mode:u(mainProgram,'uMode'),phase:u(mainProgram,'uPhase'),ground:u(mainProgram,'uGround')};
  function drawMesh(m,model,loc){gl.uniformMatrix4fv(loc.model,false,model);gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,0,0);if(loc.n!==undefined&&loc.n>=0){gl.bindBuffer(gl.ARRAY_BUFFER,m.n);gl.enableVertexAttribArray(loc.n);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,0,0)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}
  // Split long words only at a nearby existing word boundary or a display line.
  // The live, accessible string remains exactly what the user entered.
  let lines=[characters];if(characters.length>10){let mid=Math.ceil(characters.length/2),at=-1;for(let i=mid-3;i<=mid+3;i++)if(characters[i]===' '&&i>0&&i<characters.length-1&&(at<0||Math.abs(i-mid)<Math.abs(at-mid)))at=i;lines=at>=0?[characters.slice(0,at),characters.slice(at+1)]:[characters.slice(0,mid),characters.slice(mid)]}
  const advance=c=>c===' '?(kit.glyphs[' ']?.advance||.4):glyph(c).advance,tracking=.035;
  function layout(aspect){const viewHeight=lines.length>1?3.45:2.95,viewWidth=viewHeight*aspect,available=viewWidth*.83,totals=lines.map(line=>line.reduce((n,c)=>n+advance(c)+tracking,0)-tracking),s=Math.min(lines.length>1?.93:1.18,available/Math.max(...totals,1)),out=[];for(let r=0;r<lines.length;r++){let x=-totals[r]*s/2;for(const c of lines[r]){const w=advance(c);if(c!==' ')out.push({m:glyph(c),x:x+w*s/2,y:(lines.length-1-r)*1.23*s,s,w});x+=(w+tracking)*s}}return {out,height:viewHeight,width:viewWidth,targetY:(lines.length===1?.42:.75)*s}}
  function poses(out,p){const n=out.length;return out.map((g,i)=>{const delay=.20*(n<=1?0:i/(n-1)),q=smooth((p-delay)/(1-delay)),w=1-q,center=i-(n-1)/2;let x=g.x,y=g.y+.5*g.s,z=0,ax=0,ay=0,az=0;
    if(mode===0){x+=center*.06*w;y+=.40*w*Math.sin(i*1.5);z=-3.1*w;ay=w*(i%2===0?1.4:-1.4);az=w*.24*Math.sin(i*1.1)}
    if(mode===1){ay=.13*Math.sin(p*Math.PI)*Math.sin(i*.5);z=.10*Math.sin(p*Math.PI*2+i*.3)*Math.sin(p*Math.PI)}
    if(mode===2){ay=(-.63*w+.13*Math.sin(i*.55)*Math.sin(p*Math.PI));ax=.20*Math.sin(p*Math.PI);z=.15*Math.sin(p*Math.PI)}
    if(mode===3){ax=-Math.PI*2*w;ay=.30*Math.sin(q*Math.PI)*Math.sin(i*.65);y+=.3*Math.sin(q*Math.PI);z=.35*Math.sin(q*Math.PI)}
    return {m:g.m,model:mul(mul(mul(mul(mul(translate(x,y,z),rz(az)),ry(ay)),rx(ax)),scale(g.s,g.s,g.s)),translate(-g.w/2,-.5,0))}
  })}
  let frame=0,elapsed=0,last=0,playing=false,visible=true,disposed=false,suspended=false,cleaned=false,progress=reduced.matches?1:0;
  const total=clamp((parseFloat(style.getPropertyValue('--duration'))||700)*[3.4,3.0,3.5,3.2][mode],480,5600);
  function render(p){if(disposed||suspended||!visible||document.hidden)return;const rect=canvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return;const dpr=Math.min(devicePixelRatio||1,1.75),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const L=layout(w/h),posesNow=poses(L.out,p),cameraTarget=[0,L.targetY,0],cameraEye=[mode===2?2.2:mode===1?1.7:mode===3?-.85:1.05,L.targetY+3.0,10],distance=Math.hypot(...sub(cameraEye,cameraTarget)),vp=mul(perspective(2*Math.atan(L.height/(2*distance)),w/h,.1,35),look(cameraEye,cameraTarget));
    const lightPos=[mode===1?-5+10*p:-3.5,5.5,6.5],light=norm(lightPos),lightVP=mul(ortho(-7,7,-7,7,.1,24),look(lightPos,[0,.6,0]));
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.viewport(0,0,shadowSize,shadowSize);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(shadowProgram);if(mainLoc.n>=0&&mainLoc.n!==shadowLoc.p)gl.disableVertexAttribArray(mainLoc.n);gl.uniformMatrix4fv(shadowLoc.light,false,lightVP);for(const pose of posesNow)drawMesh(pose.m,pose.model,shadowLoc);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const background=mix(surface,base,.45);gl.clearColor(...background,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(mainProgram);gl.uniformMatrix4fv(mainLoc.view,false,vp);gl.uniformMatrix4fv(mainLoc.lightVP,false,lightVP);gl.uniform3fv(mainLoc.eye,cameraEye);gl.uniform3fv(mainLoc.light,light);gl.uniform3fv(mainLoc.accent,accent);gl.uniform3fv(mainLoc.surface,surface);gl.uniform3fv(mainLoc.base,base);gl.uniform3fv(mainLoc.ink,ink);gl.uniform3fv(mainLoc.lightTint,lightTint);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(mainLoc.shadow,0);gl.uniform1f(mainLoc.texel,1/shadowSize);gl.uniform1f(mainLoc.mode,mode);gl.uniform1f(mainLoc.phase,p);gl.uniform1f(mainLoc.ground,1);drawMesh(ground,identity(),mainLoc);gl.uniform1f(mainLoc.ground,0);
    if(mode===2){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
    for(const pose of posesNow)drawMesh(pose.m,pose.model,mainLoc);gl.disable(gl.BLEND);
    root.dataset.progress=String(p);if(root.dataset.render!=='webgl'){root.dataset.render='webgl';status.textContent=label('statusReady','Blender mesh geometry · live studio lighting & cast shadows')}
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=0}
  function tick(t){frame=0;if(disposed||suspended||!visible||document.hidden)return;if(playing){if(last)elapsed+=Math.max(0,t-last);last=t;progress=clamp(elapsed/total,0,1);if(progress>=1){playing=false;last=0}}render(progress);if(playing)frame=requestAnimationFrame(tick)}
  function schedule(){if(!frame&&visible&&!document.hidden&&!disposed&&!suspended)frame=requestAnimationFrame(tick)}
  function replay(){stop();elapsed=0;progress=reduced.matches?1:0;playing=!reduced.matches;schedule()}
  function resume(){stop();if(reduced.matches){playing=false;progress=1}schedule()}
  button.addEventListener('click',replay);document.addEventListener('visibilitychange',resume);reduced.addEventListener?.('change',resume);
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;resize?.observe(canvas);
  const visibility=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;if(!visible)stop();else schedule()},{threshold:0.01}):null;visibility?.observe(root);
  window.addEventListener('resize',schedule,{passive:true});canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();disposed=true;fail(label('fallbackContextLost','The 3D context was lost. Your editable text remains visible.'))});
  function cleanup(){if(cleaned)return;cleaned=true;disposed=true;stop();resize?.disconnect();visibility?.disconnect();document.removeEventListener('visibilitychange',resume);window.removeEventListener('resize',schedule);window.removeEventListener('pagehide',pageHide);window.removeEventListener('pageshow',pageShow);reduced.removeEventListener?.('change',resume);for(const p of resources.programs)gl.deleteProgram(p);for(const b of resources.buffers)gl.deleteBuffer(b);for(const t of resources.textures)gl.deleteTexture(t);for(const f of resources.framebuffers)gl.deleteFramebuffer(f);for(const r of resources.renderbuffers)gl.deleteRenderbuffer(r)}
  // A persisted page is frozen for browser history rather than destroyed.
  // Keep its GPU resources and elapsed active animation time, with no RAF.
  function pageHide(event){if(event?.persisted){suspended=true;stop()}else cleanup()}
  function pageShow(){if(!suspended||disposed)return;suspended=false;resume()}
  window.addEventListener('pagehide',pageHide);window.addEventListener('pageshow',pageShow);root.dataset.glyphs=String(characters.filter(x=>x!==' ').length);canvas.hidden=false;replay();
}
const css = (`
.blender-type{width:min(100%,760px);padding:12px;border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);background:var(--surface);` +
  `color:var(--readable-ink,var(--ink));border-radius:14px;overflow:hidden;box-shadow:0 16px 35px color-mix(in srgb,var(--ink) 15%,transparent);` +
  `font-family:system-ui;display:grid;gap:9px}
.blender-type-header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 3px}.blender-type-kicker{overflow-wrap:anywhere;` +
  `font:650 10px/1.4 system-ui;letter-spacing:.16em;color:var(--readable-muted,var(--muted))}.blender-type-title{overflow-wrap:anywhere;` +
  `font:750 clamp(18px,4vw,28px)/1.1 system-ui;letter-spacing:-.04em;margin:3px 0 0}.blender-type-stage{position:relative;width:100%;` +
  `height:clamp(210px,46vw,340px);background:radial-gradient(ellipse at 52% 35%,color-mix(in srgb,var(--surface) 86%,var(--accent)),var(--base));` +
  `border-radius:10px;overflow:hidden;display:grid;place-items:center;isolation:isolate}
.blender-type-stage canvas{display:block;width:100%;height:100%;position:absolute;inset:0}.blender-type-stage canvas[hidden]{display:none}` +
  `.blender-type:not([data-render=webgl]) .blender-type-stage{background:var(--surface);color:var(--readable-ink,var(--ink))}.blender-type-live{` +
  `font:850 clamp(27px,10vw,80px)/.98 system-ui;text-align:center;letter-spacing:-.055em;max-width:90%;padding:12px;overflow-wrap:anywhere}` +
  `.blender-type[data-render=webgl] .blender-type-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;` +
  `white-space:nowrap}
.blender-type-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 3px}.blender-type-tools span{font:11px/1.35 system-ui;` +
  `color:var(--readable-muted,var(--muted));max-width:70%}.blender-type-tools button{min-height:44px;padding:8px 13px;border-radius:8px;` +
  `border:1px solid var(--focus-ring,var(--accent));background:var(--surface);color:var(--readable-ink,var(--ink));font:650 13px system-ui;max-width:42%;` +
  `overflow-wrap:anywhere}.blender-type-tools button:focus-visible{outline:2px solid var(--focus-ring,var(--accent));outline-offset:2px}` +
  `.blender-type-tools button:disabled{opacity:.5;cursor:not-allowed}
@media(max-width:470px){.blender-type{padding:8px;gap:6px}.blender-type-stage{height:clamp(205px,63vw,280px)}.blender-type-tools span{font-size:10px}` +
  `.blender-type-tools button{padding-inline:8px;font-size:12px}}
`);
function type(id, title, kicker, word, description, mode){
  return {
    id,
    title,
    category: 'Typography',
    description,
    asset: 'blender-glyphs-v1',
    textSchema: {
      word: {initial: word, limit: 18, label: 'Word or phrase'},
      title: {initial: title, limit: 48, label: 'Study title'},
      kicker: {initial: kicker, limit: 55, label: 'Eyebrow'},
      replay: {initial: 'Replay', limit: 24, label: 'Replay button'},
      statusLoading: {initial: 'Loading the Blender geometry…', limit: 100, label: 'Loading message'},
      statusReady: {initial: 'Blender mesh geometry · live studio lighting & cast shadows', limit: 130, label: 'Ready message'},
      fallbackUnsupported: {
        initial: 'This text is shown as accessible live lettering. The 3D kit does not contain every character in this phrase.',
        limit: 160,
        label: 'Unsupported glyph message'
      },
      fallbackUnavailable: {
        initial: '3D rendering is unavailable. Your editable text remains visible.',
        limit: 160,
        label: 'WebGL unavailable message'
      },
      fallbackUnpack: {
        initial: 'This browser cannot unpack the Blender geometry offline. Your editable lettering remains visible.',
        limit: 160,
        label: 'Unpack unavailable message'
      },
      fallbackDecode: {
        initial: 'The Blender geometry could not be unpacked. Your editable lettering remains visible.',
        limit: 160,
        label: 'Decode error message'
      },
      fallbackInit: {
        initial: 'The 3D scene could not initialize. Your editable text remains visible.',
        limit: 160,
        label: 'Initialization error message'
      },
      fallbackContextLost: {
        initial: 'The 3D context was lost. Your editable text remains visible.',
        limit: 160,
        label: 'Context lost message'
      }
    },
    colorSchema: {
      material: {initial: 'accent', token: '--ml-material', label: 'Letter material'},
      ground: {initial: 'surface', token: '--ml-ground', label: 'Studio surface'},
      light: {initial: '#FFFFFF', token: '--ml-light', label: 'Studio light'},
      base: {initial: 'base', token: '--base', label: 'Studio backdrop'},
      surface: {initial: 'surface', token: '--surface', label: 'Panel surface'},
      ink: {initial: 'ink', token: '--ink', label: 'Text and outline'},
      muted: {initial: 'muted', token: '--muted', label: 'Secondary label'}
    },
    html: (`<section class="blender-type" data-render="loading"><header class="blender-type-header"><div><div class="blender-type-kicker" data-ml-text="kicker">${kicker}</div><h2 class="blender-type-title" data-ml-text="title">${title}</h2></div></header><div class="blender-type-stage"><canvas aria-hidden="true" hidden></canvas><strong data-ml-text="word" class="blender-type-live">${word}</strong></div><div class="blender-type-tools"><span data-3d-status data-ml-text="statusLoading" role="status">Loading the Blender geometry…</span>` +
      `<button type="button" data-3d-replay data-ml-text="replay">Replay</button></div></section>`),
    css,
    js: '('+blenderTypographyRuntime.toString()+')('+mode+');'
  };
}
export const effects = [
  type('blender-cinematic-assembly', 'Cinematic Assembly', '3D TYPE / ASSEMBLY', 'ASSEMBLE.', 'Editable Blender-beveled letter meshes travel individually from depth and assemble with live lighting and geometry-based cast shadows.', 0),
  type('blender-chrome-sweep', 'Chrome Light Sweep', '3D TYPE / REFLECTION', 'CHROME.', 'Sculpted Blender lettering with a moving procedural studio reflection, metallic shading and real shadow mapping; edit the text, palette and timing.', 1),
  type('blender-glass-sculpture', 'Glass Sculpture', '3D TYPE / TRANSMISSION', 'GLASS.', 'Editable Blender mesh lettering with glass-like Fresnel and transmission-inspired shading, rendered in real time. The optical effect is an approximation, not ray-traced glass.', 2),
  type('blender-rolling-reveal', 'Rolling Dimensional Reveal', '3D TYPE / WAVE', 'MOTION.', 'Individual Blender-beveled letters roll around their horizontal axes in a staggered wave, settling into readable dimensional type with real cast shadows.', 3)
];
