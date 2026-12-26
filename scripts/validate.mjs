import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { effects as interactions } from '../components/interactions.mjs';
import { effects as navigation } from '../components/navigation.mjs';
import { effects as cinematic } from '../components/cinematic.mjs';
import { effects as experiences } from '../components/experiences.mjs';
import { effects as dashboards } from '../components/dashboard.mjs';
import { effects as calendars } from '../components/calendars.mjs';
import { effects as blenderTypography } from '../components/blender-typography.mjs';

// Freeze the approved 39 RC3 descriptors; this revision adds calendars only.
const previous=[...interactions,...navigation,...cinematic,...experiences,...blenderTypography,...dashboards];
assert.equal(previous.length,39);
assert.equal(createHash('sha256').update(JSON.stringify(previous)).digest('hex'),'0df680e4d0604b6b0206fc3f6107bbb9521530427ebb3b3efb7d576d4ae5f6a9','Previously approved 39 descriptors must stay exact');
assert.equal(calendars.length,2);

const groups = [
  ['Interaction', interactions],
  ['Navigation', navigation],
  ['Cinematic 3D', cinematic],
  ...['Page Transitions','Storytelling','Typography','Interface Systems','Timers & Focus'].map(category=>[category,experiences.filter(e=>e.category===category)]),
  ['Typography', blenderTypography],
  ['Dashboards', dashboards],
  ['Calendars', calendars],
];

const ids = new Set();
for (const [category, entries] of groups) {
  assert.ok(Array.isArray(entries) && entries.length > 0, `${category} contains no effects`);
  for (const effect of entries) {
    for (const field of ['id', 'title', 'description', 'category', 'html', 'css', 'js']) {
      assert.equal(typeof effect[field], 'string', `${category} ${field} must be a string`);
    }
    assert.match(effect.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(!ids.has(effect.id), `duplicate id: ${effect.id}`);
    ids.add(effect.id);
    assert.equal(effect.category, category);
    for (const field of ['title', 'description', 'html', 'css']) {
      assert.ok(effect[field].trim(), `${effect.id} missing ${field}`);
    }
    // A syntax check is deliberately not a behavioral or security certification.
    new Script(effect.js, { filename: `${effect.id}.js` });
    assert.doesNotMatch(effect.html, /<(?:script|iframe|object|embed)\b/i,
      `${effect.id} embeds unexpected executable markup`);
    assert.doesNotMatch(effect.html + effect.css, /(?:src|href)\s*=\s*["']https?:|url\(\s*["']?https?:/i,
      `${effect.id} loads a remote resource`);
  }
}
console.log(`Validated ${ids.size} unique component descriptors and JavaScript syntax.`);
console.log('This does not establish visual quality, runtime behavior, security or device performance.');
