import assert from 'node:assert/strict';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import {Script} from 'node:vm';
import{effects,recolorMaterialPixels}from'../components/experiences.mjs';
import{widgetMedia}from'../components/generated/widget-media.mjs';
import{widgetMasks}from'../components/generated/widget-masks.mjs';
const root=new URL('../',import.meta.url);let checks=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++},ok=(v,m)=>{assert.ok(v,m);checks++};
const roles=[{original:'#23CB91',value:'#FF0044'},{original:'#253C40',value:'#0099FF'},{original:'#C0CDCF',value:'#FFCC00'}];
const apply=(source,mask,customRoles=roles)=>Array.from(recolorMaterialPixels(Uint8ClampedArray.from(source),Uint8ClampedArray.from(mask),customRoles));
const source=[105,130,140,89];eq(apply(source,[0,0,0,255]),source,'Unmasked shadow is bit-exact');eq(apply([77,90,123,0],[255,0,0,255]),[77,90,123,0],'Transparent pixel untouched');eq(apply(source,[255,255,255,255],roles.map(role=>({...role,value:role.original}))),source,'Default material is bit-exact');
const red=apply(source,[255,0,0,255]),blue=apply(source,[0,255,0,255]);ok(red[0]>red[2],'First role red tint');ok(blue[2]>blue[0],'Second role blue tint');eq(red[3],89,'Alpha unchanged');eq(blue[3],89);
const black=apply(source,[255,0,0,255],[{original:'#23CB91',value:'#000000'},null,null]),white=apply(source,[255,0,0,255],[{original:'#23CB91',value:'#FFFFFF'},null,null]);ok(black[0]+black[1]+black[2]<white[0]+white[1]+white[2],'Black and white materials retain distinct luminance');
const inputs=[[30,30,30,255],[90,90,90,255],[150,150,150,255],[220,220,220,255],[255,255,255,255]];const luminances=inputs.map(v=>apply(v,[255,0,0,255]).slice(0,3).reduce((a,b)=>a+b));ok(luminances.every((v,i)=>i===0||v>luminances[i-1]),'Monotonic luminance preserves baked contrast');eq(apply([255,255,255,255],[255,0,0,255]),[255,255,255,255],'Specular white preserved');
const samples=JSON.parse(await readFile(new URL('qa/material-mask-samples.json',root),'utf8'));
for(const sample of samples){
 const result=apply(sample.source,sample.mask);eq(result[3],sample.source[3],sample.name+' alpha');
 if(sample.channel<0){eq(result,sample.source,sample.name+' real unmasked/shadow sample');continue}
 ok(result.some((v,i)=>i<3&&v!==sample.source[i]),sample.name+' actual material sample changed');
 const unchanged=apply(sample.source,sample.mask,roles.map(role=>({...role,value:role.original})));eq(unchanged,sample.source,sample.name+' actual default sample unchanged');
}
const manifest=JSON.parse(await readFile(new URL('assets/widget-masks/material-roles-manifest.json',root),'utf8'));
const renames={'tracker-neutral':'tracker-complete','tracker-step-1':'tracker-plan','tracker-step-2':'tracker-design','tracker-step-3':'tracker-build','tracker-step-4':'tracker-verify','tracker-step-5':'tracker-launch','hourglass-curved-overlay':'liquid-hourglass','orbital-neutral':'orbital-timer'};
for(const record of manifest.records){
 const old=record.artwork.replace(/\.webp$/,''),name=renames[old]??old;
 const asset=await readFile(new URL('assets/widget-art/'+name+'.webp',root)),mask=await readFile(new URL('assets/widget-masks/'+record.mask,root));
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');eq(hash(asset),record.artworkSHA256,name+' original');eq(hash(mask),record.maskSHA256,name+' actual mask');eq(widgetMedia[name].split(',')[1],asset.toString('base64'));eq(widgetMasks[name].split(',')[1],mask.toString('base64'));
}
for(const id of ['hourglass-timer','orbital-timer','breathe-stress-ball','dimensional-step-tracker']){
 const e=effects.find(effect=>effect.id===id);new Script(e.js);
 for(const [key,rule] of Object.entries(e.textSchema)){
  ok(rule.initial.length<=rule.limit,id+' limit '+key);
  ok(e.html.includes('data-ml-text="'+key+'"')||e.js.includes('copy.'+key)||(/^step(Name|Description)\d$/.test(key)&&e.js.includes("copy['step")),id+' connected '+key);
 }
 for(const key of Object.keys(e.settingsSchema))ok(e.js.includes('config.'+key),id+' setting '+key);
 for(const [key,field] of Object.entries(e.colorSchema))ok(e.css.includes('var('+field.token)||e.js.includes('"key":"'+key+'"')||e.js.includes('colors.'+key),id+' actual material/variable '+key);
}
console.log('Widget material and customization:',checks,'checks PASS; exact actual mask samples, connected schemas and alpha-preserving tint engine.');
