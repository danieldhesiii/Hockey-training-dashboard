import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const html=readFileSync('dashboard-source/index.html','utf8');
for(const [,attrs,source] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){if(!attrs.includes('src='))new vm.Script(source);}
new vm.Script(readFileSync('dashboard-source/dashboard-shift.js','utf8'));
for(const file of ['scripts/build.mjs','scripts/serve.mjs','scripts/import-dashboard.mjs'])execFileSync(process.execPath,['--check',file]);
for(const file of ['index.html','shift-engine/public/data/dashboard-import.json','shift-engine/public/data/programme.json','shift-engine/docs/training-programme.html'])if(!existsSync(file))throw Error('Missing '+file);
if(readFileSync('index.html','utf8')!==readFileSync('shift-engine/public/index.html','utf8'))throw Error('Keep the root entry identical to the standalone SHIFT entry.');
console.log('Standalone SHIFT entry, preserved dashboard source and import assets checked.');
