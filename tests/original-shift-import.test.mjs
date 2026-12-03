import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {importTarget,importedTemplate,renderDashboardPlan} from '../shift-engine/public/js/dashboard-import.js';
import {validateRecord,planSeedRefresh} from '../shift-engine/public/js/db.js';
import {workoutRecords} from '../shift-engine/public/js/workout-builder.js';
const data=JSON.parse(fs.readFileSync('shift-engine/public/data/dashboard-import.json'));
const seed=JSON.parse(fs.readFileSync('shift-engine/public/data/programme.json'));
test('all 111 dashboard exercises have stable valid identities separate from the old 103',()=>{
 assert.equal(data.exercises.length,111);const ids=new Set(seed.exercises.map(e=>e.id));
 for(const e of data.exercises){validateRecord('exercises',e);assert.ok(!ids.has(e.id));ids.add(e.id);assert.ok(e.sourceId);assert.ok(e.cues.length);}
 assert.equal(ids.size,214);
 assert.equal(data.exercises.find(e=>e.sourceId==='mb-chest').powerMetric,'throw');
 assert.equal(data.exercises.find(e=>e.sourceId==='plyo-push').category,'strength');
});
test('all dashboard days, ice settings, waves and daily skills resolve to imported exercises',()=>{
 const keys=new Set(data.exercises.map(e=>e.sourceId));assert.equal(data.blocks.length,3);
 for(const ice of [1,2,3,4])for(const [day,s] of Object.entries(data.schedules[ice])){
  assert.ok(s.name);assert.ok(s.groups.length);if(day==='mon')assert.equal(s.ice,true);
  for(const g of s.groups)for(const item of g.items){assert.ok(keys.has(item.ex));for(const block of data.blocks)for(const week of [1,2,3,4])assert.ok(importTarget(item,block.k,week));}
 }
 for(const g of data.skills.groups)for(const item of g.items)assert.ok(keys.has(item.ex));
 const item=data.week.tue.groups.flatMap(g=>g.items).find(i=>i.wave?.b);
 assert.equal(importTarget(item,'b',3),item.wave.b[2]);
});
test('imported workout review preserves exact source notes and cannot save undefined target units',()=>{
 const template=importedTemplate(data,data.schedules[2].tue,'b',3,'tue');
 assert.ok(template.blocks.length);assert.ok(template.blocks.every(b=>b.targetSets.length===0&&b.notes.includes('Original target:')));
 assert.throws(()=>workoutRecords({title:template.title,date:'2026-11-27',kind:'strength',durationMin:45,intensityRpe:6},template.blocks,seed.weeks,randomUUID()),/targets/);
 const html=renderDashboardPlan(data,{block:'b',week:3,ice:2});assert.ok(html.includes('Speed-Power'));assert.ok(html.includes('Build workout'));
});
test('combined catalogue refresh preserves edited and logged original session families',()=>{
 const sx=seed.session_exercises[0],session=seed.sessions.find(s=>s.id===sx.sessionId),exercise=seed.exercises.find(e=>e.id===sx.exerciseId);
 const existing={sessions:[session],session_exercises:[sx],exercises:[exercise],set_logs:[{sessionExerciseId:sx.id,sessionId:session.id,exerciseId:exercise.id}]};
 const result=planSeedRefresh({...seed,exercises:[...seed.exercises,...data.exercises]},existing,{});
 assert.ok(!result.puts.sessions.some(s=>s.id===session.id));assert.ok(!result.puts.session_exercises.some(s=>s.id===sx.id));assert.ok(!result.puts.exercises.some(e=>e.id===exercise.id));
 assert.equal(result.puts.exercises.filter(e=>e.source==='dashboard').length,111);
});
test('standalone SHIFT interface is the entry point with no embedded dashboard styles',()=>{
 const html=fs.readFileSync('index.html','utf8');assert.ok(html.includes('SHIFT | Hockey Performance'));assert.ok(!html.includes('dashboard-embed'));assert.ok(!html.includes('iframe'));
 assert.equal(createHash('sha256').update(fs.readFileSync('shift-engine/public/styles.css')).digest('hex'),'0860e7c6fdaecab16a6f85e862e0b10857967a649ad74155af7ec9894e2db139');
});
