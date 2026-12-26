import { glyphKit } from './blender-glyph-kit.mjs';

// Canonical normalization, capability and exact export generator shared by gallery and QA.
const presets = {
  'mint-light': {
    accent: '#23CB91',
    ink: '#182D29',
    surface: '#F1F9F6',
    base: '#FFFFFF',
    glow: '#D9F8E8',
    muted: '#405E55',
    focus: '#087D5B',
    ease: 'cubic-bezier(.2,.8,.2,1)',
    scheme: 'light'
  },
  'mint-dark': {
    accent: '#5CECB2',
    ink: '#F3FBF8',
    surface: '#172925',
    base: '#101C1A',
    glow: '#28443B',
    muted: '#B3CFC6',
    focus: '#5CECB2',
    ease: 'cubic-bezier(.2,.8,.2,1)',
    scheme: 'dark'
  },
  'glacier-light': {
    accent: '#3E7AF7',
    ink: '#182A43',
    surface: '#F3F7FC',
    base: '#FFFFFF',
    glow: '#DDEEFF',
    muted: '#4B627E',
    focus: '#2458B9',
    ease: 'cubic-bezier(.2,.8,.2,1)',
    scheme: 'light'
  },
  'glacier-dark': {
    accent: '#73A8FF',
    ink: '#F2F6FF',
    surface: '#182536',
    base: '#101723',
    glow: '#213B58',
    muted: '#B9CCE2',
    focus: '#73A8FF',
    ease: 'cubic-bezier(.2,.8,.2,1)',
    scheme: 'dark'
  },
  graphite: {
    accent: '#FFAD73',
    ink: '#F5F1E9',
    surface: '#24211D',
    muted: '#AEA398',
    ease: 'cubic-bezier(.19,1,.22,1)',
    scheme: 'dark'
  },
  paper: {
    accent: '#C13721',
    ink: '#29201B',
    surface: '#F3EADF',
    muted: '#756255',
    ease: 'cubic-bezier(.2,.8,.2,1)',
    scheme: 'light'
  },
  nocturne: {
    accent: '#C9B4FF',
    ink: '#F5F1FF',
    surface: '#242039',
    muted: '#AEAAC1',
    ease: 'cubic-bezier(.3,.7,.25,1)',
    scheme: 'dark'
  },
  coastal: {
    accent: '#174DD3',
    ink: '#182B4F',
    surface: '#E7EFF7',
    muted: '#506580',
    ease: 'cubic-bezier(.2,.85,.3,1)',
    scheme: 'light'
  },
  mono: {
    accent: '#F8D871',
    ink: '#F2F2EE',
    surface: '#191919',
    muted: '#AAAAA7',
    ease: 'cubic-bezier(.4,0,.2,1)',
    scheme: 'dark'
  },
};

