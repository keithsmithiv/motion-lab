import assert from 'node:assert/strict';import vm from 'node:vm';
import {effects,parseTimerDuration,breathPhase,createHourglassClock} from '../components/experiences.mjs';
let checks=0;const check=(a,b)=>{assert.equal(a,b);checks++};
class Node{
 constructor(){this.listeners={};this.attrs={};this.style={setProperty:(k,v)=>this.style[k]=v};this.dataset={};this.value='0';this.disabled=false;this.textContent=''}
 addEventListener(k,f){this.listeners[k]=f} removeEventListener(k){delete this.listeners[k]}
 emit(k,data={}){this.listeners[k]?.({preventDefault(){},button:0,pointerId:1,detail:0,...data})}
 setAttribute(k,v){this.attrs[k]=String(v)} removeAttribute(k){delete this.attrs[k]}
 focus(){this.focused=true}setPointerCapture(id){this.capture=id}
}
function setup(id,selectors,initial={},reduced=false,config={}){
 let t=1000,counter=0,callbacks=new Map;const root=new Node,doc=new Node,win=new Node,motion=new Node;motion.matches=reduced;
 const all=Object.fromEntries(selectors.map(s=>[s,new Node]));for(const [k,v] of Object.entries(initial))all[k].value=String(v);
 root.querySelector=s=>all[s]||null;doc.querySelector=()=>root;
 const add=(fn,type)=>{let n=++counter;callbacks.set(n,{fn,type});return n},cancel=n=>callbacks.delete(n);
 const updates=[];const ctx={motionLabConfig:config,motionLabUpdateDefaults:patch=>updates.push(JSON.parse(JSON.stringify(patch))),document:doc,window:win,matchMedia:()=>motion,performance:{now:()=>t},requestAnimationFrame:f=>add(f,'raf'),cancelAnimationFrame:cancel,setTimeout:f=>add(f,'timeout'),clearTimeout:cancel};
 vm.runInNewContext(effects.find(e=>e.id===id).js,ctx);return {all,root,motion,win,doc,updates,advance(delta){t+=delta;let next=[...callbacks.values()];callbacks.clear();next.forEach(({fn})=>fn(t))},pending:()=>[...callbacks.values()].map(x=>x.type)};
}
const timerSelectors=['[data-timer-duration]','[data-timer-minutes]','[data-timer-seconds]','[data-timer-start]','[data-timer-reset]','[data-timer-remaining]','[data-timer-state]','[data-timer-progress]','[data-timer-note]'];
for(const id of ['hourglass-timer','orbital-timer'])for(const reduced of [false,true]){
 const extra=id==='hourglass-timer'?['.sand-upper','.sand-upper-surface','.sand-lower','.sand-lower-surface','.sand-stream']:['.orbital-progress','[data-orbit-digits]'];
 let h=setup(id,[...timerSelectors,...extra],{'[data-timer-duration]':15000,'[data-timer-minutes]':0,'[data-timer-seconds]':15},reduced),n=s=>h.all[s],state=()=>n('[data-timer-state]').textContent,toggle=()=>n('[data-timer-start]').emit('click'),reset=()=>n('[data-timer-reset]').emit('click'),remaining=()=>n('[data-timer-remaining]').textContent;
 check(state(),'Ready');check(remaining(),'0:15');check(h.pending().length,0);
 n('[data-timer-minutes]').value='2';n('[data-timer-minutes]').emit('input');n('[data-timer-seconds]').value='37';n('[data-timer-seconds]').emit('input');check(remaining(),'2:37');check(n('[data-timer-duration]').value,'custom');
 n('[data-timer-seconds]').value='60';n('[data-timer-seconds]').emit('input');check(remaining(),'--:--');check(state(),'Set a valid time');check(n('[data-timer-start]').disabled,true);toggle();check(h.pending().length,0);
 reset();check(remaining(),'2:37');check(state(),'Ready');check(n('[data-timer-start]').disabled,false);
 toggle();check(state(),'Running');check(n('[data-timer-minutes]').disabled,true);check(h.pending()[0],reduced?'timeout':'raf');
 h.advance(4321);check(remaining(),'2:33');
 if(id==='hourglass-timer')check(n('.sand-stream').style.opacity,reduced?'0':'.9');else{check(n('[data-orbit-digits]').textContent,'2:33');check(n('.orbital-progress').attrs['stroke-dashoffset'],String(1-(1-(157000-4321)/157000)))}
 toggle();check(state(),'Paused');check(h.pending().length,0);h.advance(600000);check(remaining(),'2:33');
 toggle();h.advance(160000);check(state(),'Complete');check(remaining(),'0:00');check(h.pending().length,0);check(n('[data-timer-progress]').value,1);
 toggle();check(state(),'Running');check(remaining(),'2:37');reset();check(state(),'Ready');check(remaining(),'2:37');
 n('[data-timer-duration]').value='600000';n('[data-timer-duration]').emit('change');check(remaining(),'10:00');check(n('[data-timer-minutes]').value,'10');check(n('[data-timer-seconds]').value,'0');
 toggle();h.doc.emit('visibilitychange');check(h.pending().length,1);h.win.emit('pagehide',{persisted:true});check(h.pending().length,0);h.advance(10000);h.win.emit('pageshow');check(remaining(),'9:50');check(h.pending().length,1);h.win.emit('pagehide');check(h.pending().length,0);
}
for(const [m,s,v] of [['0','1',1000],['2','37',157000],['99','59',5999000],['0','0',null],['','15',null],['1.5','0',null],['100','0',null],['0','60',null],['-1','1',null],['1','2e1',null],[' 2','05',125000]])check(parseTimerDuration(m,s),v);
const breatheSelectors=['[data-breathe-ball]','[data-breathe-cycles]','[data-breathe-start]','[data-breathe-reset]','[data-breathe-phase]','[data-breathe-remaining]','[data-breathe-state]','[data-breathe-progress]','[data-breathe-cycle]'];
for(const reduced of [false,true]){
 const h=setup('breathe-stress-ball',breatheSelectors,{'[data-breathe-cycles]':3},reduced),n=s=>h.all[s],ball=n('[data-breathe-ball]'),state=()=>n('[data-breathe-state]').textContent,toggle=()=>n('[data-breathe-start]').emit('click'),reset=()=>n('[data-breathe-reset]').emit('click'),phase=()=>n('[data-breathe-phase]').textContent,remaining=()=>n('[data-breathe-remaining]').textContent;
 check(state(),'Ready');check(phase(),'Breathe at your pace.');check(remaining(),'0:30');
 ball.emit('pointerdown');check(ball.attrs['aria-pressed'],'true');check(ball.dataset.squeezed,'true');ball.emit('pointercancel');check(ball.attrs['aria-pressed'],'false');
 ball.emit('keydown',{key:' '});check(ball.attrs['aria-pressed'],'true');ball.emit('keyup',{key:' '});check(ball.attrs['aria-pressed'],'false');
 ball.emit('pointerdown');ball.emit('blur');check(ball.attrs['aria-pressed'],'false');check(state(),'Ready');
 toggle();check(state(),'Guided session');check(phase(),'Breathe in');h.advance(2000);check(ball.style['--breath'],reduced?'0':'0.5');
 h.advance(2000);check(phase(),'Breathe out');h.advance(3000);check(ball.style['--breath'],reduced?'0':'0.5');
 toggle();check(state(),'Paused');let text=remaining();h.advance(100000);check(remaining(),text);
 toggle();h.advance(3000);check(phase(),'Breathe in');check(n('[data-breathe-cycle]').textContent,'Cycle 2 / 3 · 4s in');
 h.advance(20000);check(state(),'Complete');check(phase(),'Well done.');check(remaining(),'0:00');check(h.pending().length,0);
 n('[data-breathe-cycles]').value='6';n('[data-breathe-cycles]').emit('change');check(remaining(),'1:00');check(state(),'Ready');
 toggle();ball.emit('pointerdown');reset();check(ball.attrs['aria-pressed'],'false');check(remaining(),'1:00');check(state(),'Ready');check(h.pending().length,0);
}
// Persisted behavioral defaults and actual custom state labels, including zero validation.
for(const id of ['hourglass-timer','orbital-timer']){
 const extra=id==='hourglass-timer'?['.sand-upper','.sand-upper-surface','.sand-lower','.sand-lower-surface','.sand-stream']:['.orbital-progress','[data-orbit-digits]'];
 const config={settings:{minutes:2,seconds:37},text:{ready:'Idle text',running:'Active text',paused:'Pause text',complete:'Finished text',start:'Begin',pause:'Suspend',resume:'Continue',restart:'Again',completeHint:'Custom completion',readyHint:'Custom setup'}};
 const h=setup(id,[...timerSelectors,...extra],{},false,config),n=s=>h.all[s];
 check(n('[data-timer-remaining]').textContent,'2:37');check(n('[data-timer-minutes]').value,'2');check(n('[data-timer-seconds]').value,'37');check(n('[data-timer-duration]').value,'custom');check(n('[data-timer-state]').textContent,'Idle text');check(n('[data-timer-start]').textContent,'Begin');check(n('[data-timer-note]').textContent,'Custom setup');check(h.updates.length,0);
 n('[data-timer-start]').emit('click');check(n('[data-timer-state]').textContent,'Active text');check(n('[data-timer-start]').textContent,'Suspend');h.advance(1000);check(n('[data-timer-remaining]').textContent,'2:36');n('[data-timer-start]').emit('click');check(n('[data-timer-state]').textContent,'Pause text');check(n('[data-timer-start]').textContent,'Continue');n('[data-timer-start]').emit('click');h.advance(160000);check(n('[data-timer-state]').textContent,'Finished text');check(n('[data-timer-start]').textContent,'Again');check(n('[data-timer-note]').textContent,'Custom completion');check(h.updates.length,0);n('[data-timer-minutes]').value='3';n('[data-timer-minutes]').emit('input');check(JSON.stringify(h.updates[0]),JSON.stringify({settings:{minutes:3,seconds:37}}));n('[data-timer-seconds]').value='60';n('[data-timer-seconds]').emit('input');check(h.updates.length,1);n('[data-timer-duration]').value='60000';n('[data-timer-duration]').emit('change');check(JSON.stringify(h.updates[1]),JSON.stringify({settings:{minutes:1,seconds:0}}));
 const zero=setup(id,[...timerSelectors,...extra],{},false,{settings:{minutes:0,seconds:0},text:{invalid:'Choose a valid duration'}});check(zero.all['[data-timer-remaining]'].textContent,'--:--');check(zero.all['[data-timer-state]'].textContent,'Choose a valid duration');check(zero.all['[data-timer-start]'].disabled,true);zero.all['[data-timer-start]'].emit('click');check(zero.pending().length,0);check(zero.updates.length,0);zero.all['[data-timer-reset]'].emit('click');check(zero.all['[data-timer-remaining]'].textContent,'0:15');
}
{
 const config={settings:{cycles:6,inhale:5,exhale:7},text:{readyCue:'Take a pause',inhaleCue:'In gently',exhaleCue:'Out gently',completeCue:'Finished',running:'Guided custom',cyclePrefix:'Round',inWord:'inward',outWord:'outward',gentleCycles:'quiet rounds'}};
 const h=setup('breathe-stress-ball',breatheSelectors,{},false,config),n=s=>h.all[s],toggle=()=>n('[data-breathe-start]').emit('click');
 check(n('[data-breathe-cycles]').value,'6');check(n('[data-breathe-remaining]').textContent,'1:12');check(n('[data-breathe-phase]').textContent,'Take a pause');check(n('[data-breathe-cycle]').textContent,'6 quiet rounds · 5 sec inward, 7 sec outward.');check(h.updates.length,0);toggle();check(n('[data-breathe-state]').textContent,'Guided custom');check(n('[data-breathe-phase]').textContent,'In gently');h.advance(5000);check(n('[data-breathe-phase]').textContent,'Out gently');check(n('[data-breathe-cycle]').textContent,'Round 1 / 6 · 7s outward');h.advance(7000);check(n('[data-breathe-phase]').textContent,'In gently');check(n('[data-breathe-cycle]').textContent,'Round 2 / 6 · 5s inward');h.advance(60000);check(n('[data-breathe-phase]').textContent,'Finished');check(n('[data-breathe-remaining]').textContent,'0:00');
 n('[data-breathe-cycles]').value='3';n('[data-breathe-cycles]').emit('change');check(n('[data-breathe-remaining]').textContent,'0:36');check(JSON.stringify(h.updates[0]),JSON.stringify({settings:{cycles:3}}));n('[data-breathe-cycles]').value='999';n('[data-breathe-cycles]').emit('change');check(h.updates.length,1);
}
console.log('Countdown and Breathe runtime: '+checks+' assertions PASS (including persisted defaults, custom words, invalid zero and alternate pacing).');
