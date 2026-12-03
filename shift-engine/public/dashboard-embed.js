import * as db from './js/db.js';
let pending=null;
function perform(){if(!pending)return;const button=document.querySelector(`[data-action="${pending}"]`);if(button){pending=null;button.click();}}
window.addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='shift-editor'||!['create-exercise','create-workout'].includes(event.data.action))return;pending=event.data.action;perform();});
new MutationObserver(perform).observe(document.getElementById('app'),{childList:true,subtree:true});
async function publishCustom(){const rows=await db.all('exercises');parent.postMessage({type:'shift-custom-exercises',exercises:rows.filter(e=>e.custom)},location.origin);}
window.addEventListener('shift-data-change',event=>{if(!event.detail?.table||event.detail.table==='exercises')publishCustom().catch(()=>{});});
window.addEventListener('load',()=>publishCustom().catch(()=>{}));
