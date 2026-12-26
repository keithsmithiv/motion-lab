import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { effects as interactions } from '../components/interactions.mjs';
import { effects as navigation } from '../components/navigation.mjs';
import { effects as cinematic } from '../components/cinematic.mjs';
import { effects as experiences } from '../components/experiences.mjs';
import { effects as dashboards } from '../components/dashboard.mjs';
import { effects as calendars } from '../components/calendars.mjs';
import { effects as blenderTypography } from '../components/blender-typography.mjs';
import { glyphKit } from '../components/blender-glyph-kit.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const [markup, stylesheet, gallery, sourceModule] = await Promise.all([
  read('index.html'), read('styles.css'), read('gallery.mjs'), read('components/source.mjs'),
]);
const styleTag = '<link rel="stylesheet" href="./styles.css">';
const moduleTag = '<script type="module" src="./gallery.mjs"></script>';
assert.ok(markup.includes(styleTag) && markup.includes(moduleTag));
const imports = /^import\s+\{\s*effects\s+as\s+\w+\s*\}\s+from\s+['"]\.\/components\/[\w-]+\.mjs['"];\s*$/gm;
assert.equal([...gallery.matchAll(imports)].length, 7, 'Gallery import contract changed');
// The four glyph studies share one renderer and style sheet. Reconstruct the
// exact original descriptors at runtime without serializing those common bytes
// four times. This is storage deduplication only; standalone export is unchanged.
const commonPrefix=blenderTypography.map(effect=>effect.js).reduce((prefix,value)=>{
  let i=0;while(i<Math.min(prefix.length,value.length)&&prefix[i]===value[i])i++;
  return prefix.slice(0,i);
});
const commonStyle=blenderTypography[0].css;
assert.ok(blenderTypography.every(effect=>effect.css===commonStyle),'Blender type CSS sharing contract changed');
const compactTypography=blenderTypography.map(effect=>({...effect,js:effect.js.slice(commonPrefix.length),css:''}));
assert.deepEqual(compactTypography.map(effect=>({...effect,js:commonPrefix+effect.js,css:commonStyle})),blenderTypography);
const declarations = [
  ['interactionEffects', interactions],
  ['navigationEffects', navigation],
  ['cinematicEffects', cinematic],
  ['experienceEffects', experiences],
  ['glyphKit', glyphKit],
  ['dashboardEffects', dashboards],
  ['calendarEffects', calendars],
].map(([name, list]) => `const ${name} = ${JSON.stringify(list)};\n`).join('')+
  `const blenderTypographyRuntimePrefix=${JSON.stringify(commonPrefix)};\nconst blenderTypographyStyle=${JSON.stringify(commonStyle)};\nconst blenderTypographyEffects=${JSON.stringify(compactTypography)}.map(effect=>({...effect,js:blenderTypographyRuntimePrefix+effect.js,css:blenderTypographyStyle}));\n`;
// Bundle the exact production source module once. Strip only its known module
// wrapper; the same exported createSource is imported by QA and source gallery.
const sourceInline=sourceModule.replace(/^import\s+\{\s*glyphKit\s*\}\s+from\s+['"]\.\/blender-glyph-kit\.mjs['"];\s*$/m,'').replace(/^export function /gm,'function ').replace(/^export\s+\{[^}]+\};\s*$/gm,'');
const galleryInline=gallery.replace(imports,'').replace(/^import\s+\{[^}]+\}\s+from\s+['"]\.\/components\/source\.mjs['"];\s*$/m,'').replace(/^export\s+\{\s*createSource\s*\};\s*$/m,'').replace(/^export function /gm,'function ');
const script=(declarations+sourceInline+galleryInline).replace(/<\/script/gi,'<\\/script');
new Script(script, { filename: 'preview.inline.js' });
let output = markup
  .replace(styleTag, () => '<style>\n' + stylesheet.replace(/<\/style/gi, '<\\/style') + '\n</style>')
  .replace(moduleTag, () => '<script>\n' + script + '\n</script>');
for (const m of [...output.matchAll(/(?:src|srcset|data-light|data-dark|data-intro|data-loop)="(\.\/assets\/[^"]+\.(?:webp|png|mp4|webm))"/g)]) {
  const path=m[1];const data=await readFile(new URL(path,root));
  const mime=path.endsWith('.webm')?'video/webm':path.endsWith('.mp4')?'video/mp4':path.endsWith('.png')?'image/png':'image/webp';
  output=output.replace(m[0], m[0].replace(path,'data:'+mime+';base64,'+data.toString('base64')));
}
await writeFile(new URL('preview.html', root), output, 'utf8');
console.log(`Standalone preview built with ${interactions.length + navigation.length + cinematic.length + experiences.length + dashboards.length + blenderTypography.length + calendars.length} effects: ${Buffer.byteLength(output)} bytes.`);
