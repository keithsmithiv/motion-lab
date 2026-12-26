import { effects as interactionEffects } from './components/interactions.mjs';
import { effects as navigationEffects } from './components/navigation.mjs';
import { effects as cinematicEffects } from './components/cinematic.mjs';
import { effects as experienceEffects } from './components/experiences.mjs';
import { effects as dashboardEffects } from './components/dashboard.mjs';
import { effects as calendarEffects } from './components/calendars.mjs';
import { effects as blenderTypographyEffects } from './components/blender-typography.mjs';
import { presets, capabilities, textFieldKeys, schemaFor, hexColor, colorDefault, defaultConfig, normalizeEffectConfig, resolvedContrastTokens, previewDefaultsPatch, createSource } from './components/source.mjs';
export { createSource };


// One canonical collection: source paths identify the original descriptor modules.
const effectGroups = [
  ['components/interactions.mjs', interactionEffects],
  ['components/navigation.mjs', navigationEffects],
  ['components/cinematic.mjs', cinematicEffects],
  ['components/experiences.mjs', experienceEffects],
  ['components/blender-typography.mjs', blenderTypographyEffects],
  ['components/dashboard.mjs', dashboardEffects],
  ['components/calendars.mjs', calendarEffects],
];
const effects = effectGroups.flatMap(([, entries]) => entries);
const byId = new Map(effects.map(effect => [effect.id, effect]));
const pathById = new Map(effectGroups.flatMap(([path, entries]) => entries.map(e => [e.id, path])));
for (const id of ['ceramic-knot', 'silk-ribbon', 'helix-loop']) pathById.set(id, 'components/sculpture.mjs');
const $ = selector => document.querySelector(selector);
const elements = Object.fromEntries([
  'prompt',
  'theme-toggle',
  'search',
  'categories',
  'effect-list',
  'list-count',
  'total-count',
  'effect-title',
  'effect-kicker',
  'effect-description',
  'preset',
  'accent',
  'accent-value',
  'duration',
  'duration-value',
  'viewport',
  'desktop',
  'mobile',
  'canvas-size',
  'restart',
  'copy',
  'download',
  'feedback',
  'catalog-heading',
  'add-effect',
  'reset-effect',
  'selected-list',
  'selection-count',
  'clear-effects',
  'nav-count',
  'studio-count',
  'project-type',
  'project-brief',
  'target',
  'download-prompt',
  'prompt-text',
  'palette-label',
  'settings-note',
  'explore-more-effects',
  'brand-select',
  'dashboard-note',
  'typography-fields',
  'text-line1',
  'text-line2',
  'text-line3',
  'text-word',
  'text-group-line1',
  'text-group-line2',
  'text-group-line3',
  'text-group-word',
  'feedback-message',
  'feedback-view',
  'feedback-dismiss',
  'to-build',
  'use-collection-mobile',
  'mobile-saved-count',
  'brief-ready',
  'copy-result',
  'project-mode',
  'mode-hint',
  'new-project-type',
  'new-project-target',
  'project-brief-label',
  'hero-count',
  'keep-palette',
  'restore-palettes',
  'palette-carry-status',
].map(key => [key, $('#' + key)]));
function normalizedConfig(id, config){return normalizeEffectConfig(id, config, byId.get(id));}
const selection = new Map();
const state = {category: 'All', current: 'toggle-squash', phone: false, ...defaultConfig()};
const sharedPalette = {enabled: false, preset: defaultConfig().preset, accent: defaultConfig().accent};
let activeFrame = null;
let activeSource = '';
let renderTimer = null;
let feedbackTimer = null;
let feedbackTrigger = null;

