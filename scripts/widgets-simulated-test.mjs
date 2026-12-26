import assert from 'node:assert/strict';
import vm from 'node:vm';
import {effects,createHourglassClock,createStepFlow} from '../components/experiences.mjs';
let checks=0; const check=(actual,expected)=>{assert.equal(actual,expected);checks++};
class Node{
 constructor(){this.listeners={};this.attrs={};this.style={setProperty:(k,v)=>this.style[k]=v};this.dataset={};this.value=0;this.disabled=false;this.textContent=''}
 addEventListener(k,f){this.listeners[k]=f}
 removeEventListener(k){delete this.listeners[k]}
 emit(k,data={}){this.listeners[k]?.(data)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 matches(s){return s==='button'}
}
function setup(id,selectors,arraySelectors={},reduced=false,config={}){
 let t=1000,counter=0,callbacks=new Map;const root=new Node,doc=new Node,win=new Node,motion=new Node;
 motion.matches=reduced;const all=Object.fromEntries(selectors.map(s=>[s,new Node]));
 const arrays=Object.fromEntries(Object.entries(arraySelectors).map(([s,n])=>[s,Array.from({length:n},()=>new Node)]));
 root.querySelector=s=>all[s];root.querySelectorAll=s=>arrays[s];doc.querySelector=()=>root;
 const add=(fn,type)=>{let n=++counter;callbacks.set(n,{fn,type});return n},cancel=n=>callbacks.delete(n);
 const ctx={motionLabConfig:config,document:doc,window:win,matchMedia:()=>motion,performance:{now:()=>t},requestAnimationFrame:f=>add(f,'raf'),cancelAnimationFrame:cancel,setTimeout:f=>add(f,'timeout'),clearTimeout:cancel};
 vm.runInNewContext(effects.find(e=>e.id===id).js,ctx);
 return {all,arrays,root,motion,win,doc,advance(delta){t+=delta;let next=[...callbacks.values()];callbacks.clear();next.forEach(({fn})=>fn(t))},pending:()=>[...callbacks.values()].map(x=>x.type)};
}
let u=setup('dimensional-step-tracker',['.step-plate','[data-step-back]','[data-step-next]','[data-step-reset]','[data-step-current]','[data-step-description]','[data-step-progress]'],{'[data-step-index]':5,'.step-lights i':5,'[data-state-art]':6}),g=s=>u.all[s],curr=()=>g('[data-step-current]').textContent,next=()=>g('[data-step-next]').emit('click'),back=()=>g('[data-step-back]').emit('click');
check(curr(),'Step 1 of 5: Plan');check(g('[data-step-back]').disabled,true);check(g('[data-step-progress]').value,0);
for(let i=1;i<5;i++){next();check(g('[data-step-progress]').value,i);check(u.arrays['[data-state-art]'].filter(n=>n.dataset.visible==='true').length,1);check(u.arrays['[data-state-art]'][i].dataset.visible,'true');check(u.arrays['[data-step-index]'][i].attrs['aria-current'],'step');check(u.arrays['.step-lights i'][i-1].dataset.light,'complete')}
next();check(curr(),'All 5 steps complete');check(g('[data-step-next]').disabled,true);check(g('[data-step-progress]').value,5);check(u.arrays['[data-state-art]'][5].dataset.visible,'true');check(u.arrays['[data-step-index]'].filter(n=>n.attrs['aria-current']).length,0);
back();check(curr(),'Step 5 of 5: Launch');let prevented=false;u.root.emit('keydown',{key:'ArrowLeft',target:g('[data-step-back]'),preventDefault(){prevented=true}});check(prevented,true);check(curr(),'Step 4 of 5: Verify');
g('[data-step-reset]').emit('click');check(curr(),'Step 1 of 5: Plan');check(g('[data-step-progress]').value,0);
const c=setup('dimensional-step-tracker',['.step-plate','[data-step-back]','[data-step-next]','[data-step-reset]','[data-step-current]','[data-step-description]','[data-step-progress]'],{'[data-step-index]':5,'.step-lights i':5,'[data-state-art]':6},false,{settings:{initialStep:2},text:{stepName2:'Custom build',stepDescription2:'Custom build notes',stepName3:'Custom verify',stepPrefix:'Stage',ofWord:'out of',next:'Proceed to',completePrefix:'All',completeSuffix:'stages finished',completeDescription:'Custom completion'}});
const by=s=>c.all[s];check(by('[data-step-current]').textContent,'Stage 3 out of 5: Custom build');check(by('[data-step-description]').textContent,'Custom build notes');check(by('[data-step-progress]').value,2);check(by('[data-step-next]').textContent,'Proceed to Custom verify');check(c.arrays['[data-state-art]'][2].dataset.visible,'true');by('[data-step-next]').emit('click');check(by('[data-step-current]').textContent,'Stage 4 out of 5: Custom verify');by('[data-step-next]').emit('click');by('[data-step-next]').emit('click');check(by('[data-step-current]').textContent,'All 5 stages finished');check(by('[data-step-description]').textContent,'Custom completion');by('[data-step-reset]').emit('click');check(by('[data-step-current]').textContent,'Stage 3 out of 5: Custom build');
console.log('Tracker runtime:',checks,'PASS (including persisted initial step and copy).');