// Reviewed capabilities: a visible control must have a meaningful effect on the study.
const originalTiming = new Set([
  'eclipse-chapters', 'liquid-grain',
  'hourglass-timer', 'orbital-timer', 'breathe-stress-ball',
]);
const fixedArtwork = new Set([
  
]);
const originalAccent = new Set();
const capabilities = id => ({duration: !originalTiming.has(id), accent: !originalAccent.has(id), canvasOnly: fixedArtwork.has(id)});
const textSchemas = {
  'editorial-float': {
    line1: {initial: 'Make the', limit: 24},
    line2: {initial: 'ordinary', limit: 24},
    line3: {initial: 'remarkable.', limit: 24}
  },
  'kinetic-headline': {word: {initial: 'FORM.', limit: 18}},
  'blender-cinematic-assembly': {word: {initial: 'ASSEMBLE.', limit: 18}},
  'blender-chrome-sweep': {word: {initial: 'CHROME.', limit: 18}},
  'blender-glass-sculpture': {word: {initial: 'GLASS.', limit: 18}},
  'blender-rolling-reveal': {word: {initial: 'MOTION.', limit: 18}},
};
const textFieldKeys = ['line1', 'line2', 'line3', 'word'];
const safeKey = key => /^[a-zA-Z][a-zA-Z0-9_-]{0,47}$/.test(key);
function schemaFor(effect){
  const valid = entries => Object.fromEntries(Object.entries(entries || {}).filter(([key, rule]) => safeKey(key) && rule && typeof rule === 'object'));
  return {
    text: valid({...textSchemas[effect?.id], ...effect?.textSchema}),
    colors: valid(effect?.colorSchema),
    settings: valid(effect?.settingsSchema)
  };
}
const hexColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)?value.toUpperCase(): null;
const colorDefault = (rule, theme) => hexColor(rule.initial) || hexColor(theme[rule.initial]) || hexColor(theme.surface) || '#FFFFFF';
function defaultSetting(rule){
  if (rule.type === 'toggle')return rule.initial === true;
  if (rule.type === 'select'){
    const options = (rule.options || []).map(option => option.value).filter(value => ['string', 'number', 'boolean'].includes(typeof value));
    return options.includes(rule.initial)?rule.initial: options[0] ?? '';
  }
  if (rule.type === 'number'){
    const min = Number.isFinite(rule.min)?rule.min: 0,
      max = Number.isFinite(rule.max)?Math.max(min, rule.max): 100,
      raw = Number(rule.initial);
    return Math.max(min, Math.min(max, Number.isFinite(raw)?raw: min));
  }
  return '';
}
function arbitrateSetting(rule, value){
  if (rule.type === 'toggle')return typeof value === 'boolean'?value: defaultSetting(rule);
  if (rule.type === 'select')return (rule.options || []).some(option => option.value === value)?value: defaultSetting(rule);
  if (rule.type === 'number'){
    const min = Number.isFinite(rule.min)?rule.min: 0,
      max = Number.isFinite(rule.max)?Math.max(min, rule.max): 100,
      step = Number.isFinite(rule.step) && rule.step>0?rule.step: 1;
    const n = Number(value);
    if (value === '' || value == null || !Number.isFinite(n))return defaultSetting(rule);
    return Math.max(min, Math.min(max, Math.round((min+Math.round((n-min)/step)*step)*1e8)/1e8));
  }
  return defaultSetting(rule);
}
const defaultConfig = () => ({preset: 'mint-light', accent: presets['mint-light'].accent, duration: 700, text: {}, colors: {}, settings: {}});
function normalizeEffectConfig(id, config = defaultConfig(), effect){
  const preset = Object.hasOwn(presets, config.preset)?config.preset: 'mint-light', theme = presets[preset];
  const cap = capabilities(id), schema = schemaFor(effect);
  const accent = cap.accent && hexColor(config.accent)?hexColor(config.accent): theme.accent;
  const duration = cap.duration?Math.max(200, Math.min(1400, Number(config.duration) || 700)): 700;
  const text = Object.fromEntries(Object.entries(schema.text).map(([key, rule]) => {
    const entered = typeof config.text?.[key] === 'string'?config.text[key]: String(rule.initial ?? '');
    const limit = Math.max(1, Math.min(500, Number(rule.limit) || 120));
    const capped = Array.from(entered).slice(0, limit).join('');
    return [key, rule.optional === true || capped.trim()?capped: Array.from(String(rule.initial ?? '')).slice(0, limit).join('')];
  }));
  const colors = Object.fromEntries(Object.entries(schema.colors).map(([key, rule]) => [key, hexColor(config.colors?.[key]) || colorDefault(rule, {...theme, accent})]));
  const settings = Object.fromEntries(Object.entries(schema.settings).filter(([, rule]) => ['number', 'select', 'toggle'].includes(rule.type)).map(([key, rule]) => [key, arbitrateSetting(rule, config.settings?.[key])]));
  return {preset, accent, duration, text, colors, settings};
}
function safeJSON(value){
  return JSON.stringify(value).split('').map(character => '<>&'.includes(character) || [8232, 8233].includes(character.charCodeAt(0))?String.fromCharCode(92)+'u'+character.charCodeAt(0).toString(16).padStart(4, '0'): character).join('');
}
function luminance(color){
  const rgb = hexColor(color) || '#000000';
  const channels = [1, 3, 5].map(i => parseInt(rgb.slice(i, i+2), 16)/255).map(c => c<=.04045?c/12.92: ((c+.055)/1.055)**2.4);
  return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
}
function contrast(a, b){
  const aa = luminance(a), bb = luminance(b);
  return (Math.max(aa, bb)+.05)/(Math.min(aa, bb)+.05);
}
const blackOrWhite = background => contrast('#000000', background)>=contrast('#FFFFFF', background)?'#000000': '#FFFFFF';
function resolvedContrastTokens(effect, theme, accent, colors){
  const actual = {surface: theme.surface, ink: theme.ink, muted: theme.muted, accent};
  const scene = {};
  for (const [key, rule] of Object.entries(schemaFor(effect).colors)){
    const token = rule.token || '--ml-'+key, value = hexColor(colors[key]);
    if (!/^--[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(token) || !value)continue;
    const role = token.slice(2);
    if (Object.hasOwn(actual, role))actual[role] = value;
    if (['studio-surface', 'ribbon-scene'].includes(role))scene[role] = value;
  }
  const readable = contrast(actual.ink, actual.surface)>=4.5?actual.ink: blackOrWhite(actual.surface);
  const muted = contrast(actual.muted, actual.surface)>=4.5?actual.muted: readable;
  const focus = contrast(actual.accent, actual.surface)>=3?actual.accent: readable;
  const sceneRoles = Object.fromEntries(Object.entries(scene).map(([role, background]) => [role, contrast(actual.ink, background)>=4.5?actual.ink: blackOrWhite(background)]));
  return {
    onAccent: blackOrWhite(actual.accent),
    focus,
    readable,
    muted,
    sceneRoles,
    inkContrast: contrast(actual.ink, actual.surface),
    mutedContrast: contrast(actual.muted, actual.surface)
  };
}
function previewDefaultsPatch(effect, message){
  if (!effect || !message || typeof message !== 'object' || message.type !== 'motion-lab:defaults' || message.version !== 1 || message.effectId !== effect.id)return null;
  const patch = message.patch;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch) || Object.keys(patch).length !== 1 || !Object.hasOwn(patch, 'settings'))return null;
  const input = patch.settings;
  if (!input || typeof input !== 'object' || Array.isArray(input) || !Object.keys(input).length)return null;
  const schema = schemaFor(effect).settings, out = {};
  for (const [key, value] of Object.entries(input)){
    if (!Object.hasOwn(schema, key) || schema[key].persistFromPreview !== true)return null;
    const rule = schema[key];
    if (rule.type === 'number' && (!Number.isFinite(value) || typeof value !== 'number'))return null;
    if (rule.type === 'toggle' && typeof value !== 'boolean')return null;
    if (!['number', 'toggle', 'select'].includes(rule.type) || arbitrateSetting(rule, value) !== value)return null;
    out[key] = value;
  }
  return out;
}
function tokenCSS(effect, colors){
  return Object.entries(schemaFor(effect).colors).map(([key, rule]) => {
    const token = rule.token || '--ml-'+key;
    return /^--[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(token) && hexColor(colors[key])?token+': '+colors[key]+';': '';
  }).join('\n  ');
}
function safeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function createSource(effect, config) {
  const {preset, accent, duration, text, colors, settings} = normalizeEffectConfig(effect.id, config, effect);
  const theme = presets[preset], contrastTokens = resolvedContrastTokens(effect, theme, accent, colors);
  const previewBackground = Object.entries(schemaFor(effect).colors).some(([key, rule]) => (rule.token || '--ml-'+key) === '--base')?'var(--base,var(--surface))': 'var(--surface)';
  // User text stays a JSON string and is assigned only with textContent to
  // known owned hooks. Encoding script-sensitive code points makes closing
  // tags or script delimiters inert even in the standalone HTML file.
  const encodedText = safeJSON(text);
  const runtimeSetup = 'globalThis.motionLabConfig='+safeJSON({text, colors, settings})+';';
  const durable = Object.values(schemaFor(effect).settings).some(rule => rule.persistFromPreview === true);
  const bridgeSetup = durable?'globalThis.motionLabUpdateDefaults=patch=>{if(window.parent!==window)window.parent.postMessage({type:"motion-lab:defaults",version:1,effectId:'+safeJSON(effect.id)+',patch},"*");};': '';
  const textSetup = '(()=>{const values='+encodedText+';document.querySelectorAll("[data-ml-text]").forEach(node=>{const key=node.getAttribute("data-ml-text");if(Object.hasOwn(values,key))node.textContent=values[key];});})();';
  // Fit the complete study to a constrained desktop canvas using layout zoom.
  // Leave compact/touch-sized viewports at full scale and keep natural document
  // scrolling as an accessibility fallback when a study cannot safely fit.
  const fitSetup = '(()=>{const stage=document.querySelector(".stage"),study=stage?.firstElementChild;if(!study||!CSS.supports("zoom","1"))return;let frame=0;function fit(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{study.style.zoom="1";if(innerWidth<540||innerHeight<300)return;const style=getComputedStyle(stage),own=getComputedStyle(study);const available=innerHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-4;const natural=study.getBoundingClientRect().height+parseFloat(own.marginTop||0)+parseFloat(own.marginBottom||0);if(natural>available&&available>0){const ratio=Math.floor(available/natural*100)/100;if(ratio>=.75)study.style.zoom=String(ratio);}});}window.addEventListener("resize",fit,{passive:true});window.addEventListener("load",fit,{once:true});fit();})();';
  // Components are authored source in this collection, not user-submitted markup.
  const geometrySetup = effect.asset === 'blender-glyphs-v1'?'window.__motionLabGlyphKit='+JSON.stringify(glyphKit)+';': '';
  const script = (geometrySetup+String(effect.js || '')).replace(/<\/script/gi, '<\\/script');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${safeText(effect.title)} | Motion Lab</title>
<style>
:root {
  color-scheme: ${theme.scheme};
  --accent: ${accent};
  --ink: ${theme.ink};
  --surface: ${theme.surface};
  --base: ${theme.base||theme.surface};
  --glow: ${theme.glow||theme.surface};
  --focus: ${theme.focus||theme.ink};
  --muted: ${theme.muted};
  --ease: ${theme.ease};
  --duration: ${duration}ms;
  ${tokenCSS(effect,colors)}
  --on-accent: ${contrastTokens.onAccent};
  --focus-ring: ${contrastTokens.focus};
  --readable-ink: ${contrastTokens.readable};
  --readable-muted: ${contrastTokens.muted};
  ${Object.entries(contrastTokens.sceneRoles).map(([role,value])=>'--readable-on-'+role+': '+value+';').join('\n  ')}
  font-family: Arial,Helvetica,sans-serif;
  background: var(--surface); color:var(--readable-ink,var(--ink));
}
*,*::before,*::after { box-sizing:border-box; }
html,body { margin:0; min-height:100%; }
body { overflow-x:hidden; background:var(--surface);color:var(--readable-ink,var(--ink)); }
button,input,select { font:inherit; }
button { cursor:pointer; }
:focus-visible { outline:2px solid var(--focus-ring,var(--focus));outline-offset:3px; }
.stage { position:relative; min-height:100vh; min-height:100dvh; width:100%; display:grid; place-items:center; padding:clamp(8px,1.8vw,16px); overflow:visible; isolation:isolate; background:${previewBackground}; }
${effect.css || ''}
@media (prefers-reduced-motion: reduce) {
  *,*::before,*::after { animation-duration: .01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; scroll-behavior:auto !important; }
}
</style>
</head>
<body>
<main class="stage" aria-label="${safeText(effect.title)}">${effect.html || ''}</main>
<script>${runtimeSetup}
${bridgeSetup}
${textSetup}
${script}
${fitSetup}</script>
</body>
</html>`;
}



export { presets, capabilities, textFieldKeys, schemaFor, hexColor, colorDefault, defaultConfig, normalizeEffectConfig, resolvedContrastTokens, previewDefaultsPatch };
