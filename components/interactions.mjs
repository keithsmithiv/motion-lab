
// Independent material primitives: native theme values drive contrast; accent is decorative,
// not the sole background for text. Controls retain their original semantics and local actions.
const material = (`
.stage:has(.ml-object){background:var(--base,var(--surface));padding:clamp(12px,3vw,24px)}
.ml-object{--ml-face:color-mix(in srgb,var(--surface,#eee6db) 92%,white);--ml-shadow:color-mix(in srgb,var(--ink,#262220) 19%,transparent);` +
  `--ml-border:color-mix(in srgb,var(--ink,#262220) 21%,transparent);--ml-light:color-mix(in srgb,var(--surface,#eee6db) 75%,white);` +
  `--ml-deep:color-mix(in srgb,var(--surface,#eee6db) 90%,var(--ink,#262220));--ml-steel:color-mix(in srgb,var(--surface,#eee6db) 76%,var(--ink,#262220));` +
  `width:min(100%,590px);box-sizing:border-box;position:relative;border:1px solid var(--ml-border);border-radius:24px;padding:24px;overflow:hidden;` +
  `isolation:isolate;color:var(--readable-ink,var(--ink,#262220));font:14px/1.4 system-ui,sans-serif;letter-spacing:-.02em;` +
  `background:radial-gradient(ellipse at 15% 0%,var(--ml-light),transparent 62%),linear-gradient(145deg,var(--ml-face),var(--ml-deep));` +
  `box-shadow:0 18px 50px #0003,0 3px 7px #0002,inset 0 1px #ffffff70}
.ml-object *{box-sizing:border-box}
.ml-object button{color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.ml-object button:focus-visible,.ml-object [tabindex]:focus-visible{outline:2px solid var(--focus-ring,var(--ink,#262220));outline-offset:4px}
.ml-object strong,.ml-object p{margin:0}
.ml-object .ml-kicker{font:650 10px/1.3 ui-monospace,monospace;letter-spacing:.17em;text-transform:uppercase;color:var(--readable-ink,var(--ink,#262220));` +
  `opacity:1}
.ml-object .ml-caption{font-size:12px;overflow-wrap:anywhere;color:var(--readable-muted,var(--muted,var(--ink)));opacity:1;line-height:1.42}
.ml-object .ml-header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:15px}
.ml-object .ml-index{font:10px ui-monospace,monospace;opacity:.8;overflow-wrap:anywhere;text-align:right}
.ml-object .ml-mark{display:inline-block;border-radius:50%;width:9px;height:9px;background:var(--accent,#be6b43);` +
  `box-shadow:0 0 12px color-mix(in srgb,var(--accent,#be6b43) 65%,transparent);margin-right:6px;vertical-align:0}
.ml-object .ml-footer{border-top:1px solid var(--ml-border);padding-top:13px;margin-top:18px;display:flex;justify-content:space-between;gap:8px;` +
  `align-items:center}
.ml-object .ml-title{font-size:clamp(26px,5vw,40px);font-weight:700;line-height:1.03;letter-spacing:-.075em;display:block;text-wrap:balance}
.ml-object .ml-rail{background:linear-gradient(180deg,var(--ml-deep),var(--ml-face));border:1px solid var(--ml-border);border-radius:16px;` +
  `box-shadow:inset 0 3px 8px #0002,inset 0 -1px #ffffff60}
.ml-object .ml-material{background:linear-gradient(155deg,var(--ml-light),var(--ml-face) 48%,var(--ml-steel));color:var(--readable-ink,var(--ink,#262220));` +
  `border:1px solid var(--ml-border);box-shadow:0 7px 0 -2px var(--ml-steel),0 10px 18px #0003,inset 0 1px 1px #ffffff80,inset 0 -3px 6px #0001}
.ml-object .ml-material:active{transform:translateY(3px);box-shadow:0 3px 0 -1px var(--ml-steel),0 4px 9px #0003,inset 0 2px 4px #0002}
@media(max-width:480px){.ml-object{padding:17px;border-radius:18px}.ml-object .ml-header{margin-bottom:11px}.ml-object .ml-kicker,.ml-object .ml-index{` +
  `font-size:9px}.ml-object .ml-title{font-size:clamp(24px,7vw,33px)}.ml-object .ml-caption{font-size:11px}.ml-object .ml-footer{margin-top:13px;` +
  `padding-top:10px}}
@media(prefers-reduced-motion:reduce){.ml-object *, .ml-object *::before,.ml-object *::after{animation:none!important;transition:none!important;` +
  `scroll-behavior:auto!important}}
`);

// Copy and behavior descriptors are consumed by the shared preview/export pipeline.
const field = (initial, label, limit = 80, group = 'Copy') => ({initial, label, limit, group});
const paletteColors = {
  base: {initial: 'surface', label: 'Canvas background', token: '--base'},
  surface: {initial: 'surface', label: 'Panel surface', token: '--surface'},
  ink: {initial: 'ink', label: 'Text and outlines', token: '--ink'},
  muted: {initial: 'muted', label: 'Secondary text', token: '--muted'}
};
const materialColor = (initial, label) => ({initial, label, token: '--object-metal'});
const numberSetting = (initial, min, max, step, label) => ({type: 'number', initial, min, max, step, label});
const tabOptions = labels => labels.map((label, value) => ({label, value}));

