import vm from 'node:vm';import assert from 'node:assert/strict';
import {effects} from '../components/blender-typography.mjs';
const encode=(arr,Type)=>Buffer.from(new Type(arr).buffer).toString('base64');
const sample={advance:.7,p:encode([0,0,0,4096,0,0,0,4096,0],Int16Array),n:encode([0,0,127,0,0,127,0,0,127],Int8Array),i:encode([0,1,2],Uint16Array)};
const kit={units:4096,normalUnits:127,glyphs:Object.fromEntries(Array.from('AaBb. ').map(c=>[c,sample]))};
let checks=0;const check=(v,e)=>{assert.equal(v,e);checks++};
function setup(effect,word,{reduced=false,webgl=true,meshKit=kit,text={}}={}){
 let t=1000,seq=0,frames=new Map,events=new Map,windowEvents=new Map,mediaEvents=new Map,renderCount=0,shadowCount=0,uniforms={},activeFb=null,deleted=0;
 const nodes={};const node=()=>({dataset:{},hidden:false,textContent:'',disabled:false,events:new Map,querySelector:s=>nodes[s],addEventListener(k,f){this.events.set(k,f)},getBoundingClientRect(){return this.hidden?{width:0,height:0}:{width:700,height:300}}});
 const root=node(),canvas=node(),fallback=node(),status=node(),button=node();root.dataset.render='loading';canvas.hidden=true;fallback.textContent=word;
 nodes.canvas=canvas;nodes['[data-ml-text="word"]']=fallback;nodes['[data-3d-status]']=status;nodes['[data-3d-replay]']=button;
 const constants={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,VERTEX_SHADER:3,FRAGMENT_SHADER:4,COMPILE_STATUS:5,LINK_STATUS:6,FRAMEBUFFER_COMPLETE:7,MAX_TEXTURE_SIZE:8,MAX_RENDERBUFFER_SIZE:9};
 let currentProgram=0;const gl=new Proxy(constants,{get(o,k){if(k in o)return o[k];if(k==='getShaderParameter'||k==='getProgramParameter')return()=>true;if(k==='getParameter')return()=>1024;if(k==='checkFramebufferStatus')return()=>7;if(k==='getUniformLocation')return(_,n)=>n;if(k==='getAttribLocation')return(_,n)=>n==='aNormal'?1:0;if(k==='bindFramebuffer')return(_,fb)=>activeFb=fb;if(k==='drawElements')return()=>{if(activeFb)shadowCount++;else renderCount++};if(k==='uniform3fv')return(n,v)=>uniforms[n]=Array.from(v);if(/^create[A-Z]/.test(k))return()=>({id:++seq});if(/^delete[A-Z]/.test(k))return()=>deleted++;return()=>{}}});
 canvas.getContext=()=>webgl?gl:null;
 let observer;class IO{constructor(cb){observer=cb}observe(){}disconnect(){}}class RO{constructor(cb){}observe(){}disconnect(){}}
 const media={matches:reduced,addEventListener(k,f){mediaEvents.set(k,f)},removeEventListener(k){mediaEvents.delete(k)}};
 const props={'--ml-material':'#CC4455','--ml-ground':'#E8DAC7','--ml-light':'#7A9BFF','--surface':'#FFFFFF','--base':'#F0F0F0','--ink':'#111111','--accent':'#00FF00','--duration':'700ms'};
 const ctx={motionLabConfig:{text},window:{__motionLabGlyphKit:meshKit,addEventListener(k,f){windowEvents.set(k,f)},removeEventListener(k){windowEvents.delete(k)}},document:{hidden:false,querySelector:()=>root,addEventListener(k,f){events.set(k,f)},removeEventListener(k){events.delete(k)}},matchMedia:()=>media,devicePixelRatio:1,getComputedStyle:()=>({getPropertyValue:k=>props[k]||''}),requestAnimationFrame(fn){const id=++seq;frames.set(id,fn);return id},cancelAnimationFrame(id){frames.delete(id)},IntersectionObserver:IO,ResizeObserver:RO,atob:s=>Buffer.from(s,'base64').toString('binary')};
 vm.runInNewContext(effect.js,ctx);
 return {root,canvas,fallback,status,button,uniforms,step(ms){t+=ms;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(t))},frameCount:()=>frames.size,drawCounts:()=>[renderCount,shadowCount],visibility(v){observer([{isIntersecting:v}])},pageHide(persisted=false){windowEvents.get('pagehide')?.({persisted})},pageShow(){windowEvents.get('pageshow')?.({persisted:true})},setReduced(v){media.matches=v;mediaEvents.get('change')?.()},deleted:()=>deleted};
}
for(const effect of effects){
 const h=setup(effect,'Aa B.');
 check(h.canvas.hidden,false);check(h.frameCount(),1);h.step(16);check(h.root.dataset.render,'webgl');check(h.root.dataset.glyphs,'4');check(h.drawCounts()[0],5);check(h.drawCounts()[1],4);
 check(h.uniforms.uAccent[0],.8);check(h.uniforms.uSurface[0],232/255);check(h.uniforms.uLightTint[2],1);
 h.step(900);assert(+h.root.dataset.progress>0&&+h.root.dataset.progress<1);checks++;
 h.visibility(false);check(h.frameCount(),0);const before=h.drawCounts()[0];h.step(2000);check(h.drawCounts()[0],before);
 h.visibility(true);h.step(16);h.step(6000);check(h.root.dataset.progress,'1');check(h.frameCount(),0);
 h.button.events.get('click')();check(h.frameCount(),1);h.step(16);check(h.root.dataset.progress,'0');
 h.step(250);const savedProgress=h.root.dataset.progress,drawBefore=h.drawCounts()[0],deletesBefore=h.deleted();
 h.pageHide(true);check(h.frameCount(),0);check(h.deleted(),deletesBefore);h.step(10000);check(h.drawCounts()[0],drawBefore);check(h.root.dataset.progress,savedProgress);
 h.pageHide(true);check(h.deleted(),deletesBefore);h.pageShow();check(h.frameCount(),1);h.step(16);check(h.root.dataset.progress,savedProgress);h.step(250);assert(+h.root.dataset.progress>+savedProgress);checks++;
 h.setReduced(true);h.step(16);check(h.root.dataset.progress,'1');check(h.frameCount(),0);h.pageHide(true);check(h.deleted(),deletesBefore);h.pageShow();h.step(16);check(h.root.dataset.progress,'1');check(h.frameCount(),0);
 h.pageHide();assert(h.deleted()>deletesBefore);checks++;const removed=h.deleted();h.pageHide();check(h.deleted(),removed);
 const nope=setup(effect,'A🎨',{text:{fallbackUnsupported:'Custom unsupported message'}});check(nope.status.textContent,'Custom unsupported message');check(nope.fallback.textContent,'A🎨');check(nope.root.dataset.render,'fallback');check(nope.canvas.hidden,true);check(nope.button.disabled,true);
 const noGL=setup(effect,'Aa',{webgl:false,text:{fallbackUnavailable:'My fallback'}});check(noGL.status.textContent,'My fallback');check(noGL.root.dataset.render,'fallback');check(noGL.fallback.textContent,'Aa');
 const staticScene=setup(effect,'Aa',{reduced:true,text:{statusReady:'Custom ready copy'}});staticScene.step(16);check(staticScene.status.textContent,'Custom ready copy');check(staticScene.root.dataset.progress,'1');check(staticScene.frameCount(),0);
}
for(const effect of effects){for(const key of ['title','kicker','replay','statusLoading','word']){assert(effect.textSchema[key]);assert(effect.html.includes('data-ml-text="'+key+'"'));checks++}for(const key of ['base','surface','ink','muted']){assert(effect.colorSchema[key]);assert(effect.css.includes('var(--'+key+')'));checks++}}
console.log('Simulated exported renderer checks',checks,'PASS; actual WebGL shader/pixel tests still required');
