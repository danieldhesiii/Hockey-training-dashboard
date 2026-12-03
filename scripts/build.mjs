import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
execFileSync(process.execPath,['shift-engine/scripts/build.mjs'],{cwd:root,stdio:'inherit'});
await rm(path.join(root,'dist'),{recursive:true,force:true});
await cp(path.join(root,'shift-engine/dist'),path.join(root,'dist'),{recursive:true});
// Retain the prior URL and its IndexedDB records; the same standalone SHIFT UI
// is available there so existing bookmarks and installed shortcuts still work.
await cp(path.join(root,'shift-engine/dist'),path.join(root,'dist/shift'),{recursive:true});
// Preserve the newer dashboard's records and cloud access for existing users.
await mkdir(path.join(root,'dist/dashboard'),{recursive:true});
for(const file of ['index.html','dashboard-shift.js','dashboard-shift.css'])await cp(path.join(root,'dashboard-source',file),path.join(root,'dist/dashboard',file));
const exercises=JSON.parse(await readFile(path.join(root,'shift-engine/public/data/exercises.json'),'utf8'));
await writeFile(path.join(root,'dist/dashboard/shift-catalog.js'),'window.SHIFT_CATALOG='+JSON.stringify(exercises)+';\n');
await cp(path.join(root,'shift-engine/dist'),path.join(root,'dist/dashboard/shift'),{recursive:true});
const legacyEntry=path.join(root,'dist/dashboard/shift/index.html');
const legacyHtml=await readFile(legacyEntry,'utf8');
await writeFile(legacyEntry,legacyHtml.replace('</head>','<link rel="stylesheet" href="./dashboard-embed.css">\n</head>').replace('</body>','<script type="module" src="./dashboard-embed.js"></script>\n</body>'));
console.log('Built original SHIFT interface with imported dashboard training information and preserved legacy records.');