const categoryInfo = {
  All: ['All effects', 'The complete collection', '<circle cx="21" cy="21" r="13"/><path d="M21 4v34M4 21h34"/><circle cx="21" cy="21" r="5" fill="currentColor"/>'],
  Interaction: ['Interactions', 'Buttons, toggles, feedback', '<rect x="5" y="11" width="32" height="20" rx="10"/><circle cx="27" cy="21" r="7" fill="currentColor"/><path d="M4 8l-2-3M38 34l2 3"/>'],
  Navigation: ['Navigation', 'Menus, tabs, orientation', '<rect x="5" y="8" width="32" height="26" rx="5"/><path d="M5 17h32M12 24h8M12 29h14"/><circle cx="29" cy="12.5" r="2" fill="currentColor"/>'],
  'Cinematic 3D': ['Cinematic 3D', 'Sculpture, depth, light', '<ellipse cx="21" cy="21" rx="10" ry="16" transform="rotate(-40 21 21)"/><ellipse cx="21" cy="21" rx="16" ry="7" transform="rotate(-40 21 21)"/><path d="M17 17l5-5 6 5v9l-6 5-5-5z" fill="currentColor"/>'],
  'Page Transitions': ['Page transitions', 'Fluid scene changes', '<rect x="5" y="6" width="23" height="27" rx="3"/><rect x="15" y="11" width="22" height="27" rx="3" fill="none"/><path d="M11 21h20m-6-6 6 6-6 6"/>'],
  Storytelling: ['Storytelling', 'Scroll-driven journeys', '<path d="M5 37C7 22 35 22 35 10S14 2 10 12 17 28 21 20"/><circle cx="5" cy="37" r="3" fill="currentColor"/><circle cx="35" cy="10" r="3" fill="currentColor"/>'],
  Typography: ['Typography', 'Letters in motion, Blender 3D', '<path d="M7 34L18 6h6l11 28M12 25h19M2 35h12m14 0h12"/><path d="M5 9l4-4m25 4-4-4"/>'],
  'Interface Systems': ['Interface systems', 'Cards, flow, spatial UI', '<rect x="5" y="6" width="22" height="13" rx="3"/><rect x="15" y="24" width="22" height="13" rx="3"/><path d="M16 19v5M8 32h4M30 13h8"/>'],
  Dashboards: ['Dashboards', 'Interactive data stories', '<rect x="5" y="6" width="32" height="31" rx="4"/><path d="M9 31h24M13 29V23h5v6m3 0V17h5v12m3 0V12h4v17"/>'],
  'Timers & Focus': ['Timers & Focus', 'Countdowns, focus, breathing', '<circle cx="21" cy="23" r="14"/><path d="M21 9V4m-5 0h10m-5 9v10l7 4M32 12l4-4"/><circle cx="21" cy="23" r="2" fill="currentColor"/>'],
  Calendars: ['Calendars', 'Interactive month and week views', '<rect x="5" y="10" width="32" height="27" rx="4"/><path d="M5 19h32M13 5v10M29 5v10M14 25h3m8 0h3m-14 6h3m8 0h3"/>'],
};
// Trusted collection-owned vector illustrations; user inputs are always text, never HTML.
function categoryIcon(category) {
  const span = document.createElement('span');
  span.className = 'category-art';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = '<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+categoryInfo[category][2]+'</svg>';
  return span;
}
function visibleEffects() {
  const term = elements.search.value.trim().toLowerCase();
  return effects.filter(e => (state.category === 'All' || e.category === state.category) && [e.title, e.description, e.category, e.id].join(' ').toLowerCase().includes(term));
}
function renderCategories(){
  elements.categories.replaceChildren(...Object.keys(categoryInfo).map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'category';
    button.dataset.category = category;
    const count = category === 'All'?effects.length: effects.filter(e => e.category === category).length;
    const copy = document.createElement('span');
    copy.className = 'category-copy';
    const title = document.createElement('strong');
    title.textContent = categoryInfo[category][0];
    const note = document.createElement('small');
    note.textContent = categoryInfo[category][1];
    copy.append(title, note);
    const badge = document.createElement('span');
    badge.className = 'category-count';
    badge.textContent = String(count).padStart(2, '0');
    badge.setAttribute('aria-label', count+' effects');
    button.append(categoryIcon(category), copy, badge);
    button.setAttribute('aria-pressed', String(category === state.category));
    button.addEventListener('click', () => {
      state.category = category;
      elements.search.value = '';
      updateCategoryState();
      applyFilter();
    });
    return button;
  }));
}
function updateCategoryState(){
  for (const item of elements.categories.children) item.setAttribute('aria-pressed', String(item.dataset.category === state.category));
  elements['catalog-heading'].textContent = categoryInfo[state.category][0];
}
function makeEffectButton(effect){
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'effect-button';
  button.dataset.effect = effect.id;
  button.setAttribute('aria-pressed', String(state.current === effect.id));
  const index = document.createElement('span');
  index.className = 'index';
  index.textContent = String(effects.indexOf(effect)+1).padStart(2, '0');
  const content = document.createElement('span');
  const title = document.createElement('span');
  title.className = 'effect-name';
  title.textContent = effect.title;
  const category = document.createElement('span');
  category.className = 'effect-category';
  category.textContent = categoryInfo[effect.category][0];
  content.append(title, category);
  const saved = document.createElement('span');
  saved.className = 'saved-indicator';
  saved.textContent = selection.has(effect.id)?'✓ Saved': '';
  content.append(saved);
  const arrow = document.createElement('span');
  arrow.className = 'arrow';
  arrow.textContent = '›';
  arrow.setAttribute('aria-hidden', 'true');
  button.append(index, content, arrow);
  button.addEventListener('click', () => {
    selectEffect(effect.id);
    if (isCompactWorkspace())setWorkspaceTab('preview', true);
  });
  return button;
}
function renderList(items){
  elements['list-count'].textContent = items.length+' / '+effects.length;
  if (items.length) elements['effect-list'].replaceChildren(...items.map(makeEffectButton));
  else {
    const message = document.createElement('p');
    message.className = 'no-results';
    message.textContent = 'No matching effects. Try different words or choose another collection.';
    elements['effect-list'].replaceChildren(message);
  }
}
function hideFeedback(restore = false){
  clearTimeout(feedbackTimer);
  elements.feedback.dataset.visible = 'false';
  elements['feedback-message'].textContent = '';
  elements['feedback-view'].hidden = true;
  elements['feedback-dismiss'].hidden = true;
  if (restore && feedbackTrigger?.isConnected !== false)feedbackTrigger?.focus({preventScroll: true});
  feedbackTrigger = null;
}
function feedback(message, viewCollection = false){
  clearTimeout(feedbackTimer);
  feedbackTrigger = document.activeElement;
  elements.feedback.dataset.visible = 'true';
  elements['feedback-message'].textContent = message;
  elements['feedback-view'].hidden = !viewCollection;
  elements['feedback-dismiss'].hidden = false;
  // Save confirmation stays available until acted on, dismissed, or superseded.
  // Ordinary notifications can expire, except while their button has focus.
  if (!viewCollection){
    const expire = () => {
      if (document.activeElement === elements['feedback-dismiss'])feedbackTimer = setTimeout(expire, 2000); else hideFeedback();
    };
    feedbackTimer = setTimeout(expire, 4000);
  }
}
elements['feedback-dismiss'].addEventListener('click', () => hideFeedback(true));
function openCollection(event){
  event.preventDefault();
  hideFeedback();
  $('#build-title').focus({preventScroll: true});
  $('#build-title').scrollIntoView({block: 'start'});
}
for (const id of ['feedback-view', 'to-build', 'use-collection-mobile'])elements[id].addEventListener('click', openCollection);
function snapshot(id = state.current, config = state){
  const normalized = normalizedConfig(id, config), cap = capabilities(id);
  const saved = {preset: normalized.preset};
  if (cap.accent)saved.accent = normalized.accent;
  if (cap.duration)saved.duration = normalized.duration;
  if (Object.keys(normalized.text).length)saved.text = {...normalized.text};
  if (Object.keys(normalized.colors).length)saved.colors = {...normalized.colors};
  if (Object.keys(normalized.settings).length)saved.settings = {...normalized.settings};
  return saved;
}
function renderPreview(){
  clearTimeout(renderTimer);
  renderTimer = null;
  const effect = byId.get(state.current);
  if (!effect)return;
  activeSource = createSource(effect, state);
  if (activeFrame) activeFrame.remove();
  activeFrame = document.createElement('iframe');
  activeFrame.title = effect.title+' interactive preview';
  activeFrame.setAttribute('sandbox', 'allow-scripts');
  activeFrame.referrerPolicy = 'no-referrer';
  activeFrame.srcdoc = activeSource;
  elements.viewport.replaceChildren(activeFrame);
}
export function receiveDefaultsMessage(event){
  if (!activeFrame || !activeFrame.contentWindow || event.source !== activeFrame.contentWindow || renderTimer)return false;
  const effect = byId.get(state.current), patch = previewDefaultsPatch(effect, event.data);
  if (!patch)return false;
  state.settings = {...state.settings, ...patch};
  updateSettingsControls();
  if (selection.has(state.current)){
    selection.set(state.current, snapshot());
    renderSelection();
  }
  // The preview already applied this deliberate user control change. Keep its
  // current interaction running, but regenerate the future export from defaults.
  activeSource = createSource(effect, state);
  return true;
}
if (typeof window !== 'undefined')window.addEventListener('message', receiveDefaultsMessage);
function previewDefaults(){
  return sharedPalette.enabled?{...defaultConfig(), preset: sharedPalette.preset, accent: sharedPalette.accent}: defaultConfig();
}
function updateSharedPaletteControls(){
  const saved = selection.has(state.current);
  const control = elements['keep-palette'];
  control.setAttribute('aria-checked', String(sharedPalette.enabled));
  control.disabled = !sharedPalette.enabled && !byId.has(state.current);
  elements['palette-carry-status'].textContent = sharedPalette.enabled?(saved?'On · this effect keeps saved colors.': 'On · colors carry to unsaved previews.'): 'Off · each new preview starts fresh.';
}
function rememberSharedPalette(){
  if (!sharedPalette.enabled || selection.has(state.current))return;
  sharedPalette.preset = state.preset;
  if (capabilities(state.current).accent)sharedPalette.accent = state.accent;
  else sharedPalette.accent = presets[state.preset].accent;
}
let advancedEffect;
const advancedInputs = new Map();
function renderAdvancedControls(){
  const effect = byId.get(state.current), schema = schemaFor(effect);
  const sections = [['text', 'advanced-copy', 'advanced-copy-fields', Object.entries(schema.text).filter(([key]) => !textFieldKeys.includes(key))], ['colors', 'advanced-colors', 'advanced-color-fields', Object.entries(schema.colors)], ['settings', 'advanced-behavior', 'advanced-behavior-fields', Object.entries(schema.settings).filter(([, r]) => ['number', 'select', 'toggle'].includes(r.type))]];
  if (advancedEffect !== state.current){
    advancedEffect = state.current;
    advancedInputs.clear();
    for (const [kind, id, fields, entries] of sections){
      const section = $('#'+id), container = $('#'+fields);
      section.hidden = !entries.length;
      section.open = false;
      container.replaceChildren();
      for (const [key, rule] of entries){
        const row = document.createElement('div');
        row.className = 'advanced-field';
        row.dataset.customField = kind+':'+key;
        const label = document.createElement('label');
        label.textContent = String(rule.label || key);
        const field = document.createElement(kind === 'settings' && rule.type === 'select'?'select': 'input');
        field.id = 'advanced-'+kind+'-'+key;
        label.setAttribute('for', field.id);
        if (rule.group){
          const group = document.createElement('small');
          group.className = 'advanced-group';
          group.textContent = String(rule.group);
          row.append(group);
        }
        if (kind === 'text'){
          field.type = 'text';
          field.maxLength = Math.max(1, Math.min(500, Number(rule.limit) || 120));
          field.setAttribute('autocomplete', 'off');
        }
        else if (kind === 'colors')field.type = 'color';
        else if (rule.type === 'toggle')field.type = 'checkbox';
        else if (rule.type === 'number'){
          field.type = 'number';
          field.min = Number.isFinite(rule.min)?rule.min: 0;
          field.max = Number.isFinite(rule.max)?Math.max(Number(field.min), rule.max): 100;
          field.step = Number.isFinite(rule.step) && rule.step>0?rule.step: 1;
        }
        else for (const [index, option] of (rule.options || []).entries()){
          const node = document.createElement('option');
          node.value = String(index);
          node.textContent = String(option.label ?? option.value);
          field.append(node);
        }
        field.addEventListener(kind === 'text' || kind === 'colors'?'input': 'change', () => {
          let value = field.value;
          if (kind === 'settings' && rule.type === 'toggle')value = field.checked;
          if (kind === 'settings' && rule.type === 'select')value = rule.options?.[Number(field.value)]?.value;
          state[kind] = {...state[kind], [key]: value};
          applySettings(true);
        });
        if (kind === 'text')field.addEventListener('blur', () => {field.value = state.text[key] ?? '';});
        row.append(label, field);
        container.append(row);
        advancedInputs.set(kind+':'+key, {kind, key, rule, field});
      }
    }
  }
  for (const {kind, key, rule, field} of advancedInputs.values()){
    const value = state[kind]?.[key];
    if (kind === 'settings' && rule.type === 'toggle')field.checked = Boolean(value);
    else if (kind === 'settings' && rule.type === 'select')field.value = String((rule.options || []).findIndex(option => option.value === value));
    else if (!(kind === 'text' && document.activeElement === field && !String(field.value).trim()) && String(field.value) !== String(value))field.value = String(value ?? '');
  }
}
function updateSettingsControls(){
  const cap = capabilities(state.current), available = byId.has(state.current);
  Object.assign(state, normalizedConfig(state.current, state));
  elements.preset.value = state.preset;
  elements.preset.disabled = !available;
  elements.accent.value = state.accent;
  elements.accent.disabled = !available || !cap.accent;
  elements['accent-value'].textContent = cap.accent?state.accent: 'Original';
  elements.duration.value = String(state.duration);
  elements.duration.disabled = !available || !cap.duration;
  elements['duration-value'].textContent = cap.duration?state.duration+' ms': 'Original';
  elements['palette-label'].textContent = cap.canvasOnly?'Canvas palette': 'Color palette';
  const schema = schemaFor(byId.get(state.current)).text;
  const legacy = textFieldKeys.some(key => Object.hasOwn(schema, key));
  $('#glyph-note').hidden = byId.get(state.current)?.asset !== 'blender-glyphs-v1';
  elements['typography-fields'].hidden = !legacy;
  $('#panel-customize').classList.toggle('has-text', legacy);
  for (const key of textFieldKeys){
    const enabled = !!schema?.[key], input = elements['text-'+key];
    elements['text-group-'+key].hidden = !enabled;
    input.disabled = !enabled;
    const next = enabled?state.text[key]: '';
    if (!(enabled && document.activeElement === input && !String(input.value).trim()) && input.value !== next)input.value = next;
  }

  elements['settings-note'].textContent = available?[
    selection.has(state.current)?(sharedPalette.enabled?'Edits update only this saved effect.': 'Changes update your saved effect automatically.'): 'Not saved yet. Add to my collection to use these settings.',
    cap.canvasOnly?'Canvas colors change; artwork keeps its design.': '',
    !cap.duration?(byId.get(state.current)?.category === 'Timers & Focus'?'This effect uses its own controls for timing.': 'This effect uses its original timing.'): '',
    !cap.accent?'Its accent is part of the original design.': '',
  ].filter(Boolean).join(' '): 'Choose an effect to see its available settings.';
  updateSharedPaletteControls();
  const contrastStatus = resolvedContrastTokens(byId.get(state.current), presets[state.preset], state.accent, state.colors);
  $('#contrast-note').hidden = !available || (contrastStatus.inkContrast>=4.5 && contrastStatus.mutedContrast>=4.5);
  renderAdvancedControls();
}
function applySettings(debounce = false){
  updateSettingsControls();
  clearTimeout(renderTimer);
  renderTimer = null;
  if (!state.current)return;
  // A saved effect's configuration follows the live customization controls.
  if (selection.has(state.current)){
    selection.set(state.current, snapshot());
    renderSelection();
  }
  if (debounce) renderTimer = setTimeout(renderPreview, 180); else renderPreview();
}
function updateCurrentButton(){
  const saved = selection.has(state.current);
  elements['add-effect'].textContent = saved?'✓ Saved · Remove': '＋ Add to my collection';
  elements['add-effect'].setAttribute('aria-pressed', String(saved));
}
function selectEffect(id){
  const previous = state.current;
  state.current = id;
  if (id !== previous) Object.assign(state, normalizedConfig(id, selection.get(id) || previewDefaults()));
  updateSettingsControls();
  for (const item of elements['effect-list'].querySelectorAll('.effect-button')) item.setAttribute('aria-pressed', String(item.dataset.effect === id));
  const effect = byId.get(id);
  elements['dashboard-note'].hidden = effect?.category !== 'Dashboards';
  [elements.copy, elements.download, elements.restart, elements['add-effect'], elements['reset-effect']].forEach(b => b.disabled = !effect);
  updateCurrentButton();
  if (!effect){
    clearTimeout(renderTimer);
    renderTimer = null;
    if (activeFrame)activeFrame.remove();
    activeFrame = null;
    activeSource = '';
    elements['effect-kicker'].textContent = 'NO MATCHING EFFECTS';
    elements['effect-title'].textContent = 'No results';
    elements['effect-description'].textContent = 'Clear the search or choose another collection.';
    const empty = document.createElement('div');
    empty.className = 'empty-preview';
    empty.textContent = 'No effects to preview.';
    elements.viewport.replaceChildren(empty);
    return;
  }
  elements['effect-kicker'].textContent = '02 / '+categoryInfo[effect.category][0].toUpperCase();
  elements['effect-title'].textContent = effect.title;
  elements['effect-description'].textContent = effect.description;
  renderPreview();
}
function applyFilter(){
  const items = visibleEffects();
  const previous = state.current;
  const next = items.some(e => e.id === previous)?previous: items[0]?.id;
  renderList(items);
  if (next !== previous || !activeFrame)selectEffect(next); else for (const button of elements['effect-list'].querySelectorAll('.effect-button'))button.setAttribute('aria-pressed', String(button.dataset.effect === next));
}
function setViewport(phone){
  state.phone = phone;
  elements.viewport.classList.toggle('phone', phone);
  elements.mobile.setAttribute('aria-pressed', String(phone));
  elements.desktop.setAttribute('aria-pressed', String(!phone));
  elements['canvas-size'].textContent = phone?'PHONE VIEW / 390 PX MAX': 'RESPONSIVE CANVAS';
}
function sourceSettingsLine(id, config, compact = true){
  const cap = capabilities(id);
  const baseline = normalizedConfig(id, {preset: config.preset, accent: config.accent, duration: config.duration});
  const changed = (kind, key, value) => !compact || value !== baseline[kind]?.[key];
  return [
    config.preset+(cap.canvasOnly?' canvas palette (original artwork)': ' palette'),
    cap.accent?config.accent: 'original accent',
    cap.duration?config.duration+' ms': 'original timing',
    ...Object.entries(config.text || {}).filter(([key, value]) => changed('text', key, value)).map(([key, value]) => key+': '+JSON.stringify(value)),
    ...Object.entries(config.colors || {}).filter(([key, value]) => changed('colors', key, value)).map(([key, value]) => 'color '+key+': '+value),
    ...Object.entries(config.settings || {}).filter(([key, value]) => changed('settings', key, value)).map(([key, value]) => 'setting '+key+': '+JSON.stringify(value)),
  ].join(' · ');
}
function createInstructions(chosen = selection, project = {
  mode: elements['project-mode'].value,
  type: elements['project-type'].value,
  brief: elements['project-brief'].value,
  target: elements.target.value
}){
  if (!chosen.size)return '';
  const items = [...chosen].map(([id, config], index) => {
    const effect = byId.get(id);
    return (index+1)+'. '+effect.title+' (ID: '+id+') | '+pathById.get(id)+' | '+sourceSettingsLine(id, config, project.mode !== 'new')+'.';
  });
  if (project.mode !== 'new'){
    return [
      'Add '+(chosen.size === 1?'this Motion Lab effect': 'these Motion Lab effects')+' to my existing project:',
      ...items,
      project.brief.trim()?'Context: '+project.brief.trim(): '',
      'Read the actual source at the listed paths in the extracted Motion Lab folder. Use source defaults except listed overrides. If you do not have actual file access, ask me for the folder. Adapt the effect to my existing design and stack; avoid unrelated changes. Test desktop, mobile, keyboard and reduced motion. Scope DOM/CSS/IDs per instance; do not concatenate standalone pages. Show me a working local preview. Do not publish without my approval.',
    ].filter(Boolean).join('\n');
  }
  return [
    'I am building '+project.type+' using Motion Lab.',
    'Project idea (user-provided context): '+(project.brief.trim() || 'Ask me about my audience, brand, content and intended experience before implementing.'),
    'Target: '+project.target+'.',
    '',
    'FIRST: Check that you have actual file access to the extracted Motion Lab repository. If you cannot find it, ask me for its local folder. This text does not contain the component source or grant you access.',
    'Read START-HERE.md, consult README.md and relevant skill guidance only as needed, then adapt the actual HTML, CSS and JavaScript at these exact repository-relative paths:',
    '',
    ...items,
    '',
    'Use the examples as reusable ingredients, not a whole-site template. Build an original design around my own brand, truthful content and project requirements. The settings describe available controls, not temporary interactions. Original timing or original accent means that setting is not adjustable in the gallery.',
    'Preserve accessible semantics, keyboard and touch, reduced-motion alternatives, responsive sizing and meaningful loading, empty and failure states. Use only necessary dependencies, lazy-load heavy assets and never imply demo data is real. For multiple instances, scope DOM/CSS/IDs and runtime per instance or use independent sandboxed frames; never concatenate complete standalone HTML files.',
    'Work in my project, not inside Motion Lab source files. Show a working local preview and verify rendering, controls, mobile layout and performance. Do not publish or make external changes without my approval.',
  ].join('\n');
}
function updateProjectMode(){
  const fresh = elements['project-mode'].value === 'new';
  elements['new-project-type'].hidden = !fresh;
  elements['new-project-target'].hidden = !fresh;
  elements['mode-hint'].textContent = fresh?'A broader design brief for a new website or app, using the effects you saved.': 'A short, focused request to add your selected effects to a project you already have.';
  elements['project-brief-label'].textContent = fresh?'Describe your idea': 'Where should the effects go?';
  elements['project-brief'].placeholder = fresh?'Example: A premium architectural studio portfolio, with elegant typography and a light, warm palette.': 'Example: Add this to the contact section of my portfolio.';
}
function refreshPrompt(){
  const next = createInstructions();
  if (elements['prompt-text'].value !== next){
    elements['copy-result'].hidden = true;
    elements['copy-result'].textContent = '';
    elements.prompt.textContent = 'Copy my AI instructions ↗';
  }
  elements['prompt-text'].value = next;
  elements['brief-ready'].textContent = selection.size?'Ready: your instructions below update automatically as you edit.': 'Save an effect to generate your instructions automatically.';
  elements.prompt.disabled = !selection.size;
  elements['download-prompt'].disabled = !selection.size;
  elements['clear-effects'].disabled = !selection.size;
}
function makeSelectedItem(id, config){
  const item = document.createElement('div');
  item.className = 'selected-item';
  item.dataset.selectedEffect = id;
  const copy = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = byId.get(id).title;
  const details = document.createElement('small');
  details.textContent = categoryInfo[byId.get(id).category][0]+' · '+sourceSettingsLine(id, config);
  copy.append(title, details);
  const actions = document.createElement('div');
  actions.className = 'saved-actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'action neutral';
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', 'Edit '+byId.get(id).title);
  edit.addEventListener('click', () => {
    state.category = byId.get(id).category;
    elements.search.value = '';
    updateCategoryState();
    renderList(visibleEffects());
    selectEffect(id);
    Object.assign(state, normalizedConfig(id, selection.get(id)));
    applySettings();
    setWorkspaceTab('customize');
    $('#gallery-title').scrollIntoView?.({block: 'start'});
    elements['add-effect'].focus({preventScroll: true});
  });
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'action neutral';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', 'Remove '+byId.get(id).title);
  remove.addEventListener('click', () => {
    selection.delete(id);
    renderSelection();
    renderList(visibleEffects());
    updateCurrentButton();
    updateSettingsControls();
    feedback(byId.get(id).title+' removed.');
    (selection.size?elements['clear-effects']: elements['explore-more-effects']).focus({preventScroll: true});
  });
  actions.append(edit, remove);
  item.append(copy, actions);
  return item;
}
function renderSelection(){
  const n = selection.size;
  elements['nav-count'].textContent = String(n);
  elements['studio-count'].textContent = n+' effect'+(n === 1?'': 's');
  elements['selection-count'].textContent = n+' effect'+(n === 1?'': 's')+' chosen';
  elements['to-build'].hidden = !n;
  elements['use-collection-mobile'].hidden = !n;
  elements['mobile-saved-count'].textContent = '('+n+')';
  if (n)elements['selected-list'].replaceChildren(...[...selection].map(([id, config]) => makeSelectedItem(id, config)));
  else{
    const empty = document.createElement('div');
    empty.className = 'empty-selection';
    const title = document.createElement('strong');
    title.textContent = 'No effects saved yet.';
    const copy = document.createElement('span');
    copy.textContent = 'Explore the collection, choose an effect and click “Add to my collection”.';
    empty.append(title, copy);
    elements['selected-list'].replaceChildren(empty);
  }
  refreshPrompt();
}
async function copyText(text, control, label, backup){
  try{
    await navigator.clipboard.writeText(text);
    feedback(label);
    return true;
  }
  catch{
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    document.body.append(field);
    field.select();
    let ok = false;
    try{
      ok = document.execCommand('copy');
    }catch{}
    field.remove();
    control.focus({preventScroll: true});
    feedback(ok?label: backup);
    return ok;
  }
}
function downloadText(content, filename, type){
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const recipes = {
  identity: ['ceramic-knot', 'architectural-tunnel', 'ribbon-story', 'threshold-curtain', 'focus-cards', 'liquid-contact'],
  product: ['silk-ribbon', 'kinetic-watch', 'focus-cards', 'liquid-contact'],
  systems: ['editorial-float', 'request-lifecycle', 'dashboard-release-rail', 'dashboard-vital-signs'],
};
elements['total-count'].textContent = String(effects.length); elements['hero-count'].textContent = String(effects.length);
renderCategories(); updateCategoryState(); updateSettingsControls(); applyFilter(); renderSelection();
elements.search.addEventListener('input', applyFilter);
elements.preset.addEventListener('change', () => {
  const old = {...presets[state.preset], accent: state.accent};
  for (const [key, rule] of Object.entries(schemaFor(byId.get(state.current)).colors)){
    if (state.colors[key] === colorDefault(rule, old))delete state.colors[key];
  }
  state.preset = elements.preset.value;
  state.accent = presets[state.preset].accent;
  rememberSharedPalette();
  applySettings();
});
elements.accent.addEventListener('input', () => {
  if (!capabilities(state.current).accent)return;
  const old = {...presets[state.preset], accent: state.accent};
  for (const [key, rule] of Object.entries(schemaFor(byId.get(state.current)).colors)){
    if (rule.initial === 'accent' && state.colors[key] === colorDefault(rule, old))delete state.colors[key];
  }
  state.accent = elements.accent.value.toUpperCase();
  rememberSharedPalette();
  applySettings(true);
});
elements['keep-palette'].addEventListener('click', () => {
  if (!sharedPalette.enabled && !byId.has(state.current))return;
  sharedPalette.enabled = !sharedPalette.enabled;
  if (sharedPalette.enabled){
    sharedPalette.preset = state.preset;
    sharedPalette.accent = capabilities(state.current).accent?state.accent: presets[state.preset].accent;
  }
  updateSettingsControls();
});
elements['restore-palettes'].addEventListener('click', () => {
  sharedPalette.enabled = false;
  sharedPalette.preset = defaultConfig().preset;
  sharedPalette.accent = defaultConfig().accent;
  if (byId.has(state.current) && !selection.has(state.current)){
    state.preset = sharedPalette.preset;
    state.accent = sharedPalette.accent;
    state.colors = {};
    applySettings();
  }else updateSettingsControls();
  feedback('Original preview palettes restored. Saved effects are unchanged.');
});
elements.duration.addEventListener('input', () => {
  if (!capabilities(state.current).duration)return;
  state.duration = Number(elements.duration.value);
  applySettings(true);
});
for (const key of textFieldKeys)elements['text-'+key].addEventListener('input', () => {
  if (!schemaFor(byId.get(state.current)).text?.[key])return;
  state.text = {...state.text, [key]: elements['text-'+key].value};
  applySettings(true);
});
for (const key of textFieldKeys)elements['text-'+key].addEventListener('blur', () => {
  elements['text-'+key].value = state.text[key] ?? '';
});
elements.mobile.addEventListener('click', () => setViewport(true)); elements.desktop.addEventListener('click', () => setViewport(false));
elements.restart.addEventListener('click', () => {
  renderPreview();
  feedback('Preview restarted.');
});
elements['reset-effect'].addEventListener('click', () => {
  Object.assign(state, defaultConfig());
  rememberSharedPalette();
  applySettings();
  feedback('Default settings restored.');
});
elements.copy.addEventListener('click', async() => {
  if (!state.current)return;
  if (renderTimer)renderPreview();
  await copyText(activeSource, elements.copy, 'Effect HTML copied.', 'Clipboard unavailable. Use Download effect.');
});
elements.download.addEventListener('click', () => {
  if (!state.current)return;
  if (renderTimer)renderPreview();
  downloadText(activeSource, 'motion-lab-'+state.current+'.html', 'text/html;charset=utf-8');
  feedback('Effect HTML downloaded.');
});
elements['add-effect'].addEventListener('click', () => {
  if (!state.current)return;
  const title = byId.get(state.current).title;
  if (selection.has(state.current)){
    selection.delete(state.current);
    feedback('Removed from my collection: '+title+'.');
  }
  else{
    selection.set(state.current, snapshot());
    feedback('Saved to my collection: '+title, true);
  }
  renderSelection();
  renderList(visibleEffects());
  updateCurrentButton();
  updateSettingsControls();
});
elements['clear-effects'].addEventListener('click', () => {
  selection.clear();
  renderSelection();
  renderList(visibleEffects());
  updateCurrentButton();
  updateSettingsControls();
  feedback('Collection cleared.');
  elements['explore-more-effects'].focus({preventScroll: true});
});
updateProjectMode();
elements['project-mode'].addEventListener('change', () => {
  updateProjectMode();
  refreshPrompt();
});
for (const id of ['project-type', 'project-brief', 'target'])elements[id].addEventListener('input', refreshPrompt);
elements.prompt.addEventListener('click', async() => {
  if (!selection.size)return;
  const brief = createInstructions(),
    ok = await copyText(brief, elements.prompt, 'AI instructions copied. Continue with Step 3.', 'Clipboard unavailable. Download or copy the instructions manually.');
  if (brief !== createInstructions())return; // Do not mark a newer brief as copied.
  elements['copy-result'].hidden = false;
  elements['copy-result'].textContent = ok?'✓ Copied. Next: open your own project in Codex or Claude Code, give it access to your extracted Motion Lab folder, and paste the instructions.': 'Copy unavailable. Select the instructions above or use Download instructions. Then follow Step 3.';
  elements.prompt.textContent = ok?'✓ Copied · Copy again': 'Copy my AI instructions ↗';
});
elements['download-prompt'].addEventListener('click', () => {
  if (selection.size){
    downloadText(createInstructions(), 'motion-lab-ai-instructions.txt', 'text/plain;charset=utf-8');
    feedback('AI instructions downloaded.');
  }
});
for (const button of document.querySelectorAll('.recipe'))button.addEventListener('click', () => {
  const list = recipes[button.dataset.recipe] || [];
  for (const id of list)if (!selection.has(id))selection.set(id, id === state.current?snapshot(): snapshot(id, defaultConfig()));
  renderSelection();
  renderList(visibleEffects());
  updateCurrentButton();
  updateSettingsControls();
  feedback('Recipe added. Use your collection when ready.', true);
});
// Responsive tab state is independent of selected effect, settings and saved collection.
// All three panels stay visible on wide desktops. No iframe is re-created when changing tabs.
const workspaceTabs = ['explore', 'preview', 'customize'];
const workspacePanels = {explore: 'panel-explore', preview: 'studio', customize: 'panel-customize'};
function isCompactWorkspace(){
  return typeof matchMedia === 'function' && matchMedia('(max-width: 1000px)').matches;
}
function setWorkspaceTab(tab, focus = false){
  if (!workspaceTabs.includes(tab))return;
  document.body.dataset.workspaceTab = tab;
  for (const name of workspaceTabs){
    const button = $('#tab-'+name), panel = $('#'+workspacePanels[name]);
    const selected = name === tab, compact = isCompactWorkspace();
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected?0: -1;
    if (compact){
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', 'tab-'+name);
      panel.setAttribute('aria-hidden', String(!selected));
    }
    else{
      panel.removeAttribute('role');
      panel.removeAttribute('aria-hidden');
      if (name === 'explore')panel.setAttribute('aria-labelledby', 'catalog-heading'); else if (name === 'preview')panel.setAttribute('aria-labelledby', 'effect-title'); else panel.removeAttribute('aria-labelledby');
    }
  }
  if (focus && isCompactWorkspace()){
    // A compact panel can have a different height from its previous panel.
    // Scroll its shared tab header back into view; focus must not re-scroll it.
    const tabs = $('#workspace-tabs');
    $('#tab-'+tab).focus({preventScroll: true});
    tabs.scrollIntoView({block: 'start', inline: 'nearest', behavior: 'instant'});
  }
}
for (const name of workspaceTabs){
  const tab = $('#tab-'+name);
  tab.addEventListener('click', () => setWorkspaceTab(name, true));
  tab.addEventListener('keydown', event => {
    const index = workspaceTabs.indexOf(name);
    let next;
    if (event.key === 'ArrowRight')next = workspaceTabs[(index+1)%3];
    else if (event.key === 'ArrowLeft')next = workspaceTabs[(index+2)%3];
    else if (event.key === 'Home')next = workspaceTabs[0];
    else if (event.key === 'End')next = workspaceTabs[2];
    if (next){
      event.preventDefault();
      setWorkspaceTab(next, true);
    }
  });
}
$('#show-preview').addEventListener('click', () => setWorkspaceTab('preview', true));
$('#show-customize').addEventListener('click', () => setWorkspaceTab('customize', true));
$('#back-preview').addEventListener('click', () => setWorkspaceTab('preview', true));
if (typeof matchMedia === 'function')matchMedia('(max-width: 1000px)').addEventListener('change', () => setWorkspaceTab(document.body.dataset.workspaceTab || 'explore'));
setWorkspaceTab('explore');
for (const link of document.querySelectorAll('a[href="#gallery-title"]'))link.addEventListener('click', () => setWorkspaceTab('explore'));
// Brand and theme affect the gallery shell only, never the effect configuration.
elements['brand-select'].addEventListener('change', () => {
  document.body.dataset.brand = elements['brand-select'].value === 'glacier'?'glacier': 'mint';
});
// Native modal (opened by a user) with explicit focus restoration and Tab cycling.
const guideSteps = [
  ['Get Motion Lab.', 'A free library of reusable effects, not a website builder. Let’s walk through a quick practice project.'],
  ['Try something real.', 'Tap the sample switch or press Space. Feel how an interaction can look and respond.'],
  ['Make it your own.', 'Change the color and timing, then test the result. The sample stays separate from your real collection.'],
  ['Save your favorite.', 'Keep that effect and its settings together so your coding assistant knows precisely what you chose.'],
  ['Tell your AI what to build.', 'Describe a project in your own words, then generate a practice brief from your saved effect.'],
];
const guide = $('#guide-dialog'), practiceId = 'toggle-squash';
let guideIndex = 0, guideTrigger = null, guideToWorkspace = false, practiceSaved = false, practiceOn = false;
let practiceConfig = normalizedConfig(practiceId);
function renderPracticeToggle(){
  $('#guide-toggle').setAttribute('aria-checked', String(practiceOn));
  $('#guide-toggle-status').textContent = practiceOn?'Focus mode on': 'Focus mode off';
  for (const id of ['guide-demo', 'guide-replay-toggle']){
    $('#'+id).style.setProperty('--practice-accent', practiceConfig.accent);
    $('#'+id).style.setProperty('--practice-duration', practiceConfig.duration+'ms');
  }
  $('#guide-duration-value').textContent = practiceConfig.duration+' ms';
  $('#guide-save-summary').textContent = sourceSettingsLine(practiceId, practiceConfig);
  $('#guide-save').setAttribute('aria-pressed', String(practiceSaved));
  $('#guide-save').textContent = practiceSaved?'Saved ✓': 'Save sample +';
  $('#guide-save-status').textContent = practiceSaved?'Saved to your practice collection.': 'Save the effect to your practice collection.';
}
function resetPracticePrompt(){
  $('#guide-prompt').value = '';
  $('#guide-prompt').hidden = true;
  $('#guide-copy').disabled = true;
  $('#guide-copy-status').textContent = '';
}
function renderGuide(){
  $('#guide-title').textContent = guideSteps[guideIndex][0];
  $('#guide-description').textContent = guideSteps[guideIndex][1];
  $('#guide-progress').textContent = 'STEP '+(guideIndex+1)+' OF '+guideSteps.length;
  $('#guide-announcement').textContent = 'Step '+(guideIndex+1)+' of '+guideSteps.length+'. '+guideSteps[guideIndex][0]+' '+guideSteps[guideIndex][1];
  for (let index = 0; index<guideSteps.length; index++)$('#guide-panel-'+index).hidden = index !== guideIndex;
  // Keep the same sample visible while its controls change, without recreating a real study.
  $('#guide-panel-1').hidden = guideIndex !== 1 && guideIndex !== 2;
  $('#guide-back').disabled = guideIndex === 0;
  $('#guide-next').textContent = guideIndex === guideSteps.length-1?'Open workspace →': 'Next →';
  for (const [i, dot] of [...document.querySelectorAll('.walkthrough-dots i')].entries())dot.classList.toggle('active', i === guideIndex);
  renderPracticeToggle();
}
function openGuide(trigger){
  if (guide.open)return;
  guideTrigger = trigger;
  guideToWorkspace = false;
  guideIndex = 0;
  practiceSaved = false;
  practiceOn = false;
  practiceConfig = normalizedConfig(practiceId);
  $('#guide-accent').value = practiceConfig.accent.toLowerCase();
  $('#guide-duration').value = String(practiceConfig.duration);
  $('#guide-project').value = 'Add a focus-mode switch to my portfolio header.';
  resetPracticePrompt();
  renderGuide();
  guide.showModal();
  $('#guide-close').focus();
}
function closeGuide(go = false){
  guideToWorkspace = go;
  guide.close();
}
guide.addEventListener('close', () => {
  if (guideToWorkspace){
    setWorkspaceTab('explore');
    $('#gallery-title').focus({preventScroll: true});
    $('#gallery-title').scrollIntoView({block: 'start'});
  }
  else guideTrigger?.focus({preventScroll: true});
  guideToWorkspace = false;
  guideTrigger = null;
});
guide.addEventListener('cancel', event => {
  event.preventDefault();
  closeGuide();
});
guide.addEventListener('keydown', event => {
  if (event.key !== 'Tab')return;
  // First and last focusable controls are fixed; the browser naturally visits
  // the active practice inputs in between, including native color/range fields.
  const first = $('#guide-close'), last = $('#guide-next');
  if (event.shiftKey && document.activeElement === first){
    event.preventDefault();
    last.focus();
  }
  else if (!event.shiftKey && document.activeElement === last){
    event.preventDefault();
    first.focus();
  }
});
for (const id of ['guide-open', 'guide-open-hero', 'guide-open-workspace'])$('#'+id).addEventListener('click', () => openGuide($('#'+id)));
$('#guide-close').addEventListener('click', () => closeGuide());
$('#guide-skip').addEventListener('click', () => closeGuide());
$('#guide-back').addEventListener('click', () => {
  if (guideIndex>0){
    guideIndex--;
    renderGuide();
    if ($('#guide-back').disabled)$('#guide-next').focus();
  }
});
$('#guide-next').addEventListener('click', () => {
  if (guideIndex === guideSteps.length-1)closeGuide(true); else{
    guideIndex++;
    renderGuide();
  }
});
function flipPractice(){
  practiceOn = !practiceOn;
  renderPracticeToggle();
}
$('#guide-toggle').addEventListener('click', flipPractice);
$('#guide-replay-toggle').addEventListener('click', flipPractice);
for (const id of ['guide-accent', 'guide-duration'])$('#'+id).addEventListener('input', () => {
  practiceConfig = normalizedConfig(practiceId, {...practiceConfig, accent: $('#guide-accent').value, duration: $('#guide-duration').value});
  renderPracticeToggle();
  resetPracticePrompt();
});
$('#guide-save').addEventListener('click', () => {
  practiceSaved = !practiceSaved;
  renderPracticeToggle();
  resetPracticePrompt();
});
$('#guide-project').addEventListener('input', resetPracticePrompt);
$('#guide-generate').addEventListener('click', () => {
  if (!practiceSaved){
    $('#guide-copy-status').textContent = 'Save the sample first using Back, then return here.';
    return;
  }
  const chosen = new Map([[practiceId, practiceConfig]]);
  $('#guide-prompt').value = createInstructions(chosen, {
    mode: 'existing',
    type: 'A personal or professional portfolio',
    brief: $('#guide-project').value,
    target: 'Responsive desktop and mobile browsers'
  });
  $('#guide-prompt').hidden = false;
  $('#guide-copy').disabled = false;
  $('#guide-copy-status').textContent = 'Practice instructions ready. They include the exact effect path and your settings.';
});
$('#guide-copy').addEventListener('click', async() => {
  try{
    await navigator.clipboard.writeText($('#guide-prompt').value);
    $('#guide-copy-status').textContent = 'Copied. Paste into your coding assistant when it has the extracted folder.';
  }
  catch{
    $('#guide-prompt').focus();
    $('#guide-prompt').select();
    $('#guide-copy-status').textContent = 'Clipboard unavailable. The instructions are selected for manual copying.';
  }
});
// Optional dark gallery theme does not alter the independent effect palettes.
let light = true;
elements['theme-toggle'].addEventListener('click', () => {
  light = !light;
  document.body.classList.toggle('light', light);
  elements['theme-toggle'].setAttribute('aria-pressed', String(!light));
  elements['theme-toggle'].textContent = light?'☾ Dark': '☀ Light';
});


// Cinematic motion uses pre-rendered, silent Blender media, independent of the
// gallery's operation. Prebuffer the loop so the matching endpoint can meet
// the first loop frame without replacing the intro video source in place.
if (typeof matchMedia === 'function'){
  const titleFilm = $('#hero-title-film'), markFilm = $('#hero-mark-film'), loopFilm = $('#hero-mark-loop');
  const markStage = markFilm.parentElement;
  const revealPoster = () => markStage.classList.add('poster-ready');
  const pause = $('#mark-motion'), replay = $('#hero-replay'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, sequence = 0, activeMark = null, visible = true, activeTitleTheme = 'light', suspended = false;
  function show(film, active){
    film.classList.toggle('active-film', active);
    film.parentElement.classList.toggle('film-playing', !!film.parentElement.querySelector('video.active-film'));
  }
  function stop(film){
    film.pause();
    show(film, false);
  }
  function setSource(film, source){
    if (film.getAttribute('src') !== source)film.setAttribute('src', source);
    else if (film.readyState>0)film.currentTime = 0;
  }
  async function start(film, source, token){
    if (!source || reduced.matches || paused || suspended || token !== sequence)return false;
    film.muted = true;
    setSource(film, source);
    try{
      await film.play();
      if (token !== sequence || paused || reduced.matches || suspended){
        film.pause();
        return false;
      }
      if (film === titleFilm && activeTitleTheme !== (light?'light': 'dark')){
        film.pause();
        return false;
      }
      show(film, true);
      return true;
    } catch {
      show(film, false);
      return false;
    }
  }
  function updatePause(){
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused?'▶ Play motion': 'Ⅱ Pause motion';
  }
  async function startLoop(token){
    if (token !== sequence || paused || reduced.matches || suspended)return;
    // Keep intro's final decoded frame visible while the loop starts.
    const started = await start(loopFilm, loopFilm.dataset.loop, token);
    if (started){
      activeMark = loopFilm;
      show(markFilm, false);
      markFilm.pause();
      if (!visible || document.hidden)loopFilm.pause();
    }
    else {
      show(markFilm, false);
      activeMark = null;
      revealPoster();
    }
  }
  function runIntro(){
    const token = ++sequence;
    paused = false;
    updatePause();
    [titleFilm, markFilm, loopFilm].forEach(stop);
    activeMark = null;
    if (reduced.matches){
      revealPoster();
      return;
    }
    markStage.classList.remove('poster-ready');
    // Restart the delayed fallback on user-requested replay, too.
    const poster = markStage.querySelector('img');
    if (poster){poster.getAnimations?.().forEach(animation => {animation.currentTime = 0;});}
    activeTitleTheme = light?'light': 'dark';
    // Local data are already available; preload the loop in parallel.
    loopFilm.preload = 'auto';
    setSource(loopFilm, loopFilm.dataset.loop);
    loopFilm.loop = true;
    markFilm.onended = () => startLoop(token);
    titleFilm.onended = () => {if (token === sequence)show(titleFilm, false);};
    start(titleFilm, light?titleFilm.dataset.light: titleFilm.dataset.dark, token);
    activeMark = markFilm;
    start(markFilm, markFilm.dataset.intro, token).then(ok => {
      if (token !== sequence)return;
      if (!ok){
        activeMark = null;
        revealPoster();
      }else if (!visible || document.hidden)markFilm.pause();
    });
  }
  pause.addEventListener('click', () => {
    if (!paused){
      paused = true;
      sequence++;
      [titleFilm, markFilm, loopFilm].forEach(stop);
      activeMark = null;
      revealPoster();
      updatePause();
    }
    else{
      paused = false;
      updatePause();
      const token = ++sequence;
      startLoop(token);
    }
  });
  replay.addEventListener('click', runIntro);
  elements['theme-toggle'].addEventListener('click', () => {stop(titleFilm);});
  reduced.addEventListener('change', () => {
    if (reduced.matches){
      sequence++;
      [titleFilm, markFilm, loopFilm].forEach(stop);
      activeMark = null;
      revealPoster();
    }else if (!paused)runIntro();
  });
  function updateVisibility(){
    if (suspended)return;
    if (document.hidden || !visible){
      activeMark?.pause();
      if (document.hidden)titleFilm.pause();
    }
    else if (!paused && !reduced.matches){
      activeMark?.play().catch(() => {
        if (activeMark){
          show(activeMark, false);
          revealPoster();
        }
      });
      if (!titleFilm.ended && titleFilm.classList.contains('active-film'))titleFilm.play().catch(() => show(titleFilm, false));
    }
  }
  document.addEventListener('visibilitychange', updateVisibility);
  const io = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updateVisibility();
  }, {threshold: 0.02});
  io.observe(markFilm.parentElement);
  window.addEventListener('pagehide', () => {
    suspended = true;
    sequence++;
    [titleFilm, markFilm, loopFilm].forEach(stop);
    activeMark = null;
    revealPoster();
    io.disconnect();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !suspended)return;
    suspended = false;
    io.observe(markFilm.parentElement);
    if (!paused && !reduced.matches)startLoop(++sequence); else revealPoster();
  });
  runIntro();
}
