/* Adapt the existing dashboard without changing its programme or ht_ history. */
function shiftActiveKey(iso,store,gi,ii){const key=itemKey(gi,ii);return LS.get(store,{})[iso]?.shiftActive?.[key]||key;}
function shiftEffectiveId(iso,store,gi,ii,fallback){return LS.get(store,{})[iso]?.swaps?.[itemKey(gi,ii)]||fallback;}
function shiftSwapRecord(original,key,oldId,newId,targets,unique){
  const log=JSON.parse(JSON.stringify(original));log.sets??={};log.swaps??={};log.shiftActive??={};log.shiftTargets??={};log.shiftSlots??={};
  const previous=log.shiftActive[key]||key;
  const hasEntries=(log.sets[previous]||[]).some(s=>s.done||s.w!=null||s.r!=null);
  const active=hasEntries?key+'_shift_'+unique:previous;
  log.shiftSlots[previous]??={exId:oldId,baseKey:key};
  log.shiftActive[key]=active;log.swaps[key]=newId;log.swaps[active]=newId;
  log.shiftSlots[active]={exId:newId,baseKey:key,metric:targets.metric};log.shiftTargets[active]=targets;
  return log;
}
function shiftCountsVolume(meta,exercise){return !meta||(!meta.metric||meta.metric==='reps')&&(!exercise?.shift||exercise.cat==='strength'&&!exercise.shift.loggingMode);}
function shiftMetricLabel(ex,pres){return ({seconds:'Seconds',distanceM:'Metres',contacts:'Foot contacts',reps:'Repetitions'})[pres.metric]||'Reps / time';}
if(typeof document!=='undefined'){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const map={power:'plyo',skill:'skills',sport:'ice',test:'test'};
  for(const e of window.SHIFT_CATALOG||[]){EX['shift-'+e.id]={n:e.name,cat:map[e.category]||e.category,ic:'🏒',shift:e,cue:[e.quality,...e.cues,'Equipment: '+e.equipment.join(', '),e.loadConvention,e.regression?'Easier: '+e.regression:'',e.progression?'Progression: '+e.progression:'',e.wristSensitive?'Use only when comfortable for your wrist and grip.':''].filter(Boolean).map(esc).join('<br>')};}
  if(!CATS.some(c=>c[0]==='test'))CATS.push(['test','Testing']);
  const all=()=>({...EX,...LS.get('customEx',{})});
  let workspaceAction=null;
  window.openShiftWorkspace=function(route='plan',action=null){
    go('shift');const frame=document.getElementById('shiftFrame');workspaceAction=action;
    const url=new URL('shift/#'+route,location.href);
    if(action||frame.src!==url.href||frame.contentWindow.location.hash!=='#'+route)frame.src=url.href;
    else if(action)frame.contentWindow.postMessage({type:'shift-editor',action},location.origin);
  };
  const section=document.createElement('section');section.className='page';section.id='p-shift';
  section.innerHTML=`<h2 class="ttl">SHIFT training workspace</h2><p class="sub">Complete 52-week programme · 24 November 2026 to 21 November 2027. Your dashboard plan stays available in Program.</p><div class="shift-tools">${[['today','Today'],['plan','52 weeks'],['library','Exercises'],['history','History'],['progress','Progress'],['settings','Data & backups']].map(([r,label])=>`<button class="btn btn-ghost" onclick="openShiftWorkspace('${r}')">${label}</button>`).join('')}</div><p class="small muted">Moving from the old SHIFT site? Export its JSON backup, then import it in Data & backups here. This workspace keeps its logs separate from the dashboard plan.</p><iframe id="shiftFrame" title="SHIFT programme, workouts and exercise tracker" loading="lazy" src="about:blank"></iframe>`;
  document.getElementById('p-program').parentElement.append(section);
  const tab=document.createElement('button');tab.className='tab';tab.dataset.id='shift';tab.innerHTML='<span class="ic">🏒</span>52 weeks';tab.onclick=()=>openShiftWorkspace();tabInner.append(tab);
  document.getElementById('shiftFrame').addEventListener('load',()=>{if(workspaceAction){document.getElementById('shiftFrame').contentWindow.postMessage({type:'shift-editor',action:workspaceAction},location.origin);workspaceAction=null;}});
  const actions=document.createElement('div');actions.className='shift-tools';actions.innerHTML='<button class="btn btn-primary" onclick="openShiftWorkspace(\'plan\')">Open complete SHIFT 52-week programme</button><button class="btn btn-ghost" onclick="openShiftWorkspace(\'plan\',\'create-workout\')">Create workout</button>';
  document.getElementById('p-program').prepend(actions);
  const libraryActions=document.createElement('div');libraryActions.className='shift-tools';libraryActions.innerHTML='<button class="btn btn-primary" onclick="openShiftWorkspace(\'plan\',\'create-workout\')">Create workout</button><span class="small muted">Includes all '+(window.SHIFT_CATALOG||[]).length+' original SHIFT exercises.</span>';
  document.getElementById('libSearch').before(libraryActions);
  const basePrescription=prescription;
  prescription=function(day,gi,ii,item){
    const base=basePrescription(day,gi,ii,item);
    const playing=PL&&PL.day===day&&document.getElementById('player').classList.contains('on');
    const iso=playing?PL.iso:day==='skills'?todayISO():todayISO(dateForWeekday(day)),store=playing?PL.store:day==='skills'?'skillsLogs':'logs';
    const entry=LS.get(store,{})[iso],key=shiftActiveKey(iso,store,gi,ii),target=entry?.shiftTargets?.[key];
    if(target)return {...base,...target,timed:target.metric!=='reps',display:target.sets+' × '+target.reps+' '+shiftMetricLabel(null,target).toLowerCase(),edited:true};
    return base;
  };
  const baseWeightLabel=weightLabel;
  weightLabel=ex=>ex.shift?.loggingMode?'setting':ex.shift?.powerMetric==='throw'?'ball kg':ex.shift?.powerMetric==='loadedJump'?'total kg':baseWeightLabel(ex);
  let swapChoice=null;
  window.openSwap=function(){const current=PL.flat[PL.idx].ex;swapChoice=null;sheet(`<div class="grab"></div><h3>Change exercise</h3><p class="small muted">Choose a movement and review its targets. Existing sets keep their original exercise.</p><label for="shiftSwapSearch" class="fl">Search exercises</label><input class="txt" id="shiftSwapSearch" placeholder="Name, equipment or muscle"><label class="fl" for="shiftSwapCat">Category</label><select class="txt" id="shiftSwapCat">${CATS.map(([key,label])=>`<option value="${key}" ${key===current.cat?'selected':''}>${label}</option>`).join('')}</select><div id="shiftSwapList"></div><form id="shiftSwapForm"><div id="shiftSwapTargets"></div><p id="shiftSwapError" role="alert"></p><div class="shift-save"><button class="btn btn-primary" disabled>Use this exercise</button></div></form>`);
    const draw=()=>{const q=document.getElementById('shiftSwapSearch').value.toLowerCase(),cat=document.getElementById('shiftSwapCat').value;const rows=Object.entries(all()).filter(([id,e])=>!['test','ice'].includes(e.cat)&&!['SK09','SK10'].includes(e.shift?.code)&&(cat==='all'||e.cat===cat)&&(!q||[e.n,...(e.shift?.muscles||[]),...(e.shift?.equipment||[])].join(' ').toLowerCase().includes(q)));const list=document.getElementById('shiftSwapList');list.innerHTML=rows.length?rows.map(([id,e])=>`<button type="button" class="shift-choice" data-shift-id="${id}"><strong>${esc(e.n)}</strong><span>${esc(catName(e.cat))}${e.shift?' · SHIFT':''}</span></button>`).join(''):'<p>No matching exercises. Try All.</p>';for(const b of list.querySelectorAll('button'))b.onclick=()=>select(b.dataset.shiftId);};
    const select=id=>{swapChoice=id;const e=all()[id],p=prescription(PL.day,PL.flat[PL.idx].gi,PL.flat[PL.idx].ii,PL.flat[PL.idx].item),metric=e.shift?.loggingMode==='machineSpeed'?'seconds':e.shift?.loggingMode==='machineStrength'?'reps':['CO02','CO05','ST15'].includes(e.shift?.code)?'seconds':e.cat==='speed'?'distanceM':e.cat==='conditioning'||e.cat==='mobility'||e.cat==='skills'?'seconds':e.cat==='plyo'&&!['throw','loadedJump'].includes(e.shift?.powerMetric)?'contacts':'reps';document.getElementById('shiftSwapTargets').innerHTML=`<h3>${esc(e.n)}</h3><p class="small muted">${esc(e.shift?.loadConvention||'Calibrate the load for this movement.')}</p><label class="fl" for="shiftSwapSets">Sets</label><input class="txt" id="shiftSwapSets" type="number" min="1" max="20" required value="${p.sets||1}"><label class="fl" for="shiftSwapAmount">${shiftMetricLabel(null,{metric})} per set</label><input class="txt" id="shiftSwapAmount" type="number" min="0.1" step="any" required value="${metric==='reps'?p.reps||'':metric==='seconds'?20:''}"><input id="shiftSwapMetric" type="hidden" value="${metric}"><p class="small muted">Detailed per-side targets, equipment setup and symptom gates are available in the 52-week workspace.</p>`;document.querySelector('#shiftSwapForm button').disabled=false;};
    document.getElementById('shiftSwapSearch').oninput=draw;document.getElementById('shiftSwapCat').onchange=draw;draw();
    document.getElementById('shiftSwapForm').onsubmit=event=>{event.preventDefault();try{const sets=Number(document.getElementById('shiftSwapSets').value),reps=Number(document.getElementById('shiftSwapAmount').value),metric=document.getElementById('shiftSwapMetric').value;if(!Number.isInteger(sets)||sets<1||sets>20||!Number.isFinite(reps)||reps<=0)throw Error('Enter valid sets and targets.');const f=PL.flat[PL.idx],key=itemKey(f.gi,f.ii),logs=LS.get(PL.store,{}),entry=logs[PL.iso]||{day:PL.day,mode:PL.mode,block:ST.block,week:ST.week,done:false};const oldId=entry.swaps?.[key]||f.item.ex;logs[PL.iso]=shiftSwapRecord(entry,key,oldId,swapChoice,{sets,reps,metric},crypto.randomUUID());LS.set(PL.store,logs);f.ex=all()[swapChoice];closeModal();renderPlayer();}catch(error){document.getElementById('shiftSwapError').textContent=error.message;}};
  };
  const draftKey='shift-dashboard-exercise-draft';
  const readDraft=()=>{try{return JSON.parse(localStorage.getItem(draftKey)||'{}');}catch{return {};}};
  openAddExercise=function(){const d=readDraft();sheet(`<div class="grab"></div><h3>Create exercise</h3><p class="small muted" id="shiftDraftStatus">${d.n?'Draft restored from this device.':'Your draft saves automatically on this device.'}</p><form id="shiftExerciseForm"><label class="fl" for="axName">Name</label><input class="txt" id="axName" required maxlength="160" value="${esc(d.n||'')}"><label class="fl" for="axCat">Category</label><select class="txt" id="axCat">${CATS.filter(c=>!['all','test'].includes(c[0])).map(([key,label])=>`<option value="${key}" ${d.cat===key?'selected':''}>${label}</option>`).join('')}</select><label class="fl" for="axCue">Instructions and equipment</label><textarea class="txt" id="axCue" rows="5">${esc(d.cue||'')}</textarea><button class="btn btn-primary">Save exercise</button></form>`);const form=document.getElementById('shiftExerciseForm');const save=()=>{try{localStorage.setItem(draftKey,JSON.stringify({n:document.getElementById('axName').value,cat:document.getElementById('axCat').value,cue:document.getElementById('axCue').value}));document.getElementById('shiftDraftStatus').textContent='Draft saved on this device.';}catch{document.getElementById('shiftDraftStatus').textContent='Draft could not be saved. Keep this editor open.';}};form.oninput=save;form.onchange=save;form.onsubmit=event=>{event.preventDefault();const custom=LS.get('customEx',{});custom['c_'+crypto.randomUUID()]={n:esc(document.getElementById('axName').value.trim()),cat:document.getElementById('axCat').value,cue:esc(document.getElementById('axCue').value).replaceAll('\n','<br>'),ic:'⭐',custom:true};LS.set('customEx',custom);localStorage.removeItem(draftKey);closeModal();renderLibrary();};};
}
if(typeof document!=='undefined'){
  window.addEventListener('message',event=>{
    const frame=document.getElementById('shiftFrame');
    if(event.origin!==location.origin||event.source!==frame?.contentWindow||event.data?.type!=='shift-custom-exercises'||!Array.isArray(event.data.exercises))return;
    const custom=LS.get('customEx',{});
    for(const e of event.data.exercises){if(!e.custom||!e.id||!e.name)continue;const escape=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));custom['shift-'+e.id]={n:escape(e.name),cat:({power:'plyo',skill:'skills',sport:'ice',test:'test'})[e.category]||e.category,ic:'⭐',custom:true,shift:e,cue:(e.cues||[]).map(escape).join('<br>')};}
    if(event.data.exercises.length){LS.set('customEx',custom);if(document.getElementById('p-library').classList.contains('active'))renderLibrary();}
  });
}
if(typeof document!=='undefined'){
  const originalPlayer=renderPlayer;
  renderPlayer=function(){originalPlayer();if(!PL)return;const f=PL.flat[PL.idx],base=itemKey(f.gi,f.ii),entry=LS.get(PL.store,{})[PL.iso]||{},active=entry.shiftActive?.[base]||base;
    const old=Object.entries(entry.shiftSlots||{}).filter(([key,meta])=>key!==active&&meta.baseKey===base&&(entry.sets?.[key]||[]).length);
    if(old.length){const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));document.getElementById('plBody').insertAdjacentHTML('beforeend','<details class="card"><summary>Earlier exercise entries preserved</summary>'+old.map(([key,meta])=>'<h4>'+escape((EX[meta.exId]||LS.get('customEx',{})[meta.exId])?.n||meta.exId)+'</h4>'+entry.sets[key].map((s,i)=>'<p class="small">Set '+(i+1)+': '+escape(s.w??'unrecorded')+' recorded load / setting · '+escape(s.r??'unrecorded')+' '+escape(meta.metric||'reps / time')+(s.done?' · done':'')+'</p>').join('')).join('')+'</details>');}
  };
  const info=document.createElement('div');info.className='card note small';info.innerHTML='The dashboard plan and SHIFT workspace keep separate workout records. Use <button class="btn btn-ghost" onclick="openShiftWorkspace(\'settings\')">SHIFT data & backups</button> to import your old SHIFT JSON or export the 52-week tracker. Its optional sync is configured separately. The existing dashboard cloud connection is unchanged.';
  document.getElementById('p-more').prepend(info);
}
if(typeof document!=='undefined'){
  const legacyTargetEditor=openEditTarget;
  openEditTarget=function(){
    const f=PL.flat[PL.idx],key=shiftActiveKey(PL.iso,PL.store,f.gi,f.ii),logs=LS.get(PL.store,{}),target=logs[PL.iso]?.shiftTargets?.[key];
    if(!target)return legacyTargetEditor();
    const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const draftKey='shift-native-target:'+PL.store+':'+PL.iso+':'+key;
    let d;try{d=JSON.parse(localStorage.getItem(draftKey)||'null');}catch{}
    sheet(`<div class="grab"></div><h3>Edit ${escape(f.ex.n)}</h3><p class="small muted" id="shiftTargetDraft">${d?'Draft restored from this device.':'These targets apply only to this workout.'}</p><form id="shiftTargetForm"><label class="fl" for="shiftTargetSets">Sets</label><input class="txt" id="shiftTargetSets" type="number" min="1" max="20" required value="${escape(d?.sets??target.sets)}"><label class="fl" for="shiftTargetAmount">${shiftMetricLabel(null,target)} per set</label><input class="txt" id="shiftTargetAmount" type="number" min="0.1" step="any" required value="${escape(d?.amount??target.reps)}"><p id="shiftTargetError" role="alert"></p><button class="btn btn-primary">Save target</button></form>`);
    const form=document.getElementById('shiftTargetForm');form.oninput=()=>{try{localStorage.setItem(draftKey,JSON.stringify({sets:document.getElementById('shiftTargetSets').value,amount:document.getElementById('shiftTargetAmount').value}));document.getElementById('shiftTargetDraft').textContent='Draft saved on this device.';}catch{document.getElementById('shiftTargetDraft').textContent='Draft could not be saved. Keep this editor open.';}};
    form.onsubmit=event=>{event.preventDefault();const sets=Number(document.getElementById('shiftTargetSets').value),reps=Number(document.getElementById('shiftTargetAmount').value);if(!Number.isInteger(sets)||sets<1||sets>20||!Number.isFinite(reps)||reps<=0){document.getElementById('shiftTargetError').textContent='Enter valid sets and targets.';return;}logs[PL.iso].shiftTargets[key]={...target,sets,reps};LS.set(PL.store,logs);localStorage.removeItem(draftKey);closeModal();renderPlayer();};
  };
}
