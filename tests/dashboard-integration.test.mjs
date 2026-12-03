import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('dashboard-source/dashboard-shift.js','utf8'),context);
const swap=context.shiftSwapRecord;
const programme=JSON.parse(fs.readFileSync('shift-engine/public/data/programme.json'));
const exercises=JSON.parse(fs.readFileSync('shift-engine/public/data/exercises.json'));
test('complete original SHIFT programme and exercise library are present',()=>{
 assert.equal(exercises.length,103);assert.equal(programme.weeks.length,52);assert.equal(programme.sessions.length,622);assert.equal(programme.session_exercises.length,2252);
 const ids=new Set(exercises.map(e=>e.id));for(const row of programme.session_exercises)assert.ok(ids.has(row.exerciseId));
 assert.equal(createHash('sha256').update(fs.readFileSync('shift-engine/public/data/programme.json')).digest('hex'),'c06c96354aafb5966ba5f4dd7ace5e3f5ec7cc5a799b540f9ace51ba2e122090');
});
test('changing a recorded exercise preserves actual sets under their original identity',()=>{
 const old={sets:{'0_0':[{w:15,r:8,done:true}]},swaps:{},done:false},before=JSON.stringify(old);
 const next=swap(old,'0_0','native-lift','shift-replacement',{sets:2,reps:20,metric:'seconds'},'uuid');
 assert.equal(JSON.stringify(old),before);assert.equal(next.sets['0_0'][0].w,15);assert.equal(next.shiftSlots['0_0'].exId,'native-lift');assert.equal(next.shiftActive['0_0'],'0_0_shift_uuid');assert.equal(next.shiftTargets['0_0_shift_uuid'].metric,'seconds');assert.equal(next.shiftSlots['0_0_shift_uuid'].exId,'shift-replacement');
});
test('unfinished numeric entries also survive swaps; empty slots can be reused',()=>{
 assert.equal(swap({sets:{'0_0':[{w:0,r:6}]}},'0_0','a','b',{sets:1,reps:6,metric:'reps'},'x').shiftActive['0_0'],'0_0_shift_x');
 assert.equal(swap({sets:{'0_0':[{}]}},'0_0','a','b',{sets:1,reps:6,metric:'reps'},'x').shiftActive['0_0'],'0_0');
});
test('new dashboard programmes retain their original content',()=>{
 const html=fs.readFileSync('dashboard-source/index.html','utf8');assert.ok(html.includes("const WEEK = {"));assert.ok(html.includes("if(day==='mon') return {name:'Rest + Ice'"));assert.ok(html.includes('SHIFT_CATALOG')||html.includes('shift-catalog.js'));assert.ok(html.includes('shiftActiveKey(iso,store'));
});

test('earlier native volume remains counted while typed time and machine settings are excluded',()=>{
 assert.equal(context.shiftCountsVolume({exId:'native'}, {cat:'plyo'}),true);
 assert.equal(context.shiftCountsVolume({metric:'seconds'},{cat:'strength'}),false);
 assert.equal(context.shiftCountsVolume({metric:'reps'},{cat:'strength',shift:{loggingMode:'machineStrength'}}),false);
 assert.equal(context.shiftCountsVolume({metric:'reps'},{cat:'strength',shift:{}}),true);
});