export const effects = [
  {
    id: 'toggle-squash',
    title: 'Tactile toggle',
    description: 'A soft, spring-loaded switch with a compressed thumb and a quietly glowing state.',
    category: 'Interaction',
    textSchema: {
      kicker: field("Studio / device controls", "Section label", 36),
      index: field("01 · tactile", "Reference label", 30),
      heading: field("Find your focus.", "Heading", 45),
      description: field("A quiet boundary between you and everything else.", "Description", 86),
      offLabel: field("OFF", "Off caption", 12),
      onLabel: field("ON", "On caption", 12),
      feature: field("Focus mode", "Feature name", 28),
      hint: field("Tap, click or press Space.", "Interaction hint", 65),
      footer: field("Spring-loaded mechanism", "Footer label", 36),
      available: field("Available", "Inactive status", 34),
      active: field("Distractions paused", "Active status", 34),
    },
    colorSchema: {...paletteColors, metal: materialColor("#b8b5ae", "Switch metal")},
    settingsSchema: {initialOn: {type: "toggle", initial: false, label: "Initially switched on"}},
    html: (`<section class="ml-object ts-panel"><header class="ml-header"><span class="ml-kicker"><i class="ml-mark"></i><span data-ml-text="kicker">` +
      `Studio / device controls</span></span><span class="ml-index" data-ml-text="index">01 · tactile</span></header><div class="ts-heading">` +
      `<strong class="ml-title" data-ml-text="heading">Find your focus.</strong><div class="ml-caption" data-ml-text="description">` +
      `A quiet boundary between you and everything else.</div></div><div class="ts-console"><div class="ts-switchrow">` +
      `<span class="ts-endpoint" data-ml-text="offLabel">OFF</span>` +
      `<button class="ts-switch" type="button" role="switch" aria-label="Focus mode" aria-checked="false"><span class="ts-channel" aria-hidden="true">` +
      `<span class="ts-trackline"></span><span class="ts-led"></span></span><span class="ts-thumb" aria-hidden="true"><span class="ts-ring"><span class="ts-glyph">` +
      `</span></span><span class="ts-grip"></span></span></button><span class="ts-endpoint ts-on" data-ml-text="onLabel">ON</span></div><div class="ts-confirm">` +
      `<div class="ts-icon" aria-hidden="true">◈</div><div><strong data-ml-text="feature">Focus mode</strong>` +
      `<small class="ts-status" aria-live="polite" data-ml-text="available">Available</small></div><span class="ts-state" aria-hidden="true"></span></div></div>` +
      `<footer class="ml-footer"><span class="ml-caption" data-ml-text="hint">Tap, click or press Space.</span><span class="ml-index" data-ml-text="footer">` +
      `Spring-loaded mechanism</span></footer></section>`),
    css: material + (`

.ts-panel{max-width:560px}.ts-heading{margin-bottom:19px}.ts-heading .ml-caption{margin-top:7px}
.ts-console{border-radius:19px;padding:17px 19px 15px;background:linear-gradient(180deg,var(--ml-deep),var(--ml-face));border:1px solid var(--ml-border);` +
      `box-shadow:inset 0 2px 9px #0002,inset 0 -1px #ffffff60}
.ts-switchrow{display:flex;align-items:center;justify-content:center;gap:16px;perspective:800px}
.ts-endpoint{font:650 10px ui-monospace,monospace;letter-spacing:.1em;color:var(--readable-ink,var(--ink));opacity:1}
.ts-switch{width:230px;max-width:100%;flex:0 1 230px;height:90px;position:relative;transform-style:preserve-3d;appearance:none;` +
      `border:1px solid var(--ml-border);border-radius:46px;padding:7px;background:linear-gradient(170deg,var(--ml-steel),var(--ml-face) 65%,var(--ml-light));` +
      `box-shadow:0 8px 1px -3px var(--ml-steel),0 14px 18px #0003,inset 0 2px 2px #ffffff80,inset 0 -1px 2px #0002;` +
      `transition:box-shadow calc(var(--duration,.7s)*.5),transform .2s;overflow:visible}
.ts-channel{position:absolute;inset:9px;border-radius:42px;` +
      `background:linear-gradient(165deg,var(--ml-deep),color-mix(in srgb,var(--surface) 84%,var(--ink)) 44%,var(--ml-face));` +
      `box-shadow:inset 0 4px 10px #0004,inset 0 -1px #ffffff50;overflow:hidden;transition:background .5s}
.ts-trackline{position:absolute;left:18%;right:18%;top:50%;height:3px;border-radius:4px;background:color-mix(in srgb,var(--ink) 30%,transparent)}
.ts-led{position:absolute;right:18%;top:calc(50% - 4px);width:8px;height:8px;border-radius:50%;background:var(--ml-steel);box-shadow:inset 0 1px 2px #0005;` +
      `transition:background .4s,box-shadow .4s}
.ts-thumb{position:absolute;left:9px;top:9px;width:70px;height:70px;border-radius:50%;display:grid;place-items:center;transform:translateX(0) rotate(-8deg);` +
      `background:conic-gradient(from 32deg,color-mix(in srgb,var(--object-metal,#b8b5ae) 30%,white),var(--object-metal,#b8b5ae),color-mix(in srgb,` +
      `var(--object-metal,#b8b5ae) 10%,white),color-mix(in srgb,var(--object-metal,#b8b5ae) 95%,black),color-mix(in srgb,var(--object-metal,#b8b5ae) 24%,white),` +
      `color-mix(in srgb,var(--object-metal,#b8b5ae) 15%,white));color:var(--readable-ink,var(--ink));` +
      `border:1px solid color-mix(in srgb,var(--object-metal,#b8b5ae) 90%,black);` +
      `box-shadow:0 7px 5px #0006,0 2px 0 color-mix(in srgb,var(--object-metal,#b8b5ae) 68%,black),inset 0 1px 2px #fff,inset 0 -3px 3px #0002;` +
      `transition:left calc(var(--duration,.7s)*.75) cubic-bezier(.2,1.35,.3,1),transform calc(var(--duration,.7s)*.65) cubic-bezier(.2,1.5,.3,1),border-radius ` +
      `.2s;pointer-events:none}
.ts-ring{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;` +
      `background:linear-gradient(145deg,color-mix(in srgb,var(--object-metal,#b8b5ae) 31%,white),color-mix(in srgb,var(--object-metal,#b8b5ae) 76%,white) 55%,` +
      `color-mix(in srgb,var(--object-metal,#b8b5ae) 40%,white));border:1px solid var(--object-metal,#b8b5ae);` +
      `box-shadow:inset 0 0 0 2px #ffffff5e,0 1px 3px color-mix(in srgb,var(--object-metal,#b8b5ae) 30%,transparent)}
.ts-glyph{width:20px;height:20px;border:2px solid color-mix(in srgb,var(--object-metal,#b8b5ae) 50%,black);border-radius:50%;` +
      `box-shadow:inset 0 1px 2px #0001;transition:transform .4s,border-color .2s,width .2s,height .2s}
.ts-grip{position:absolute;bottom:6px;left:calc(50% - 10px);width:20px;height:3px;border-radius:3px;` +
      `background:color-mix(in srgb,var(--object-metal,#b8b5ae) 55%,transparent);box-shadow:0 1px #ffffff85}
.ts-switch[aria-checked="true"] .ts-channel{background:linear-gradient(170deg,color-mix(in srgb,var(--accent) 40%,var(--ml-deep)),color-mix(in srgb,` +
      `var(--accent) 22%,var(--ml-face)))}
.ts-switch[aria-checked="true"] .ts-trackline{background:var(--accent);box-shadow:0 0 8px var(--accent)}
.ts-switch[aria-checked="true"] .ts-led{background:var(--accent);box-shadow:0 0 10px var(--accent)}
.ts-switch[aria-checked="true"] .ts-thumb{left:calc(100% - 79px);transform:rotate(8deg)}
.ts-switch[aria-checked="true"] .ts-glyph{border:solid color-mix(in srgb,var(--accent) 60%,var(--ink));border-width:0 3px 3px 0;width:11px;height:21px;` +
      `border-radius:1px;transform:rotate(42deg) translate(-1px,-2px);box-shadow:none}
.ts-switch:active{transform:translateY(2px);box-shadow:0 4px 0 -2px var(--ml-steel),0 8px 10px #0002,inset 0 3px 6px #0002}
.ts-switch:active .ts-thumb{transform:scaleX(1.12) scaleY(.94)}
.ts-confirm{display:flex;align-items:center;gap:12px;margin-top:18px;padding-top:14px;border-top:1px solid var(--ml-border)}
.ts-confirm strong{font-size:14px;display:block;line-height:1.2}.ts-status{font-size:12px;opacity:.8;margin-top:4px;display:block}
.ts-icon{width:36px;height:36px;border-radius:10px;border:1px solid var(--ml-border);background:linear-gradient(155deg,var(--ml-light),var(--ml-steel));` +
      `box-shadow:0 4px 5px #0002,inset 0 1px #ffffff80;display:grid;place-items:center;font-size:22px;color:var(--readable-ink,var(--ink))}
.ts-state{margin-left:auto;width:12px;height:12px;border-radius:50%;border:2px solid var(--ml-steel);background:var(--ml-deep);` +
      `box-shadow:inset 0 1px 1px #0003;transition:background .4s,box-shadow .4s}
.ts-console:has([aria-checked=true]) .ts-state{background:var(--accent);box-shadow:0 0 12px var(--accent)}.ts-console:has([aria-checked=true]) .ts-on{` +
      `color:var(--readable-ink,var(--ink));font-weight:900}
@media(max-width:480px){.ts-console{padding:12px}.ts-heading{margin-bottom:13px}.ts-switchrow{gap:8px}.ts-switch{height:77px;flex-basis:200px}.ts-thumb{` +
      `width:57px;height:57px}.ts-ring{width:43px;height:43px}.ts-switch[aria-checked="true"] .ts-thumb{left:calc(100% - 66px)}.ts-confirm{margin-top:14px;` +
      `padding-top:11px}.ts-endpoint{font-size:9px}.ts-grip{bottom:5px}}

`),
    js: `{
const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const toggle = document.querySelector('.ts-switch'), status = document.querySelector('.ts-status');
function setEnabled(enabled){
 toggle.setAttribute('aria-checked',String(enabled));
 status.textContent=enabled?(copy.active ?? 'Distractions paused'):(copy.available ?? 'Available');
}
toggle.setAttribute('aria-label',copy.feature || 'Focus mode');
setEnabled(config.initialOn===true);
toggle.addEventListener('click',()=>setEnabled(toggle.getAttribute('aria-checked')!=='true'));
}`
  },
  {
    id: 'hold-to-confirm',
    title: 'Deliberate commit',
    description: 'A configurable hold (1.2 seconds by default) with clear progress, cancel-on-release, and a keyboard-friendly confirmation alternative.',
    category: 'Interaction',
    textSchema: {
      kicker: field("Deliberate / secure action", "Section label", 36),
      index: field("02 · hold", "Reference label", 30),
      heading: field("Confirm an action.", "Heading", 45),
      description: field("A deliberate hold gives you time to change your mind.", "Description", 90),
      holdLabel: field("Hold to confirm", "Hold button", 30),
      alternativeLabel: field("Use two-step confirm", "Alternative button", 30),
      cancelLabel: field("Cancel", "Cancel button", 20),
      readyStatus: field("Ready", "Idle status", 35),
      footer: field("Release to cancel", "Footer hint", 35),
      completeLabel: field("Confirmed ✓", "Completed button", 30),
      resetLabel: field("Reset demo", "Reset button", 22),
      cancelStatus: field("Cancelled. No action taken.", "Cancelled status", 75),
      holdingStatus: field("Holding… release or press Escape to cancel.", "Holding status", 90),
      keepLabel: field("Keep holding…", "Holding button", 30),
      confirmLabel: field("Confirm now", "Second confirmation button", 30),
      armedStatus: field("Activate Confirm now to complete, or Cancel.", "Armed status", 90),
      completeStatus: field("Simulated confirmation complete.", "Completion message", 60),
    },
    colorSchema: {...paletteColors, metal: materialColor("#b7aa97", "Security seal metal")},
    settingsSchema: {holdMs: numberSetting(1200, 400, 4000, 100, "Hold duration (ms)")},
    html: (`<section class="ml-object hc-panel"><header class="ml-header"><span class="ml-kicker"><i class="ml-mark"></i><span data-ml-text="kicker">` +
      `Deliberate / secure action</span></span><span class="ml-index" data-ml-text="index">02 · hold</span></header><div class="hc-intro">` +
      `<div class="hc-seal" aria-hidden="true"><svg viewBox="0 0 64 64">` +
      `<path d="M32 3 54 15v26L32 55 10 41V15Z" fill="none" stroke="currentColor" stroke-width="2"/>` +
      `<path class="hc-shackle" d="M24 29v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M21 29h22v17H21z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M32 35v5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div><div><strong class="ml-title" data-ml-text="heading">` +
      `Confirm an action.</strong><p class="ml-caption" data-ml-text="description">A deliberate hold gives you time to change your mind.</p></div></div>` +
      `<div class="hc-chassis"><button class="hc-hold ml-material" type="button"><span class="hc-fill" aria-hidden="true"></span>` +
      `<span class="hc-indicator" aria-hidden="true"><span></span></span><span class="hc-label" data-ml-text="holdLabel">Hold to confirm</span>` +
      `<span class="hc-time" aria-hidden="true">1.2s</span></button><div class="hc-actions"><button class="hc-alt" type="button" data-ml-text="alternativeLabel">` +
      `Use two-step confirm</button><button class="hc-cancel" type="button" hidden data-ml-text="cancelLabel">Cancel</button></div>` +
      `<div class="hc-status" role="status" data-ml-text="readyStatus">Ready</div></div><footer class="ml-footer"><span class="ml-caption">` +
      `Local simulation only.</span><span class="ml-index" data-ml-text="footer">Release to cancel</span></footer></section>`),
    css: material + (`

.hc-panel{max-width:570px}.hc-intro{display:grid;grid-template-columns:90px 1fr;align-items:center;gap:20px;margin:13px 0 22px}.hc-intro p{margin-top:9px}` +
      `.hc-seal{width:90px;height:90px;display:grid;place-items:center;border-radius:26px;color:color-mix(in srgb,var(--object-metal,#b7aa97) 48%,black);` +
      `background:conic-gradient(from 120deg,var(--object-metal,#b7aa97),color-mix(in srgb,var(--object-metal,#b7aa97) 12%,white),color-mix(in srgb,` +
      `var(--object-metal,#b7aa97) 97%,white),color-mix(in srgb,var(--object-metal,#b7aa97) 20%,white),var(--object-metal,#b7aa97));` +
      `box-shadow:0 8px 0 -3px color-mix(in srgb,var(--object-metal,#b7aa97) 88%,black),0 14px 18px #0004,inset 0 2px 2px #ffffffb0;` +
      `border:1px solid color-mix(in srgb,var(--object-metal,#b7aa97) 92%,black);transform:rotate(-7deg)}.hc-seal svg{width:57px;height:57px;` +
      `filter:drop-shadow(0 1px #fff8)}.hc-seal,.hc-shackle{transition:transform calc(var(--duration,.7s)*.65) var(--ease,ease),box-shadow .4s}.hc-shackle{` +
      `transform-origin:40px 29px}.hc-panel:has(.hc-hold[data-complete=true]) .hc-shackle{transform:rotate(18deg) translateY(-4px)}` +
      `.hc-panel:has(.hc-hold[data-complete=true]) .hc-seal{transform:rotate(0) translateY(-3px);` +
      `box-shadow:0 7px 0 -3px color-mix(in srgb,var(--object-metal,#b7aa97) 88%,black),0 14px 19px #0004,0 0 18px color-mix(in srgb,var(--accent) 55%,` +
      `transparent),inset 0 2px 2px #ffffffb0}
.hc-chassis{padding:15px;border-radius:18px;border:1px solid var(--ml-border);background:linear-gradient(180deg,var(--ml-deep),var(--ml-face));` +
      `box-shadow:inset 0 2px 7px #0002}
.ml-object .hc-hold{appearance:none;position:relative;isolation:isolate;width:100%;min-height:78px;display:flex;align-items:center;` +
      `justify-content:space-between;gap:13px;padding:12px 17px;font-size:17px;font-weight:700;border-radius:13px;overflow:hidden;touch-action:none;` +
      `user-select:none;transition:background .3s,box-shadow .3s,transform .14s;text-align:left}
.hc-fill{position:absolute;inset:0;z-index:-1;transform:scaleX(0);transform-origin:left;` +
      `background:linear-gradient(100deg,color-mix(in srgb,var(--accent) 40%,var(--ml-face)),color-mix(in srgb,var(--accent) 14%,var(--ml-face)));` +
      `border-right:2px solid var(--accent);box-shadow:0 0 18px var(--accent);pointer-events:none}
.hc-indicator{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;` +
      `background:linear-gradient(140deg,var(--ml-steel),var(--ml-face));border:1px solid var(--ml-border);box-shadow:inset 0 2px 4px #0002,0 1px #fff6}` +
      `.hc-indicator span{width:12px;height:12px;transform:rotate(45deg);border:2px solid var(--ink);border-radius:3px;transition:transform .2s;` +
      `background:var(--ml-face)}.hc-label{flex:1}.hc-time{font:11px ui-monospace,monospace;opacity:.75;padding:6px;border:1px solid var(--ml-border);` +
      `border-radius:6px;flex:none}.hc-hold:active .hc-indicator span{transform:rotate(45deg) scale(.82)}
.hc-hold[data-complete="true"]{background:linear-gradient(140deg,var(--ml-light),color-mix(in srgb,var(--accent) 36%,var(--ml-face)));` +
      `border-color:var(--accent)}.hc-hold[data-complete="true"] .hc-indicator span{border:solid var(--ink);border-width:0 2px 2px 0;border-radius:0;` +
      `background:none;width:8px;height:16px;transform:rotate(45deg)}.hc-hold[data-complete="true"] .hc-time{visibility:hidden}
.hc-actions{display:flex;align-items:center;gap:12px;margin-top:14px}.ml-object .hc-actions button{appearance:none;background:none;` +
      `color:var(--readable-ink,var(--ink));font:650 12px/1.5 system-ui,sans-serif;cursor:pointer;border:0;padding:7px 2px;text-decoration:underline;` +
      `text-underline-offset:4px;min-height:36px}.hc-actions button[hidden]{display:none}.hc-cancel{margin-left:auto}.hc-status{font-size:12px;` +
      `color:var(--readable-ink,var(--ink));opacity:1;min-height:1.5em;margin-top:4px;line-height:1.4}
@media(max-width:480px){.hc-intro{grid-template-columns:64px 1fr;gap:13px;margin:9px 0 17px}.hc-seal{width:64px;height:64px;border-radius:19px}.hc-seal svg{` +
      `width:43px;height:43px}.hc-chassis{padding:10px}.ml-object .hc-hold{font-size:15px;min-height:67px;padding:11px;gap:9px}.hc-indicator{width:34px;` +
      `height:34px}.hc-time{font-size:10px;padding:5px}.hc-actions{margin-top:10px}.ml-object .hc-actions button{font-size:11px}.hc-status{font-size:11px}}

`),
    js: (`{
const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const hold=document.querySelector('.hc-hold'),fill=hold.querySelector('.hc-fill'),label=hold.querySelector('.hc-label'),` +
      `alt=document.querySelector('.hc-alt'),cancel=document.querySelector('.hc-cancel'),status=document.querySelector('.hc-status');
let frame=0,start=0,active=false,complete=false,armed=false,mode='',pointerId=null;
const duration=Number(config.holdMs)||1200;
hold.querySelector('.hc-time').textContent=String(duration/1000)+'s';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function clearHold(){cancelAnimationFrame(frame);active=false;start=0;mode='';pointerId=null;fill.style.transform='scaleX(0)'}
function reset(){clearHold();complete=false;armed=false;hold.dataset.complete='false';label.textContent=(copy.holdLabel ?? 'Hold to confirm');` +
      `alt.textContent=(copy.alternativeLabel ?? 'Use two-step confirm');cancel.hidden=true;status.textContent=(copy.readyStatus ?? 'Ready')}
function finish(){clearHold();complete=true;armed=false;hold.dataset.complete='true';label.textContent=(copy.completeLabel ?? 'Confirmed ✓');` +
      `alt.textContent=(copy.resetLabel ?? 'Reset demo');cancel.hidden=true;` +
      `status.textContent=(copy.completeStatus ?? 'Simulated confirmation complete.')+' Nothing was submitted.'}
function abort(){if(!active && !armed)return;clearHold();armed=false;label.textContent=(copy.holdLabel ?? 'Hold to confirm');` +
      `alt.textContent=(copy.alternativeLabel ?? 'Use two-step confirm');cancel.hidden=true;` +
      `status.textContent=(copy.cancelStatus ?? 'Cancelled. No action taken.')}
function tick(now){if(!active)return;const p=Math.min((now-start)/duration,1);if(!reduced.matches)fill.style.transform='scaleX('+p+')';if(p===1){finish();` +
      `return}frame=requestAnimationFrame(tick)}
function begin(input){if(active||complete)return;if(armed)abort();active=true;mode=input;start=performance.now();` +
      `status.textContent=(copy.holdingStatus ?? 'Holding… release or press Escape to cancel.');label.textContent=(copy.keepLabel ?? 'Keep holding…');` +
      `cancel.hidden=false;frame=requestAnimationFrame(tick)}
hold.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;e.preventDefault();hold.focus({preventScroll:true});if(complete){reset();` +
      `return}begin('pointer');pointerId=e.pointerId;try{hold.setPointerCapture(e.pointerId)}catch{}});
hold.addEventListener('pointerup',e=>{if(mode==='pointer'&&e.pointerId===pointerId)abort()});
hold.addEventListener('pointercancel',abort);
hold.addEventListener('lostpointercapture',abort);
hold.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter')return;e.preventDefault();if(e.repeat)return;if(complete){reset();return}begin('key')});
hold.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(mode==='key')abort()}});
hold.addEventListener('click',e=>{if(e.detail!==0)return;if(active)return;if(complete){reset();return}if(armed){finish();return}armed=true;` +
      `label.textContent=(copy.confirmLabel ?? 'Confirm now');alt.textContent=(copy.confirmLabel ?? 'Confirm now');cancel.hidden=false;` +
      `status.textContent=(copy.armedStatus ?? 'Activate Confirm now to complete, or Cancel.')});
alt.addEventListener('click',()=>{if(complete){reset();return}if(armed){finish();return}if(active)abort();armed=true;` +
      `alt.textContent=(copy.confirmLabel ?? 'Confirm now');label.textContent=(copy.confirmLabel ?? 'Confirm now');cancel.hidden=false;` +
      `status.textContent=(copy.armedStatus ?? 'Activate Confirm now to complete, or Cancel.');});
cancel.addEventListener('click',abort);
document.addEventListener('keydown',e=>{if(e.key==='Escape')abort()});
window.addEventListener('blur',abort);
document.addEventListener('visibilitychange',()=>{if(document.hidden)abort()});
hold.addEventListener('blur',()=>{if(mode==='key')abort()});
}`)
  },
  {
    id: 'magnetic-button',
    title: 'Magnetic orbit',
    description: 'Pointer-aware movement with a restrained attraction field, a stable hit target, and a click pulse.',
    category: 'Interaction',
    textSchema: {
      kicker: field("Field / proximity control", "Section label", 36),
      index: field("03 · magnetic", "Reference label", 30),
      heading: field("Drawn to discovery.", "Heading", 45),
      buttonLabel: field("Explore", "Action label", 22),
      buttonHint: field("Enter the field", "Action subtitle", 32),
      idleStatus: field("Move near the button", "Idle status", 48),
      footer: field("Click / touch / keyboard", "Footer hint", 45),
      activationLabel: field("Activated", "Activation status prefix", 32),
      singular: field("time", "Single activation unit", 15),
      plural: field("times", "Multiple activation unit", 15),
      fieldLabel: field("FIELD / 031", "Field reference", 20),
    },
    colorSchema: {...paletteColors, metal: materialColor("#a6a39b", "Magnetic medallion metal")},
    settingsSchema: {sensitivity: numberSetting(100, 25, 175, 5, "Magnetic strength (%)"), reach: numberSetting(112, 65, 180, 1, "Proximity radius (px)")},
    html: (`<section class="ml-object mb-wrap"><header class="ml-header"><span class="ml-kicker"><i class="ml-mark"></i><span data-ml-text="kicker">` +
      `Field / proximity control</span></span><span class="ml-index" data-ml-text="index">03 · magnetic</span></header>` +
      `<strong class="ml-title" data-ml-text="heading">Drawn to discovery.</strong><div class="mb-scene"><div class="mb-grid" aria-hidden="true"></div>` +
      `<div class="mb-orbit" aria-hidden="true"></div><div class="mb-orbit mb-orbit-inner" aria-hidden="true"></div>` +
      `<div class="mb-orbit mb-orbit-outer" aria-hidden="true"></div><div class="mb-center" aria-hidden="true"></div><button class="mb-hit" type="button">` +
      `<span class="mb-button"><span class="mb-spark" aria-hidden="true">✳</span><span class="mb-words"><b data-ml-text="buttonLabel">Explore</b>` +
      `<span data-ml-text="buttonHint">Enter the field</span></span><span class="mb-arrow" aria-hidden="true">↗</span></span></button>` +
      `<span class="mb-coordinate" aria-hidden="true"><span data-ml-text="fieldLabel">FIELD / 031</span><br><span class="mb-limit">± 17 PX</span></span></div>` +
      `<footer class="ml-footer"><span class="mb-status ml-caption" role="status" data-ml-text="idleStatus">Move near the button</span>` +
      `<span class="ml-index" data-ml-text="footer">Click / touch / keyboard</span></footer></section>`),
    css: material + (`

.mb-wrap{max-width:590px}.mb-wrap>.ml-title{margin:10px 0 14px}.mb-scene{height:200px;position:relative;display:grid;place-items:center;isolation:isolate;` +
      `perspective:800px;overflow:hidden;border-radius:18px;` +
      `background:radial-gradient(ellipse at 50% 44%,color-mix(in srgb,var(--accent) 20%,var(--ml-face)),transparent 65%),linear-gradient(155deg,var(--ml-steel),` +
      `var(--ml-face));border:1px solid var(--ml-border);box-shadow:inset 0 2px 9px #0002}
.mb-grid{position:absolute;inset:0;z-index:-4;opacity:.5;` +
      `background-image:radial-gradient(circle,color-mix(in srgb,var(--ink) 35%,transparent) 1px,transparent 1px);background-size:15px 15px;` +
      `mask-image:radial-gradient(ellipse,#000 14%,transparent 78%)}.mb-orbit{position:absolute;z-index:-3;width:78%;height:66%;border-radius:50%;` +
      `border:1px solid color-mix(in srgb,var(--ink) 26%,transparent);transform:rotate(-12deg);box-shadow:0 2px 1px #0001,inset 0 1px #ffffff55}.mb-orbit-inner{` +
      `width:60%;height:50%;border-style:dashed;transform:rotate(12deg)}.mb-orbit-outer{width:95%;height:90%;transform:rotate(18deg);opacity:.55;` +
      `border-style:dashed}.mb-center{position:absolute;width:270px;max-width:77%;height:90px;border-radius:50%;background:#0003;filter:blur(16px);` +
      `transform:translateY(27px) rotate(-3deg);z-index:-1}
.ml-object .mb-hit{appearance:none;display:grid;place-items:center;position:relative;background:none;border:0;padding:21px;border-radius:60px;` +
      `max-width:100%;color:var(--readable-ink,var(--ink));transform-style:preserve-3d}
.mb-button{position:relative;display:flex;align-items:center;gap:13px;width:250px;max-width:100%;padding:14px 15px;border-radius:44px;` +
      `background:linear-gradient(155deg,var(--ml-light),var(--ml-face) 45%,var(--ml-steel));border:1px solid var(--ml-border);` +
      `box-shadow:0 9px 0 -3px var(--ml-steel),0 12px 23px #0004,inset 0 2px 2px #ffffffa0,inset 0 -3px 4px #0002;` +
      `transform:translate3d(var(--mx,0px),var(--my,0px),0) rotateX(var(--mrx,0deg)) rotateY(var(--mry,0deg));transform-style:preserve-3d;pointer-events:none;` +
      `transition:transform calc(var(--duration,.7s)*.257) cubic-bezier(.22,1,.36,1),box-shadow .25s}
.mb-spark{width:49px;height:49px;flex:none;border-radius:50%;` +
      `background:conic-gradient(from 30deg,var(--object-metal,#a6a39b),color-mix(in srgb,var(--object-metal,#a6a39b) 12%,white),color-mix(in srgb,` +
      `var(--object-metal,#a6a39b) 75%,white),color-mix(in srgb,var(--object-metal,#a6a39b) 14%,white),var(--object-metal,#a6a39b));` +
      `color:color-mix(in srgb,var(--object-metal,#a6a39b) 35%,black);font-size:29px;display:grid;place-items:center;` +
      `border:1px solid color-mix(in srgb,var(--object-metal,#a6a39b) 87%,black);box-shadow:0 3px 5px #0004,inset 0 1px 1px #fffc;` +
      `transition:transform calc(var(--duration,.7s)*.786) var(--ease,ease)}
.mb-spark:before{content:"";position:absolute;inset:0;border-radius:50%}.mb-words{display:grid;flex:1;min-width:0;font-size:22px;font-weight:720;` +
      `line-height:1.05;letter-spacing:-.05em;text-align:left}.mb-words b{font:inherit;overflow-wrap:anywhere}.mb-words span{font-size:10px;letter-spacing:0;` +
      `line-height:1.4;font-weight:500;opacity:.8;margin-top:5px;overflow-wrap:anywhere}.mb-arrow{display:grid;place-items:center;flex:none;width:32px;height:32px;` +
      `border-radius:50%;background:color-mix(in srgb,var(--accent) 26%,var(--ml-deep));border:1px solid color-mix(in srgb,var(--accent) 55%,var(--ml-border));` +
      `font-size:17px;box-shadow:inset 0 1px #ffffff55;transition:transform calc(var(--duration,.7s)*.514)}
.mb-hit:hover .mb-spark{transform:rotate(55deg)}.mb-hit:hover .mb-arrow{transform:translateX(2px) translateY(-2px)}.mb-hit:active .mb-button{` +
      `transform:translate3d(var(--mx,0px),var(--my,0px),0) scale(.97);box-shadow:0 4px 0 -2px var(--ml-steel),0 7px 14px #0003,inset 0 2px 5px #0002}` +
      `.mb-coordinate{position:absolute;right:10px;bottom:9px;text-align:right;line-height:1.5;font:8px/1.4 ui-monospace,monospace;letter-spacing:.1em;opacity:.8}
.mb-wrap .ml-footer{min-height:33px}.mb-status{font-weight:650}
@media(max-width:480px){.mb-scene{height:185px}.ml-object .mb-hit{padding:15px}.mb-button{width:225px;padding:12px;gap:10px}.mb-spark{width:42px;` +
      `height:42px;font-size:25px}.mb-words{font-size:20px}.mb-words span{font-size:9px}.mb-arrow{width:29px;height:29px}.mb-center{width:220px}}
@media(prefers-reduced-motion:reduce){.mb-button,.mb-spark,.mb-arrow{transform:none!important}}

`),
    js: (`{
const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const wrap=document.querySelector('.mb-wrap'),hit=wrap.querySelector('.mb-hit'),button=hit.querySelector('.mb-button'),` +
      `status=wrap.querySelector('.mb-status'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sensitivity=Number(config.sensitivity) || 100, reach=Number(config.reach)||112, travel=Math.round(17*sensitivity/100);` +
      `wrap.querySelector('.mb-limit').textContent='± '+travel+' PX';
const reset=()=>{button.style.setProperty('--mx','0px');button.style.setProperty('--my','0px');button.style.setProperty('--mrx','0deg');` +
      `button.style.setProperty('--mry','0deg')};
wrap.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches){reset();return}
 const r=hit.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
 if(Math.hypot(x,y)>reach){reset();return}
 button.style.setProperty('--mx',Math.max(-travel,Math.min(travel,x*.22*sensitivity/100))+'px');
 button.style.setProperty('--my',Math.max(-Math.round(travel*.82),Math.min(Math.round(travel*.82),y*.22*sensitivity/100))+'px');
 button.style.setProperty('--mrx',Math.max(-7,Math.min(7,-y*.06))+'deg');button.style.setProperty('--mry',Math.max(-7,Math.min(7,x*.06))+'deg');
});
wrap.addEventListener('pointerleave',reset);
hit.addEventListener('blur',reset);
reduced.addEventListener('change',reset);
let count=0;
hit.addEventListener('click',()=>{count++;status.textContent=(copy.activationLabel ?? 'Activated')+' · '+count+' '+(count===1?(copy.singular ?? ` +
      `'time'):(copy.plural ?? 'times'));if(!reduced.matches&&button.animate)button.animate([{filter:'brightness(1)'},{filter:'brightness(1.18)'},{` +
      `filter:'brightness(1)'}],{duration:(parseFloat(getComputedStyle(wrap).getPropertyValue('--duration'))||700)*.514});});
}`)
  },
  {
    id: 'sliding-tab',
    title: 'Precision tabs',
    description: 'A sliding indicator fits variable-width labels while the panel and roving keyboard focus follow selection.',
    category: 'Interaction',
    textSchema: {
      kicker: field("Forma / workspace", "Section label", 36),
      index: field("04 · precision", "Reference label", 30),
      heading: field("Change perspective.", "Heading", 45),
      tabOverview: field("Overview", "First tab", 17),
      tabActivity: field("Activity", "Second tab", 17),
      tabFiles: field("Files", "Third tab", 17),
      panel1Label: field("01 / SNAPSHOT", "First panel section", 30),
      panel1Title: field("Everything in place.", "First panel title", 39),
      panel1Note: field("One clear view of your workspace.", "First panel note", 65),
      panel2Label: field("02 / ACTIVITY", "Second panel section", 30),
      panel2Title: field("You're up to date.", "Second panel title", 39),
      panel2Note: field("Recent movement at a glance.", "Second panel note", 65),
      panel3Label: field("03 / FILES", "Third panel section", 30),
      panel3Title: field("Your work, organized.", "Third panel title", 39),
      panel3Note: field("Every piece in its right place.", "Third panel note", 65),
      hint: field("Select a tab to reveal its view.", "Interaction hint", 65),
      footer: field("Arrow keys supported", "Footer hint", 36),
    },
    colorSchema: paletteColors,
    settingsSchema: {initialTab: {type: "select", initial: 0, options: tabOptions(["First", "Second", "Third"]), label: "Initial tab"}},
    html: (`<section class="ml-object pt-panel"><header class="ml-header"><span class="ml-kicker"><i class="ml-mark"></i><span data-ml-text="kicker">` +
      `Forma / workspace</span></span><span class="ml-index" data-ml-text="index">04 · precision</span></header><strong class="ml-title" data-ml-text="heading">` +
      `Change perspective.</strong><div class="pt-tabs ml-rail" role="tablist" aria-label="Workspace view"><span class="pt-track" aria-hidden="true"></span>` +
      `<button type="button" role="tab" id="pt-overview" aria-selected="true" aria-controls="pt-content-overview"><span class="pt-tab-icon" aria-hidden="true">` +
      `⊞</span><span data-ml-text="tabOverview">Overview</span></button>` +
      `<button type="button" role="tab" id="pt-activity" aria-selected="false" aria-controls="pt-content-activity" tabindex="-1">` +
      `<span class="pt-tab-icon" aria-hidden="true">∿</span><span data-ml-text="tabActivity">Activity</span></button>` +
      `<button type="button" role="tab" id="pt-files" aria-selected="false" aria-controls="pt-content-files" tabindex="-1">` +
      `<span class="pt-tab-icon" aria-hidden="true">▱</span><span data-ml-text="tabFiles">Files</span></button></div>` +
      `<div class="pt-view pt-view-overview" id="pt-content-overview" role="tabpanel" aria-labelledby="pt-overview" tabindex="0"><div class="pt-copy">` +
      `<span data-ml-text="panel1Label">01 / SNAPSHOT</span><strong data-ml-text="panel1Title">Everything in place.</strong><p data-ml-text="panel1Note">` +
      `One clear view of your workspace.</p></div><div class="pt-art pt-cubes" aria-hidden="true"><i></i><i></i><i></i></div></div>` +
      `<div class="pt-view pt-view-activity" id="pt-content-activity" role="tabpanel" aria-labelledby="pt-activity" tabindex="0" hidden><div class="pt-copy">` +
      `<span data-ml-text="panel2Label">02 / ACTIVITY</span><strong data-ml-text="panel2Title">You're up to date.</strong><p data-ml-text="panel2Note">` +
      `Recent movement at a glance.</p></div><div class="pt-art pt-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>` +
      `<div class="pt-view pt-view-files" id="pt-content-files" role="tabpanel" aria-labelledby="pt-files" tabindex="0" hidden><div class="pt-copy">` +
      `<span data-ml-text="panel3Label">03 / FILES</span><strong data-ml-text="panel3Title">Your work, organized.</strong><p data-ml-text="panel3Note">` +
      `Every piece in its right place.</p></div><div class="pt-art pt-folders" aria-hidden="true"><i></i><i></i><i></i></div></div><footer class="ml-footer">` +
      `<span class="ml-caption" data-ml-text="hint">Select a tab to reveal its view.</span><span class="ml-index" data-ml-text="footer">Arrow keys supported</span>` +
      `</footer></section>`),
    css: material + (`

.pt-panel{max-width:570px}.pt-panel>.ml-title{margin:10px 0 18px}.pt-tabs{position:relative;isolation:isolate;display:flex;gap:5px;padding:6px;height:61px;` +
      `overflow:visible;border-radius:14px}.ml-object .pt-tabs button{appearance:none;min-width:0;flex:1;border:0;background:none;display:flex;` +
      `justify-content:center;align-items:center;gap:6px;color:var(--readable-ink,var(--ink));opacity:1;font-weight:620;font-size:14px;cursor:pointer;` +
      `border-radius:9px;padding:8px 6px;transition:color .24s,opacity .24s;white-space:normal;overflow-wrap:anywhere;position:relative}
.pt-tabs button[aria-selected="true"]{font-weight:740;opacity:1}.pt-tab-icon{font-size:19px;line-height:1;color:var(--readable-ink,var(--ink));` +
      `font-weight:600}.pt-track{position:absolute;top:6px;bottom:8px;left:0;z-index:-1;width:var(--tw,0px);transform:translateX(var(--tx,0px));border-radius:9px;` +
      `border:1px solid var(--ml-border);background:linear-gradient(155deg,var(--ml-light),var(--ml-face) 52%,color-mix(in srgb,var(--accent) 18%,` +
      `var(--ml-steel)));box-shadow:0 3px 0 -1px var(--ml-steel),0 6px 9px #0003,inset 0 1px 2px #fff9;` +
      `transition:transform calc(var(--duration,.7s)*.7) cubic-bezier(.2,.85,.2,1.12),width calc(var(--duration,.7s)*.55) var(--ease,ease);pointer-events:none}` +
      `.pt-track:after{content:"";position:absolute;bottom:0;left:28%;right:28%;height:2px;border-radius:3px;background:var(--accent);` +
      `box-shadow:0 0 8px var(--accent)}.pt-tabs:not([data-ready]) .pt-track{transition:none}
.pt-view{display:grid;grid-template-columns:1.3fr .9fr;align-items:center;gap:10px;min-height:142px;margin-top:13px;padding:17px;` +
      `border:1px solid var(--ml-border);border-radius:16px;` +
      `background:radial-gradient(ellipse at 85% 30%,color-mix(in srgb,var(--accent) 19%,var(--ml-light)),transparent 70%),linear-gradient(155deg,var(--ml-face),` +
      `var(--ml-deep));box-shadow:inset 0 1px #ffffff75;overflow:hidden;perspective:500px}.pt-view[hidden]{display:none}.pt-copy span{display:block;` +
      `font:650 9px ui-monospace,monospace;letter-spacing:.12em;opacity:.8;margin-bottom:7px}.pt-copy strong{overflow-wrap:anywhere;font-size:25px;line-height:1;` +
      `letter-spacing:-.06em;display:block}.pt-copy p{font-size:12px;opacity:.8;margin-top:7px}
.pt-art{position:relative;isolation:isolate;height:104px;display:grid;place-items:center;transform-style:preserve-3d}.pt-art:before{content:"";` +
      `position:absolute;bottom:8px;width:110px;height:25px;background:#0003;border-radius:50%;filter:blur(8px);transform:rotate(-4deg);z-index:-1}.pt-art i{` +
      `display:block;position:absolute;background:linear-gradient(145deg,var(--ml-light),var(--ml-steel));border:1px solid var(--ml-border);` +
      `box-shadow:4px 6px 0 -1px var(--ml-steel),8px 10px 15px #0004,inset 0 1px #fff8;border-radius:9px;transform-style:preserve-3d}
.pt-cubes i{width:40px;height:40px;transform:rotate(-20deg) skewY(9deg)}.pt-cubes i:nth-child(1){left:21%;top:43%;` +
      `background:linear-gradient(145deg,var(--ml-light),color-mix(in srgb,var(--accent) 44%,var(--ml-steel)))}.pt-cubes i:nth-child(2){left:42%;top:12%;` +
      `width:48px;height:48px}.pt-cubes i:nth-child(3){left:55%;top:54%}
.pt-bars i{position:relative;width:13px;height:var(--h);border-radius:4px;align-self:end;transform:skewY(-10deg);` +
      `background:linear-gradient(90deg,var(--ml-light),color-mix(in srgb,var(--accent) 45%,var(--ml-steel)));` +
      `box-shadow:4px 3px 0 var(--ml-steel),7px 7px 9px #0003}.pt-bars{display:flex;justify-content:center;align-items:end;gap:9px;padding-bottom:15px}` +
      `.pt-bars i:nth-child(1){--h:30px}.pt-bars i:nth-child(2){--h:58px}.pt-bars i:nth-child(3){--h:45px}.pt-bars i:nth-child(4){--h:70px}.pt-bars i:nth-child(5){` +
      `--h:51px}
.pt-folders i{width:82px;height:52px;transform:rotate(-13deg) skewY(3deg);` +
      `background:linear-gradient(145deg,var(--ml-light),color-mix(in srgb,var(--accent) 22%,var(--ml-steel)))}.pt-folders i:before{content:"";position:absolute;` +
      `left:5px;top:-7px;width:32px;height:8px;border-radius:4px 5px 0 0;background:var(--ml-light);border:1px solid var(--ml-border);border-bottom:0}` +
      `.pt-folders i:nth-child(1){top:15%;left:15%}.pt-folders i:nth-child(2){top:25%;left:25%}.pt-folders i:nth-child(3){top:36%;left:33%;` +
      `background:linear-gradient(145deg,var(--ml-light),color-mix(in srgb,var(--accent) 45%,var(--ml-steel)))}
@media(max-width:480px){.pt-panel>.ml-title{margin:7px 0 14px}.pt-tabs{gap:2px;height:55px;padding:5px}.ml-object .pt-tabs button{font-size:12px;gap:3px;` +
      `padding:6px 3px}.pt-tab-icon{font-size:15px}.pt-track{top:5px;bottom:7px}.pt-view{padding:13px;min-height:130px;gap:6px}.pt-copy strong{font-size:21px}` +
      `.pt-copy p{font-size:11px}.pt-art{transform:scale(.84);transform-origin:center center}.pt-bars{gap:7px}.pt-folders i{width:66px}.pt-cubes i{width:33px;` +
      `height:33px}.pt-cubes i:nth-child(2){width:40px;height:40px}}

`),
    js: (`{
const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const root=document.querySelector('.pt-panel'),list=root.querySelector('.pt-tabs'),track=list.querySelector('.pt-track'),` +
      `tabs=[...list.querySelectorAll('[role="tab"]')];
let current=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function position(){const tab=tabs[current];track.style.setProperty('--tx',tab.offsetLeft+'px');track.style.setProperty('--tw',tab.offsetWidth+'px')}
function select(n,focus){const changed=current!==n;current=n;tabs.forEach((tab,i)=>{const yes=i===n;tab.setAttribute('aria-selected',String(yes));` +
      `tab.tabIndex=yes?0:-1;const panel=document.getElementById(tab.getAttribute('aria-controls'));panel.hidden=!yes;` +
      `if(yes&&changed&&!reduce.matches&&panel.animate)panel.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{` +
      `duration:(parseFloat(getComputedStyle(root).getPropertyValue('--duration'))||700)*.314,easing:'ease-out'})});position();if(focus)tabs[n].focus()}
tabs.forEach((tab,i)=>tab.addEventListener('click',()=>select(i,false)));
list.addEventListener('keydown',e=>{let n=current;switch(e.key){case 'ArrowRight':n=(current+1)%tabs.length;break;` +
      `case 'ArrowLeft':n=(current+tabs.length-1)%tabs.length;break;case 'Home':n=0;break;case 'End':n=tabs.length-1;break;default:return}e.preventDefault();` +
      `select(n,true)});
select(Number(config.initialTab)||0,false);requestAnimationFrame(()=>{list.dataset.ready='true';position()});` +
      `if(window.ResizeObserver)new ResizeObserver(position).observe(list);else window.addEventListener('resize',position);
}`)
  },
  {
    id: 'button-to-progress',
    title: 'Action to progress',
    description: 'A single action transforms into a progress surface, then resolves to a clear success state with retryable local simulation.',
    category: 'Interaction',
    textSchema: {
      kicker: field("Studio / document generation", "Section label", 36),
      index: field("05 · transform", "Reference label", 30),
      heading: field("Prepare your file.", "Heading", 45),
      description: field("One action becomes a live progress surface, then a completed state.", "Description", 90),
      actionLabel: field("Generate file", "Action label", 32),
      idleStatus: field("Ready to generate", "Idle status", 50),
      cancelLabel: field("Cancel", "Cancel button", 18),
      footer: field("Retryable local demo", "Footer hint", 32),
      doneLabel: field("Complete · run again", "Completed button", 38),
      doneStatus: field("Complete.", "Completion message", 45),
      progressLabel: field("Generating", "Progress label", 30),
      progressSuffix: field("complete", "Progress status suffix", 26),
      cancelStatus: field("Cancelled. Ready to retry.", "Canceled status", 65),
      startStatus: field("Generation started", "Started status", 42),
    },
    colorSchema: paletteColors,
    settingsSchema: {runMs: numberSetting(2000, 500, 10000, 100, "Simulated operation duration (ms)")},
    html: (`<section class="ml-object bp-panel"><header class="ml-header"><span class="ml-kicker"><i class="ml-mark"></i><span data-ml-text="kicker">` +
      `Studio / document generation</span></span><span class="ml-index" data-ml-text="index">05 · transform</span></header><div class="bp-intro">` +
      `<div class="bp-art" aria-hidden="true"><i></i><i></i><div class="bp-document"><span></span><span></span><span></span><b>↓</b></div></div><div>` +
      `<strong class="ml-title" data-ml-text="heading">Prepare your file.</strong><p class="ml-caption" data-ml-text="description">` +
      `One action becomes a live progress surface, then a completed state.</p></div></div><div class="bp-tray"><button class="bp-act ml-material" type="button">` +
      `<span class="bp-fill" aria-hidden="true"></span><span class="bp-token" aria-hidden="true"><span class="bp-icon">↓</span></span>` +
      `<span class="bp-text" data-ml-text="actionLabel">Generate file</span><span class="bp-mark" aria-hidden="true">↗</span></button><div class="bp-details">` +
      `<span class="bp-readout" role="status" data-ml-text="idleStatus">Ready to generate</span>` +
      `<button class="bp-stop" type="button" hidden data-ml-text="cancelLabel">Cancel</button></div>` +
      `<progress class="bp-meter" max="100" value="0" aria-label="Simulated generation progress" hidden></progress></div><footer class="ml-footer">` +
      `<span class="ml-caption">No actual file is created.</span><span class="ml-index" data-ml-text="footer">Retryable local demo</span></footer></section>`),
    css: material + (`

.bp-panel{max-width:570px}.bp-intro{display:grid;grid-template-columns:104px 1fr;align-items:center;gap:19px;margin:14px 0 21px}.bp-intro p{margin-top:7px}` +
      `.bp-art{height:104px;position:relative;isolation:isolate;perspective:700px;transform-style:preserve-3d}.bp-art:before{content:"";position:absolute;` +
      `left:13px;right:10px;bottom:4px;height:22px;filter:blur(7px);background:#0004;transform:rotate(-10deg);border-radius:50%;z-index:-1}.bp-art i,.bp-document{` +
      `width:64px;height:79px;position:absolute;left:20px;top:9px;border:1px solid var(--ml-border);border-radius:11px;` +
      `background:linear-gradient(145deg,var(--ml-light),var(--ml-face));box-shadow:0 4px 0 -2px var(--ml-steel),4px 7px 10px #0003,inset 0 1px #fff8;` +
      `transition:transform calc(var(--duration,.7s)*.62) var(--ease,ease);transform:rotate(-11deg)}.bp-art i:nth-child(1){` +
      `transform:translate(-7px,-2px) rotate(-18deg);background:linear-gradient(150deg,var(--ml-light),color-mix(in srgb,var(--accent) 23%,var(--ml-steel)))}` +
      `.bp-art i:nth-child(2){transform:translate(0,1px) rotate(-14deg)}.bp-document{padding:14px 11px;transform:translate(7px,3px) rotate(-8deg);` +
      `background:linear-gradient(140deg,var(--ml-light),var(--ml-face));color:var(--readable-ink,var(--ink))}.bp-document span{display:block;` +
      `background:var(--ml-steel);height:3px;width:85%;margin-bottom:5px;border-radius:3px}.bp-document span:nth-child(2){width:68%}.bp-document span:nth-child(3){` +
      `width:75%}.bp-document b{height:25px;width:25px;display:grid;place-items:center;border-radius:9px;position:absolute;right:5px;bottom:6px;` +
      `border:1px solid var(--ml-border);background:color-mix(in srgb,var(--accent) 26%,var(--ml-face));font-size:19px;` +
      `box-shadow:0 3px 6px #0002,inset 0 1px #fff7}
.bp-panel:has(.bp-act[data-state="busy"]) .bp-art i:nth-child(1){transform:translate(-14px,-8px) rotate(-19deg)}` +
      `.bp-panel:has(.bp-act[data-state="busy"]) .bp-art i:nth-child(2){transform:translate(-6px,-2px) rotate(-9deg)}` +
      `.bp-panel:has(.bp-act[data-state="busy"]) .bp-document{transform:translate(10px,3px) rotate(5deg)}.bp-panel:has(.bp-act[data-state="done"]) .bp-document{` +
      `transform:translate(9px,-4px) rotate(0deg)}.bp-panel:has(.bp-act[data-state="done"]) .bp-document b{` +
      `background:color-mix(in srgb,var(--accent) 48%,var(--ml-face))}
.bp-tray{padding:14px;background:linear-gradient(180deg,var(--ml-deep),var(--ml-face));border:1px solid var(--ml-border);border-radius:18px;` +
      `box-shadow:inset 0 2px 8px #0002}
.ml-object .bp-act{appearance:none;position:relative;isolation:isolate;width:100%;min-height:77px;display:flex;align-items:center;` +
      `justify-content:space-between;gap:11px;padding:12px 16px;font-size:17px;font-weight:730;overflow:hidden;cursor:pointer;border-radius:14px;text-align:left;` +
      `transition:background .4s,border-radius .4s,border-color .4s,transform .2s,box-shadow .25s}
.bp-act[data-state="busy"]{border-radius:10px;border-color:color-mix(in srgb,var(--accent) 75%,var(--ml-border));cursor:default;` +
      `background:linear-gradient(155deg,var(--ml-deep),var(--ml-face));box-shadow:inset 0 3px 8px #0002;transform:translateY(3px)}
.bp-fill{position:absolute;inset:0;transform-origin:left;transform:scaleX(0);z-index:-1;` +
      `background:linear-gradient(100deg,color-mix(in srgb,var(--accent) 22%,var(--ml-face)),color-mix(in srgb,var(--accent) 43%,var(--ml-face)));` +
      `border-right:2px solid var(--accent);box-shadow:0 0 14px var(--accent);pointer-events:none}
.bp-token{display:grid;place-items:center;flex:none;width:41px;height:41px;border-radius:10px;border:1px solid var(--ml-border);` +
      `background:linear-gradient(145deg,var(--ml-light),var(--ml-steel));box-shadow:0 4px 5px #0002,inset 0 1px #fff8;font-size:20px;line-height:1}
.bp-act[data-state="busy"] .bp-token{background:var(--ml-face);box-shadow:inset 0 1px 4px #0002}.bp-act[data-state="busy"] .bp-icon{display:block;` +
      `width:19px;height:19px;border:2px solid var(--ml-steel);border-top-color:var(--readable-ink,var(--ink));border-radius:50%;` +
      `animation:bp-spin calc(var(--duration,.7s)*1.143) linear infinite}.bp-act[data-state="done"]{` +
      `background:linear-gradient(140deg,var(--ml-light),color-mix(in srgb,var(--accent) 38%,var(--ml-face)));border-color:var(--accent);` +
      `box-shadow:0 5px 0 -2px var(--ml-steel),0 9px 16px #0003,inset 0 1px #fff9}.bp-act[data-state="done"] .bp-token{` +
      `background:color-mix(in srgb,var(--accent) 33%,var(--ml-face));border-color:var(--accent)}.bp-text{flex:1}.bp-mark{font-size:17px;opacity:.75}` +
      `.bp-act[data-state="busy"] .bp-mark{opacity:0}
@keyframes bp-spin{to{transform:rotate(360deg)}}
.bp-details{display:flex;justify-content:space-between;align-items:center;gap:7px;margin-top:12px;min-height:36px}.bp-readout{font-size:12px;opacity:.84}` +
      `.ml-object .bp-stop{appearance:none;border:0;background:none;color:var(--readable-ink,var(--ink));padding:7px 2px;font:650 12px system-ui,sans-serif;` +
      `cursor:pointer;text-decoration:underline;text-underline-offset:4px;min-height:36px}.bp-stop[hidden],.bp-meter[hidden]{display:none}.bp-meter{` +
      `position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:480px){.bp-intro{grid-template-columns:80px 1fr;gap:12px;margin:8px 0 16px}.bp-art{transform:scale(.8);transform-origin:left center;` +
      `height:91px}.bp-tray{padding:10px}.ml-object .bp-act{min-height:67px;padding:10px;font-size:15px;gap:9px}.bp-token{width:35px;height:35px}.bp-details{` +
      `margin-top:9px;min-height:32px}.bp-readout{font-size:11px}}
@media(prefers-reduced-motion:reduce){.bp-act[data-state="busy"] .bp-icon{animation:none;transform:none}}

`),
    js: (`{
const copy=globalThis.motionLabConfig?.text||{}, config=globalThis.motionLabConfig?.settings||{};
const button=document.querySelector('.bp-act'),fill=button.querySelector('.bp-fill'),icon=button.querySelector('.bp-icon'),` +
      `label=button.querySelector('.bp-text'),readout=document.querySelector('.bp-readout'),stop=document.querySelector('.bp-stop'),` +
      `meter=document.querySelector('.bp-meter'),artMark=document.querySelector('.bp-document b'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let busy=false,frame=0,start=0,last=0;
function finish(){busy=false;cancelAnimationFrame(frame);button.dataset.state='done';button.removeAttribute('aria-disabled');icon.textContent='✓';` +
      `artMark.textContent='✓';label.textContent=(copy.doneLabel ?? 'Complete · run again');fill.style.transform='scaleX(0)';meter.value=100;meter.hidden=true;` +
      `stop.hidden=true;readout.textContent=(copy.doneStatus ?? 'Complete.')+' No actual file created.'}
function tick(now){if(!busy)return;const elapsed=Math.min((now-start)/(Number(config.runMs)||2000),1);const value=Math.round(elapsed*100);` +
      `if(!reduced.matches)fill.style.transform='scaleX('+elapsed+')';else fill.style.transform='scaleX(0)';meter.value=value;` +
      `label.textContent=(copy.progressLabel ?? 'Generating')+' · '+value+'%';if(value>=last+25){last=value;` +
      `readout.textContent=value+'% '+(copy.progressSuffix ?? 'complete')}if(elapsed===1){finish();return}frame=requestAnimationFrame(tick)}
function reset(){busy=false;cancelAnimationFrame(frame);button.dataset.state='idle';button.removeAttribute('aria-disabled');icon.textContent='↓';` +
      `artMark.textContent='↓';label.textContent=(copy.actionLabel ?? 'Generate file');fill.style.transform='scaleX(0)';meter.hidden=true;meter.value=0;` +
      `stop.hidden=true;readout.textContent=(copy.cancelStatus ?? 'Cancelled. Ready to retry.');button.focus({preventScroll:true})}
button.addEventListener('click',()=>{if(busy)return;busy=true;last=0;start=performance.now();button.dataset.state='busy';` +
      `button.setAttribute('aria-disabled','true');icon.textContent='';artMark.textContent='···';label.textContent=(copy.progressLabel ?? 'Generating')+' · 0%';` +
      `readout.textContent=(copy.startStatus ?? 'Generation started');meter.value=0;meter.hidden=false;stop.hidden=false;frame=requestAnimationFrame(tick)});
stop.addEventListener('click',reset);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&busy)reset()});
}`)
  }
];
