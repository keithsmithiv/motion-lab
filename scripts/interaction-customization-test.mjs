import assert from 'node:assert/strict';
import { Script,createContext } from 'node:vm';
import {effects as interactions} from '../components/interactions.mjs';
import {effects as navigation} from '../components/navigation.mjs';
const effects=[...interactions,...navigation];
const eMap=new Map(effects.map(e=>[e.id,e]));
let checked=0;const check=(condition,message)=>{assert.ok(condition,message);checked++};
const eq=(a,b,message)=>{assert.equal(a,b,message);checked++};
for(const effect of effects){
  new Script(effect.js);eq(typeof effect.textSchema,'object',effect.id);eq(typeof effect.colorSchema,'object',effect.id);eq(typeof effect.settingsSchema,'object',effect.id);
  for(const [key,rule] of Object.entries(effect.textSchema)){
    check(rule.initial.length<=rule.limit,effect.id+' text limit '+key);
    const dynamic=key.startsWith('note')&&/\d$/.test(key)&&effect.js.includes("copy['note'+i]");
    check(effect.html.includes('data-ml-text="'+key+'"')||effect.js.includes('copy.'+key)||dynamic,effect.id+' unreachable copy '+key);
  }
  for(const [key,rule] of Object.entries(effect.colorSchema))check(effect.css.includes('var('+rule.token),effect.id+' unused color '+key);
  for(const key of Object.keys(effect.settingsSchema))check(effect.js.includes('config.'+key),effect.id+' unused setting '+key);
  for(const [,hook] of effect.html.matchAll(/data-ml-text="([\w-]+)"/g))check(Object.hasOwn(effect.textSchema,hook),effect.id+' missing schema '+hook);
  check(!effect.js.includes('innerHTML'),effect.id+' safe dynamic copy');
}
class Node {
  constructor(text=''){
    this.textContent=text;this.attrs={};this.events={};this.elements={};this.lists={};this.hidden=false;this.dataset={};this.offsetLeft=10;this.offsetWidth=40;this.scrollTop=0;
    this.style={setProperty:(k,v)=>{this.style[k]=v}};
    this.classes=new Set();this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)};
  }
  querySelector(k){return this.elements[k]??(this.elements[k]=new Node())}
  querySelectorAll(k){return this.lists[k]??[]}
  getAttribute(k){return this.attrs[k]??null}
  setAttribute(k,v){this.attrs[k]=String(v)}
  removeAttribute(k){delete this.attrs[k]}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
  dispatch(k,e={}){for(const fn of this.events[k]||[])fn({preventDefault(){},...e});}
  focus(){this.focused=true}
  getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}
  setPointerCapture(){}
  cloneNode(){return new Node(this.textContent)}
  replaceChildren(...nodes){this.children=nodes}
  animate(_frames,opts){this.animation=opts}
}
function harness(id,text={},settings={},reduced=false){
  const document=new Node(),window=new Node(),motion=new Node();motion.matches=reduced;
  const byId={};document.getElementById=id=>byId[id]??(byId[id]=new Node());
  let now=0,seq=0,frames=new Map();
  const sandbox={document,window, globalThis:null,motionLabConfig:{text,settings},matchMedia:()=>motion,getComputedStyle:()=>({getPropertyValue:()=> '1000ms',transitionDuration:'0s'}),performance:{now:()=>now},requestAnimationFrame(fn){frames.set(++seq,fn);return seq},cancelAnimationFrame(id){frames.delete(id)},clearTimeout(){},setTimeout(fn){fn();return 1}};
  sandbox.globalThis=sandbox;
  return {document,window,motion,sandbox,byId,run(){new Script(eMap.get(id).js).runInContext(createContext(sandbox))},advance(ms){now+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(now));}};
}
{
 const h=harness('toggle-squash',{active:'custom ON',available:'custom OFF',feature:'Custom mode'},{initialOn:true});const t=h.document.querySelector('.ts-switch'),status=h.document.querySelector('.ts-status');h.run();eq(t.getAttribute('aria-checked'),'true');eq(t.getAttribute('aria-label'),'Custom mode');eq(status.textContent,'custom ON');t.dispatch('click');eq(status.textContent,'custom OFF');eq(t.getAttribute('aria-checked'),'false');
}
{
 const h=harness('hold-to-confirm',{holdLabel:'Hold custom',keepLabel:'Keep custom',confirmLabel:'Confirm custom',completeLabel:'Done custom',completeStatus:'Finished custom',cancelStatus:'Cancelled custom',alternativeLabel:'Alternative custom',readyStatus:'Idle custom',resetLabel:'Reset custom'},{holdMs:600});const d=h.document,t=d.querySelector('.hc-hold'),a=d.querySelector('.hc-alt'),status=d.querySelector('.hc-status'),label=t.querySelector('.hc-label');h.run();eq(t.querySelector('.hc-time').textContent,'0.6s');t.dispatch('keydown',{key:' '});eq(label.textContent,'Keep custom');h.advance(599);check(t.dataset.complete!=='true');h.advance(1);eq(t.dataset.complete,'true');eq(label.textContent,'Done custom');eq(status.textContent,'Finished custom Nothing was submitted.');a.dispatch('click');eq(status.textContent,'Idle custom');t.dispatch('keydown',{key:'Enter'});t.dispatch('keyup',{key:'Enter'});eq(status.textContent,'Cancelled custom');a.dispatch('click');eq(label.textContent,'Confirm custom');a.dispatch('click');eq(status.textContent,'Finished custom Nothing was submitted.');
}
{
 const h=harness('magnetic-button',{activationLabel:'Custom activations',singular:'tap',plural:'taps'},{sensitivity:150,reach:100});const wrap=h.document.querySelector('.mb-wrap'),hit=wrap.querySelector('.mb-hit'),button=hit.querySelector('.mb-button');h.run();eq(wrap.querySelector('.mb-limit').textContent,'± 26 PX');wrap.dispatch('pointermove',{pointerType:'mouse',clientX:70,clientY:50});check(Math.abs(parseFloat(button.style['--mx'])-6.6)<.01);wrap.dispatch('pointermove',{pointerType:'mouse',clientX:200,clientY:50});eq(button.style['--mx'],'0px');hit.dispatch('click');eq(wrap.querySelector('.mb-status').textContent,'Custom activations · 1 tap');eq(button.animation.duration,514);hit.dispatch('click');eq(wrap.querySelector('.mb-status').textContent,'Custom activations · 2 taps');
}
function tabSet(root,selector,d){let tabs=[new Node(),new Node(),new Node()];tabs.forEach((t,i)=>{t.attrs['aria-controls']='p'+i;t.offsetLeft=i*50});root.lists[selector]=tabs;return tabs;}
{
 const h=harness('sliding-tab',{}, {initialTab:2});const root=h.document.querySelector('.pt-panel'),list=root.querySelector('.pt-tabs'),tabs=tabSet(list,'[role="tab"]');h.run();eq(tabs[2].getAttribute('aria-selected'),'true');eq(h.document.getElementById('p2').hidden,false);eq(h.document.getElementById('p0').hidden,true);list.dispatch('keydown',{key:'ArrowRight'});eq(tabs[0].getAttribute('aria-selected'),'true');check(tabs[0].focused);eq(h.document.getElementById('p0').animation.duration,314);
}
{
 const h=harness('button-to-progress',{progressLabel:'Building custom',progressSuffix:'done custom',doneLabel:'Done custom',doneStatus:'Finished custom',startStatus:'Started custom',actionLabel:'Run custom',cancelStatus:'Cancelled custom'},{runMs:800});const d=h.document,t=d.querySelector('.bp-act'),label=t.querySelector('.bp-text'),status=d.querySelector('.bp-readout');h.run();t.dispatch('click');eq(label.textContent,'Building custom · 0%');eq(status.textContent,'Started custom');h.advance(400);eq(label.textContent,'Building custom · 50%');eq(status.textContent,'50% done custom');h.advance(400);eq(label.textContent,'Done custom');eq(status.textContent,'Finished custom No actual file created.');t.dispatch('click');d.dispatch('keydown',{key:'Escape'});eq(label.textContent,'Run custom');eq(status.textContent,'Cancelled custom');
}
{
 const h=harness('nav-floating-pill',{}, {initialTab:1});const root=h.document.querySelector('.mn-pill'),tabs=tabSet(root,'[role=tab]');h.run();eq(tabs[1].getAttribute('aria-selected'),'true');eq(root.style['--index'],1);tabs[1].dispatch('keydown',{key:'ArrowRight'});eq(tabs[2].getAttribute('aria-selected'),'true');check(tabs[2].focused);
}
{
 const h=harness('nav-animated-icons',{note0:'Custom first note',note1:'Custom second note',note2:'Custom third note'},{initialTab:2});const root=h.document.querySelector('.mn-icons'),buttons=[new Node(),new Node(),new Node()];buttons.forEach((b,i)=>b.querySelector('span').textContent='Custom '+i);root.lists['.mn-icon-nav button']=buttons;h.run();eq(root.querySelector('h3').textContent,'Custom 2');eq(root.querySelector('.mn-note').textContent,'Custom third note');buttons[0].dispatch('click');eq(root.querySelector('h3').textContent,'Custom 0');eq(root.querySelector('.mn-note').textContent,'Custom first note');check(buttons[0].classes.has('mn-bounce'));
}
{
 const h=harness('nav-collapsing-title',{collapseLabel:'Fold custom',expandLabel:'Open custom'},{collapseAt:110});const root=h.document.querySelector('.mn-collapse'),scroller=root.querySelector('.mn-collapse-scroll'),button=root.querySelector('[data-toggle]');h.run();scroller.scrollTop=100;scroller.dispatch('scroll');check(!root.classes.has('compact'));scroller.scrollTop=111;scroller.dispatch('scroll');check(root.classes.has('compact'));eq(button.querySelector('span').textContent,'Open custom');button.dispatch('click');eq(button.querySelector('span').textContent,'Fold custom');eq(scroller.scrollTop,0);button.dispatch('click');eq(scroller.scrollTop,127);
}
{
 const h=harness('nav-slide-over',{note0:'First custom',note1:'Second custom',note2:'Third custom'},{initialTab:1,drawerWidth:82});const root=h.document.querySelector('.mn-drawer'),main=root.querySelector('.mn-drawer-main'),panel=root.querySelector('.mn-drawer-panel'),sections=[new Node(),new Node(),new Node()];sections.forEach((s,i)=>s.querySelector('span').textContent='Custom '+i);panel.lists['[data-section]']=sections;h.run();eq(root.style['--drawer-width'],'82%');eq(main.querySelector('h3').textContent,'Custom 1');eq(main.querySelector('.mn-note').textContent,'Second custom');root.querySelector('[data-open]').dispatch('click');check(root.classes.has('is-open'));sections[2].dispatch('click');eq(main.querySelector('h3').textContent,'Custom 2');eq(main.querySelector('.mn-note').textContent,'Third custom');check(!root.classes.has('is-open'));check(root.querySelector('[data-open]').focused);
}
console.log('Interaction/navigation customization:',checked,'checks PASS (schema reachability, safe text assignment, runtime state and user-selected defaults; real browser rendering unverified).');
