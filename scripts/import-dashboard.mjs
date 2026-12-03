// Extract data from the preserved dashboard; do not execute its UI or cloud code.
import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const html=await readFile('dashboard-source/index.html','utf8');
const source=html.slice(html.indexOf('const EX = {'),html.indexOf('/* ---------- NAV ---------- */'));
if(!source.startsWith('const EX = {')||source.includes('document.')||source.includes('fetch('))throw Error('Unexpected dashboard data boundary.');
const data=vm.runInNewContext(`const LS={get:(key,fallback)=>fallback};${source};({exercises:EX,week:WEEK,skills:SKILLS,blocks:BLOCKS,weekLabels:WEEK_LABELS,iceMap:ICE_MAP,schedules:Object.fromEntries([1,2,3,4].map(ice=>{ST.iceDays=ice;return [ice,Object.fromEntries(DAYS.map(day=>[day,sessionFor(day)]))]}))})`,{}, {timeout:1000});
const plain=value=>String(value||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
function uuid(key){const h=createHash('sha256').update('shift-dashboard-import:'+key).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-5${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`;}
const dated={createdAt:'2026-12-03T00:00:00.000Z',updatedAt:'2026-12-03T00:00:00.000Z',deleted:false};
const exercises=Object.entries(data.exercises).map(([key,e],i)=>{
 let category=({plyo:'power',skills:'skill',ice:'sport',prehab:'mobility',upper:'strength',lower:'strength',arms:'strength',shoulders:'strength',rehab:'mobility',upper:'strength',lower:'strength',arms:'strength',shoulders:'strength'})[e.cat]||e.cat;
 const isThrow=['mbslam','mbside','mbscoop','mb-chest','mb-toss'].includes(key);
 if(isThrow)category='power';
 if(['plyo-push','band-plyo'].includes(key))category='strength';
 const powerMetric=isThrow?'throw':category==='power'?'jump':null;
 const metric=category==='power'?(isThrow?'reps':'contacts'):category==='speed'?'distanceM':['skill','conditioning','mobility'].includes(category)?'seconds':'reps';
 return {...dated,id:uuid(key),code:'DB'+String(i+1).padStart(3,'0'),name:e.n,category,movementPattern:key,equipment:[],muscles:[],quality:'Imported dashboard movement',cues:[plain(e.cue)],mistakes:[],regression:'Choose a comfortable alternative and review its targets.',progression:'Use your recorded results and review targets before increasing the work.',environment:'EITHER',wristSensitive:['strength','power','core','skill'].includes(category),videoUrl:'',loadMultiplier:1,powerMetric,defaultMetric:metric,source:'dashboard',sourceId:key,sourceCategory:e.cat,loadConvention:category==='strength'?'Review the original equipment and load notes before logging kg.':isThrow?'Log repetitions and ball mass in kg. Throws are not foot contacts.':category==='power'?'Log foot contacts. Review whether the prescription counts jumps or individual landings.':'Choose the correct target unit before logging; keep the original prescription notes.'};
});
await writeFile('shift-engine/public/data/dashboard-import.json',JSON.stringify({version:1,sourceCommit:'d264a2e9e6c331d29cae00f566b7e577e8fe9026',...data,exercises},null,2)+'\n');
console.log(`Extracted ${exercises.length} dashboard movements, ${data.blocks.length} blocks and all weekly/skills prescriptions.`);
