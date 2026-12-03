import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const html=readFileSync('index.html','utf8');
for(const [,attrs,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){if(!attrs.includes('src='))new vm.Script(source);}
new vm.Script(readFileSync('dashboard-shift.js','utf8'));
for(const file of ['scripts/build.mjs','scripts/serve.mjs'])execFileSync(process.execPath,['--check',file]);
for(const file of ['dashboard-shift.css','shift-engine/public/data/programme.json','shift-engine/docs/training-programme.html'])if(!existsSync(file))throw Error('Missing '+file);
console.log('Dashboard JavaScript syntax, bridge and source assets checked.');
