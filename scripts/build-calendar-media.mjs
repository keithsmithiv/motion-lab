// Generate the portable data URLs from the original local Blender render/mask pairs.
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const data=async path=>'data:image/webp;base64,'+(await readFile(new URL(path,root))).toString('base64');
const roles=['#C6D8DF','#E5E8EA','#B4BEC8'];
const entries={};
for(const [key,name] of [['month','dimensional-month'],['week','spatial-week']]){
  entries[key]={image:await data('assets/calendar-art/'+name+'-art.webp'),mask:await data('assets/calendar-masks/'+name+'-art-roles.webp'),original:roles};
}
await writeFile(new URL('components/generated/calendar-media.mjs',root),
  '// Generated from assets/calendar-art and assets/calendar-masks by scripts/build-calendar-media.mjs.\nexport const calendarArtwork = Object.freeze('+JSON.stringify(entries,null,2)+');\n');
