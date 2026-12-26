import assert from 'node:assert/strict';
import { Script, runInNewContext } from 'node:vm';
import { effects } from '../components/cinematic.mjs';

let checks=0;
const eq=(actual,expected)=>{assert.deepEqual(actual,expected);checks++};
const ok=value=>{assert.ok(value);checks++};
class Element {
  constructor(){this.attrs={};this.handlers={};this.children=[];this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add(){},remove(){},toggle(){}};this.value='0';this.textContent='';this.scrollTop=0;this.scrollHeight=200;this.clientHeight=40}
  querySelector(key){return this.children[key]}
  querySelectorAll(key){return this.children[key]}
  addEventListener(name,fn){this.handlers[name]=fn}
  setAttribute(name,value){this.attrs[name]=String(value)}
  replaceChildren(...nodes){this.nodes=nodes}
  getBoundingClientRect(){return {width:400,height:240,left:0,top:0}}
}
function environment(effect,root,config,extras={}){
  const window=new Element(),document=new Element(),reduced=new Element(),frames=[];
  reduced.matches=false;document.querySelector=()=>root;document.createTextNode=text=>text;document.createElement=tag=>({tag});document.hidden=false;
  const context={document,window,motionLabConfig:config,matchMedia:()=>reduced,ResizeObserver:class{observe(){}disconnect(){}},IntersectionObserver:class{observe(){}disconnect(){}},requestAnimationFrame:fn=>{frames.push(fn);return frames.length},cancelAnimationFrame(){},getComputedStyle:()=>({getPropertyValue:name=>name==='--duration'?'700ms':'#F1F9F6'}),devicePixelRatio:1,...extras};
  runInNewContext(effect.js,context);
  return {window,document,frames,reduced};
}
const byId=id=>effects.find(effect=>effect.id===id);
for(const e of effects){
  ok(e.textSchema&&e.colorSchema&&e.settingsSchema);new Script(e.js);checks++;
  for(const role of Object.values(e.colorSchema))ok(/^--[a-z][a-z0-9-]*$/i.test(role.token));
  for(const key of Object.keys(e.settingsSchema))ok(e.js.includes(key));
}
// Eclipse: phase copy is read from safe configuration at every chapter.
{
  const root=new Element();for(const selector of ['input','.ec-scroll','.ec-film','.ec-disc','.ec-orbit','.ec-horizon','.ec-copy','.ec-meter i','.ec-tools span'])root.children[selector]=new Element();
  const copy=root.children['.ec-copy'];copy.children.strong=new Element();copy.children.span=new Element();
  environment(byId('eclipse-chapters'),root,{text:{act2Line1:'Custom <literal>',act2Line2:'Phase Two',act2Label:'SECOND'},settings:{initialProgress:45}});
  eq(copy.children.strong.nodes[0],'Custom <literal>');eq(copy.children.strong.nodes[2],'Phase Two');eq(root.children['.ec-tools span'].textContent,'SECOND');eq(root.children['input'].value,45);
  ok(root.children['.ec-film'].style.background.includes('--ec-light'));
  root.children.input.value=90;root.children.input.handlers.input();eq(root.children['.ec-tools span'].textContent,'03 / EMERGENCE');
}
// Optics: selecting a configured initial assembly/orbit never resets the named state.
{
  const root=new Element();for(const selector of ['button','input','.ap-body','.ap-note','.ap-dim'])root.children[selector]=new Element();
  const note=root.children['.ap-note'];note.children.b=new Element();note.children.small=new Element();
  environment(byId('kinetic-watch'),root,{text:{exploded:'Open',explodedNote:'Custom layers',assemble:'Join'},settings:{angle:42,expanded:true}});
  eq(root.children['button'].textContent,'Join');eq(note.children.b.textContent,'Open');eq(note.children.small.textContent,'Custom layers');eq(root.children['.ap-body'].style.transform,'rotateX(-14deg) rotateY(42deg)');
  root.children.button.handlers.click();eq(root.children.button.textContent,'Explode view');
}
// Lens: both static text layers are bound; position, radius and button copy are real.
{
  const root=new Element();const display=new Element(),x=new Element(),y=new Element(),button=new Element();
  root.children['.ir-display']=display;root.children.input=[x,y];root.children.button=button;
  environment(byId('liquid-grain'),root,{text:{contract:'Shrink',expand:'Grow',aria:'Custom lens'},settings:{x:12,y:76,radius:90,expanded:true}});
  eq(display.style['--x'],'12%');eq(display.style['--y'],'76%');eq(display.style['--radius'],'180px');eq(display.attrs['aria-label'],'Custom lens');eq(button.textContent,'Shrink');
  button.handlers.click();eq(display.style['--radius'],'90px');eq(button.textContent,'Grow');eq(button.attrs['aria-pressed'],'false');
  eq((byId('liquid-grain').html.match(/data-ml-text="word"/g)||[]).length,2);
}
// Particles: configured count and RGB values drive actual canvas fills.
{
  const root=new Element(),canvas=new Element(),range=new Element(),button=new Element(),colors=[],ctx={setTransform(){},beginPath(){},arc(){},fill(){colors.push(this.fillStyle)}};
  canvas.getContext=()=>ctx;root.children.canvas=canvas;root.children.input=range;root.children.button=button;
  const env=environment(byId('stardust-assembly'),root,{colors:{particle:'#010203',particleTwo:'#A0B0C0'},settings:{initialProgress:25,particleCount:200}},{});
  env.frames.shift()(1000);
  eq(range.value,25);eq(colors.length,200);ok(colors.some(c=>c.startsWith('rgba(1,2,3,')));ok(colors.some(c=>c.startsWith('rgba(160,176,192,')));
  env.window.handlers.pagehide({persisted:true});env.window.handlers.pageshow({persisted:true});ok(env.frames.length>0);
}
// Actual WebGL draw call and uniforms use user-controlled material and light. Shader compilation is real-browser QA, not simulated here.
for(const id of ['ceramic-knot','silk-ribbon','helix-loop']){
  const root=new Element(),canvas=new Element(),range=new Element(),material=new Element(),play=new Element(),status=new Element(),uniforms={},GL={};
  root.dataset={sculpture:id==='ceramic-knot'?'knot':id==='silk-ribbon'?'ribbon':'helix'};
  for(const [key,value] of [['canvas',canvas],['input',range],['[data-material]',material],['[data-play]',play],['[data-status]',status]])root.children[key]=value;
  for(const key of ['createShader','createProgram','createBuffer'])GL[key]=()=>({});
  GL.getShaderParameter=GL.getProgramParameter=()=>true;
  GL.getAttribLocation=()=>0;GL.getUniformLocation=(_,name)=>name;
  for(const key of ['shaderSource','compileShader','attachShader','linkProgram','useProgram','bindBuffer','bufferData','enableVertexAttribArray','vertexAttribPointer','enable','cullFace','clearColor','viewport','clear','drawElements','deleteBuffer','deleteProgram'])GL[key]=()=>{};
  GL.uniform1f=(name,value)=>{uniforms[name]=value};GL.uniform3fv=(name,value)=>{uniforms[name]=[...value]};
  canvas.getContext=()=>GL;
  const patches=[];const env=environment(byId(id),root,{colors:{material:'#123456',light:'#EDCBA9',stage:'#121212'},text:{live:'Ready custom',rotate:'Turn',jade:'Custom Jade'},settings:{finish:'2',orbitAngle:90,tilt:10,autoRotate:false}},{motionLabUpdateDefaults:patch=>patches.push(patch.settings?.finish)});
  env.frames.shift()(1000);
  eq(status.textContent,'Ready custom');eq(play.textContent,'Turn');eq(material.textContent,'Custom Jade');eq(uniforms.base,[18/255,52/255,86/255]);eq(uniforms.lightTint,[237/255,203/255,169/255]);eq(uniforms.angle,Math.PI/2);eq(uniforms.studio,0);material.handlers.click();eq(patches,['3']);
  env.window.handlers.pagehide({persisted:true});env.window.handlers.pageshow({persisted:true});ok(env.frames.length>0);
}
console.log(`Cinematic customization: ${checks} assertions passed; actual rendering pending.`);
