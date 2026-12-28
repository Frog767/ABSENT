'use strict'
// Original field planning, shared inventory and supply board declarations.
function fieldReturnTarget(){
 if(!isCountySandbox()||g.free.cellarSession||dist(g.p,[0,0])>38)return null
 const h=firHomes.find(claimed)
 if(h?firInside(g.p)===h:nearby()===0)return null
 const target=localWalkTarget(h?'house-'+h.id:'point-0')
 if(!target)return null
 const direct=dist(g.p,normalizedTownTarget(...target.p))
 if(direct<.8)return null
 return {...target,name:h?h.name+' approach':'Red Pine Diner',direct:Math.round(direct),marked:g.free.localWalk===target.id}
}

// Only the existing starting base and actual recorded roofed refuges
 // enter this short emergency list. Distance is direct, never a safety map.
function fieldShelterChoices(){
 if(!isCountySandbox()||g.free.cellarSession)return []
 const base=localWalkTarget('point-0'),rows=[]
 if(base)rows.push({id:'base',site:0,kind:'base',name:'Red Pine Diner',p:base.p.slice(),status:'Shared starting base · Check actual openings and safety.'})
 for(const q of knownShelterRows())rows.push({id:'house:'+q.id,site:0,kind:'house',name:q.name,p:q.p.slice(),status:(q.home?'Current home · ':'Recorded private shelter · ')+'Door '+q.door+' / window '+q.window,house:q.id})
 for(const q of knownRegionalShelters())rows.push({id:'region:'+q.site,site:q.site,kind:'region',name:q.name,p:q.p.slice(),status:'Recorded '+q.roof.toLowerCase()+' roof · Door '+q.door+(q.hatch?' · Hatch '+q.hatch:'')+(q.cot?' · Fitted cot':'' )})
 return rows.map(q=>({...q,direct:dist(g.p,q.p),local:q.site===0?dist(g.p,[0,0])<=38:here().site===q.site})).sort((a,b)=>a.direct-b.direct||a.id.localeCompare(b.id)).slice(0,4)
}
function fieldShelterDistance(n){return n>=1000?(n/1000).toFixed(2)+' km':Math.round(n)+' m'}
function fieldShelterMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox()||g.free.cellarSession)return back()
 const owner=g,b=g.free,list=fieldShelterChoices(),quiet=shelterQuiet(),again=()=>fieldShelterMenu(back,backLabel)
 const body='<div class="field-report-body">'+list.map((q,i)=>'<section class="field-report-card"><h3>'+(i===0?'Nearest recorded · ':'')+safe(q.name)+'</h3><div class="field-report-row"><strong>'+fieldShelterDistance(q.direct)+' direct</strong><span>'+safe(districts[q.site][2])+'</span></div><p class="field-report-hint">'+safe(q.status)+'</p></section>').join('')+'<section class="field-report-card"><p class="field-report-hint">Only Red Pine and shelters you actually recorded appear. The nearest roof is not necessarily secure or warm. Distance is not a route length; check the actual entrances and nearby infected. A route review never moves the survivor by itself.</p>'+(quiet?'':'<p class="field-report-hint caution">Nearby danger · Make distance before reviewing a route.</p>')+'</section></div>'
 const rows=[[backLabel,back],...list.map(q=>[(q.local?'Mark approach · ':'Review county route · ')+safe(q.name),quiet?()=>{
  if(g!==owner||g.free!==b||g.free.cellarSession||!shelterQuiet())return again()
  const live=fieldShelterChoices().find(r=>r.id===q.id)
  if(!live||live.local!==q.local)return again()
  if(!live.local)return travel(live.site,live.kind==='region')
  if(live.kind==='region'){markCountyRoom(live.site);save();return}
  if(live.kind==='house')return markShelter(live.house,again)
  const target=localWalkTarget('point-0');if(target)return selectLocalWalk(target.id,...target.p,target.label)
 }:null]),['Resume',play]]
 show('pack',fieldReportHead('Blackwater · Recorded shelter','Find cover','Closest actual known approaches')+body,rows,'',fieldReportLayout)
}
// The established watch has a real scheduled 22:00 pressure check.
// Forecast from its saved condition and actual recorded grounds; never
// remotely inspect or repair a door, assign a resident, or assume safety.
function fieldBaseSafetyFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.security)return null
 const at=(Math.floor((b.minutes-1320)/1440)+1)*1440+1320,p=securityNightProjection(b,at),sec=b.security,door=redPineDoorState(b),local=nearby()===0&&!b.cellarSession
 if(!p)return null
 const critical=sec.condition===0||p.condition===0&&p.loss>0||!!door?.broken
 return {at,day:p.day,watch:sec.condition,watchAfter:p.condition,fence:sec.fence?.condition??null,fenceAfter:p.fence,door:door?{closed:door.closed,broken:door.broken,wear:door.wear,after:p.doorAwayWear}:null,pressure:p.pressure,loss:p.loss,rain:p.rain,guard:p.guard,tidy:p.tidy,bodies:p.bodyCount??0,bodyPressure:p.bodyPressure??0,critical,local,quiet:local&&shelterQuiet(),packScrap:g.scrap,lockerScrap:b.store.scrap}
}
// Current wear only: the exact existing manual repairs needed for
// a fully restored installed perimeter. Future pressure is not included.
function fieldPerimeterRepairFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.security)return null
 const sec=b.security,door=redPineDoorState(b),watch=Math.max(0,3-sec.condition),fence=sec.fence?Math.max(0,2-sec.fence.condition):0,tool=toolInPack('workHammer'),fast=Math.min(watch,Math.max(0,Math.floor(tool?.left||0)))
 const rows=[]
 if(watch)rows.push({name:'Watch · '+watch+' repair'+(watch===1?'':'s'),scrap:watch,minutes:watch*15,fastMinutes:(watch-fast)*15+fast*5,toolWear:fast})
 if(fence)rows.push({name:'Fence · '+fence+' repair'+(fence===1?'':'s'),scrap:fence,minutes:fence*15,fastMinutes:fence*15,toolWear:0})
 if(door?.wear)rows.push({name:door.broken?'Restore diner door':'Repair diner door',scrap:door.broken?2:1,minutes:door.broken?30:15,fastMinutes:door.broken?30:15,toolWear:0})
 const total=rows.reduce((n,r)=>n+r.scrap,0),minutes=rows.reduce((n,r)=>n+r.minutes,0),fastMinutes=rows.reduce((n,r)=>n+r.fastMinutes,0),pack=Math.max(0,Math.floor(g.scrap||0)),locker=Math.max(0,Math.floor(b.store.scrap||0))
 return {rows,total,minutes,fastMinutes,pack,locker,missing:Math.max(0,total-pack),toolWear:fast,doorOpenAfter:!!door?.broken}
}
// Separate the immediate watch condition needed to retain one level
// after the CURRENT projected check from full installed-component repairs.
// This does not assume future duties, fence repairs or safe salvage.
function fieldWatchRepairLeadFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.security||b.cellarSession)return null
 const safety=fieldBaseSafetyFacts(b),repair=fieldPerimeterRepairFacts(b)
 if(!safety||!repair?.total)return null
 const max=3-safety.watch,needed=Math.max(0,safety.loss+1-safety.watch),possible=needed<=max
 const minimum=possible?needed:null,remaining=minimum===null?null:Math.max(0,safety.watch+minimum-safety.loss)
 const town=here().site===0&&Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5
 const fittings=repair.missing?fieldFittingSources(b):[]
 return {minimum,remaining,possible,watch:safety.watch,loss:safety.loss,at:safety.at,full:repair.total,missing:repair.missing,pack:repair.pack,locker:repair.locker,town,fittings,readiness:repair.missing?fieldFittingReadiness(b):[]}
}
function fieldWatchRepairLeadCard(q){
 if(!q)return ''
 return '<section class="field-report-card"><h3>Before tonight’s check</h3><div class="field-report-row'+(!q.possible||q.minimum>q.pack?' caution':'')+'"><strong>'+(q.possible?(q.minimum?'Minimum '+q.minimum+' watch repair'+(q.minimum===1?'':'s'):'Watch retains a level now'):'Even a full watch may be exhausted')+'</strong><span>'+(q.possible?q.remaining+'/3 after check':'Review other protection')+'</span></div><p class="field-report-hint">'+(q.possible?'Current pressure only; repairing the watch '+q.minimum+' time'+(q.minimum===1?'':'s')+' uses '+q.minimum+' carried scrap. Full installed repairs still need '+q.full+' scrap.':'Projected wear exceeds what watch repairs alone can retain. Review the fence, actual resident duties and other shelter.')+' New pressure or repairs may change the result.</p>'+(q.fittings.length?'<h3>Known loose fittings</h3>'+q.fittings.map(r=>'<div class="field-report-row"><strong>'+safe(r.name)+'</strong><span>1 scrap · '+r.minutes+' min</span></div><p class="field-report-hint">'+(r.tool?safe(r.tool)+' '+r.left+' condition left; work costs one.':'Need a usable carried tool.')+'</p>').join('')+'<p class="field-report-hint">These are previously searched empty cupboards, not ordinary stored scrap. Reach each actual cupboard, then choose to recover its one finite fitting. '+(q.town?'A local approach can be marked.':'Return to Four Corners before marking a local approach.')+' No safety or future salvage is guaranteed.</p>':'')+'</section>'+fieldFittingReadinessMarkup(q.readiness)
}
function fieldBaseSafetyMenu(back=firstDayPlan,backLabel='Back to field plan'){
 const owner=g,b=g.free,q=fieldBaseSafetyFacts(b),again=()=>fieldBaseSafetyMenu(back,backLabel)
 if(!q)return back()
 const date='D'+q.day+' · '+clockLabel(q.at),door=q.door,local=q.local&&q.quiet,repair=fieldPerimeterRepairFacts(b),leads=fieldWatchRepairLeadFacts(b)
 const body='<div class="field-report-body"><section class="field-report-card"><h3>Next watch check · '+safe(date)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Watch',q.watch+'/3 → '+q.watchAfter+'/3','',q.watchAfter===0)+fieldReportMetric('Fence',q.fence===null?'Unbuilt':q.fence+'/2 → '+q.fenceAfter+'/2','',q.fenceAfter===0)+fieldReportMetric('Door',door?(redPineDoorMax-door.wear)+'/4':'Unbuilt','',!!door?.broken)+'</div><p class="field-report-hint'+(q.critical?' caution':'')+'">'+(q.critical?'Watch may be exhausted or the entrance is already broken. Review actual local repairs before relying on the base.':'The current projected watch retains condition. This is not a safety guarantee.')+(door?' Door '+(door.broken?'broken':door.closed?'shut':'open')+'; if away at the check, '+(redPineDoorMax-door.after)+'/4 impacts remaining.':'')+'</p></section><section class="field-report-card"><h3>Recorded pressure</h3><div class="field-report-row"><strong>Base 1 · Rain +'+q.rain+' · Bodies +'+q.bodyPressure+'</strong><span>Watch −'+q.guard+' · Refuse −'+q.tidy+'</span></div><div class="field-report-row"><strong>Pressure '+q.pressure+' · Watch wear '+q.loss+'</strong><span>'+q.bodies+' recorded '+(q.bodies===1?'body':'bodies')+' near Red Pine</span></div><p class="field-report-hint">Only completed duties count. Future meals, repairs, patrols, attacks and work are not guaranteed.</p></section><section class="field-report-card"><h3>Repair materials</h3><div class="field-report-grid two">'+fieldReportMetric('Pack scrap',q.packScrap)+fieldReportMetric('Locker scrap',q.lockerScrap)+'</div><p class="field-report-hint">'+(local?'The original watch and fence actions require carried scrap; the diner door must be worked on at its clear interior threshold.':'Remote record only. Return to a quiet Red Pine before managing actual repairs.')+' This review spends nothing and never advances time.</p>'+(repair?.total?'<div class="field-report-row"><strong>Current repairs · '+repair.total+' scrap</strong><span>'+repair.minutes+' min</span></div>'+repair.rows.map(r=>'<div class="field-report-row"><strong>'+safe(r.name)+'</strong><span>'+r.scrap+' scrap · '+r.minutes+' min</span></div>').join('')+'<p class="field-report-hint'+(repair.missing?' caution':'')+'">'+(repair.missing?repair.missing+' scrap missing from pack. ':'Current pack covers this repair budget. ')+(repair.toolWear?repair.fastMinutes+' min if using '+repair.toolWear+' remaining work hammer condition for watch repairs. ':'')+(repair.doorOpenAfter?'A restored broken door starts open. ':'')+'Current installed wear only; future damage and resident repairs are not assumed.</p>':'<p class="field-report-hint">No repairs currently required for installed perimeter components.</p>')+'</section>'+fieldWatchRepairLeadCard(leads)+'</div>'
 const rows=[[backLabel,back]]
 if(repair?.total)rows.push(['Review pack goals for current repairs',()=>{if(g!==owner||g.free!==b||JSON.stringify(fieldPerimeterRepairFacts(b))!==JSON.stringify(repair))return again();projectPackGoalsMenu('current repairs',[{key:'scrap',need:repair.total}],()=>g===owner&&g.free===b&&JSON.stringify(fieldPerimeterRepairFacts(b))===JSON.stringify(repair),again)}])
 if(local)rows.push(['Open local perimeter watch',()=>{const live=fieldBaseSafetyFacts(b);if(g!==owner||g.free!==b||!live?.local||!live.quiet)return again();securityMenu()}])
 else if(q.local)rows.push(['Nearby danger · Clear before work',null])
 else if(!b.cellarSession&&dist(g.p,[0,0])>38)rows.push(['Review county return',()=>{if(g!==owner||g.free!==b||!fieldBaseSafetyFacts(b)||b.cellarSession||dist(g.p,[0,0])<=38)return again();travel(0)}])
 else if(!b.cellarSession){const target=fieldReturnTarget();if(target)rows.push(['Mark local return walk',()=>{if(g!==owner||g.free!==b||!fieldBaseSafetyFacts(b)||!shelterQuiet())return again();const live=fieldReturnTarget();if(!live||live.id!==target.id)return again();selectLocalWalk(live.id,...live.p,live.label)}])}
 if(leads?.town&&shelterQuiet())for(const f of leads.fittings)rows.push(['Mark repair fittings at '+f.mark,()=>{
  if(g!==owner||g.free!==b||!shelterQuiet()||JSON.stringify(fieldWatchRepairLeadFacts(b))!==JSON.stringify(leads))return again()
  const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)
 }])
 if(leads?.town&&shelterQuiet())for(const f of leads.readiness.filter(r=>r.state==='occupied'))rows.push(['Mark checked cabinet at '+f.mark,()=>{
  if(g!==owner||g.free!==b||!shelterQuiet()||JSON.stringify(fieldWatchRepairLeadFacts(b))!==JSON.stringify(leads))return again()
  const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)
 }])
 if(repair?.missing&&!b.cellarSession&&shelterQuiet())rows.push(['Review recorded repair scrap',()=>{if(g!==owner||g.free!==b||!shelterQuiet()||JSON.stringify(fieldPerimeterRepairFacts(b))!==JSON.stringify(repair))return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('scrap',again)}])
 rows.push(['Resume',play]);show('pack',fieldReportHead('Red Pine · Recorded base conditions','Before nightfall',q.local?'Local watch review':'Remote watch record')+body,rows,'',fieldReportLayout)
}
// The starting diner has a roof, not an automatic lockable entrance.
 // Show the actual remaining existing project requirements before an outing.
function fieldEntranceProject(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||nearby()!==0)return null
 const door=redPineDoorState(b),watch=!!b.security
 if(door)return {status:door.broken?'Broken':door.closed?'Shut':'Open',watch,door:true,wear:door.wear,scrap:0,fuse:0,minutes:0,packScrap:g.scrap,packFuse:g.parts,quiet:shelterQuiet(),near:redPineDoorNear(),occupied:redPineDoorOccupied(!door.closed),obstruction:redPineDoorObstruction(!door.closed)}
 return {status:'Unfitted',watch,door:false,wear:null,scrap:watch?2:4,fuse:1,minutes:watch?35:65,packScrap:g.scrap,packFuse:g.parts,quiet:shelterQuiet()}
}
// Optional combined material budget for the original local projects. Keep
// pack, shared locker and other recorded supplies separate; no reservation.
// Distinguish known, not-yet-worked salvage from ordinary recorded stock.
// Only a previously searched empty cupboard can supply this optional lead.
function fieldFittingSources(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return []
 const houses=firHomes.flatMap(h=>{
  const s=firState(h),stock=s?.stock?.[1]
  if(!stock)return []
  const q=firFittingsQuote(h,1,stock,b)
  if(!q)return []
  return [{id:h.id,mark:h.name,target:'house-'+h.id,name:h.name+' · Cupboard',tool:q.tool,left:q.left,scrap:1,minutes:firFittingsMinutes}]
 })
 const town=[0,2].flatMap(i=>{const q=townFittingsQuote(i,b);if(!q)return [];const mark=i===0?'Red Pine':'Blackwater garage';return [{id:'town-'+i,mark,target:'point-'+i,name:mark+' · '+(i===0?'Pantry':'Parts bench'),tool:q.tool,left:q.left,scrap:1,minutes:firFittingsMinutes}]})
 return [...houses,...town]
}
// Explain inspected sources that are not yet eligible for the original
// finite work. No unsearched cupboards or unknown gear are enumerated.
function fieldFittingReadiness(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return []
 const rows=[]
 for(const h of firHomes){const s=firState(h),stock=s?.stock?.[1];if(!s?.visited||!stock)continue
  const units=lootSnapshot(stock).total,state=s.fittingsSalvaged?'spent':s.stove?'fitted':units?'occupied':'ready'
  rows.push({name:h.name+' · Cupboard',mark:h.name,target:'house-'+h.id,state,units,gear:0})
 }
 for(const i of [0,2]){const stock=b.stock?.[i];if(!stock)continue
  const mark=i===0?'Red Pine':'Blackwater garage',units=lootSnapshot(stock).total,gear=kitIds('t'+i).length,spent=b[i===0?'pantryFittingsSalvaged':'garageFittingsSalvaged']===true
  rows.push({name:mark+' · '+(i===0?'Pantry':'Parts bench'),mark,target:'point-'+i,state:spent?'spent':units||gear?'occupied':'ready',units,gear})
 }
 return rows
}
function fieldFittingReadinessMarkup(rows){
 const other=(rows||[]).filter(r=>r.state!=='ready')
 if(!other.length)return ''
 const wording=r=>r.state==='spent'?'Fitting already recovered':r.state==='fitted'?'Fitted cooking station · not eligible':(r.units?r.units+' ordinary unit'+(r.units===1?'':'s'):'No ordinary stock')+(r.gear?' · '+r.gear+' individual gear item'+(r.gear===1?'':'s'):'')+' · Clear cabinet first'
 return '<section class="field-report-card"><h3>Inspected fitting readiness</h3>'+other.map(r=>'<div class="field-report-row"><strong>'+safe(r.name)+'</strong><span>'+safe(wording(r))+'</span></div>').join('')+'<p class="field-report-hint">Only actual previously checked containers appear. Occupied cabinets are not ready to salvage. Already recovered fittings and fitted stations are not counted as stock or available material.</p></section>'
}
function fieldHomeMaterials(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return null
 const local=nearby()===0
 // Away from home, only an established or actually checked starting base
 // has a recorded project budget. No remote inspection or construction.
 if(!local&&!b.stock?.[0]&&!b.helped&&!b.filter&&!b.security)return null
 const entrance={door:!!redPineDoorState(b),watch:!!b.security},projects=[]
 if(!b.filter)projects.push({name:'Rain filter',scrap:2,parts:1,minutes:0})
 if(entrance&&!entrance.door){
  if(!entrance.watch)projects.push({name:'Watch post',scrap:2,parts:0,minutes:30})
  projects.push({name:'Fit diner door',scrap:2,parts:1,minutes:35})
 }
 if(!projects.length)return null
 const ledger=supplyLedgerRows(b),materials=['scrap','parts'].map(key=>{
  const need=projects.reduce((n,p)=>n+p[key],0),carried=Math.max(0,Math.floor(g[key]||0)),locker=Math.max(0,Math.floor(b.store[key]||0)),other=ledger.filter(r=>r.id!=='locker').reduce((n,r)=>n+r.amounts[key],0)
  return {key,need,carried,locker,other,missing:Math.max(0,need-carried),afterLocker:Math.max(0,need-carried-locker)}
 })
 const load=loadUnits(),capacity=kitCapacity(),added=materials.reduce((n,q)=>n+q.missing*(q.key==='scrap'?2:1),0)
 return {projects,materials,load,capacity,added,projected:load+added,quiet:shelterQuiet(),local,fittings:materials[0].missing?fieldFittingSources(b):[],readiness:materials[0].missing?fieldFittingReadiness(b):[],town:here().site===0&&Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5}
}
// Optional next catchment project after the initial filter and entrance
// are finished. Separate this actual upgrade from the core project budget,
// and distinguish the construction clock from the next scheduled rain.
function fieldRainExpansionFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||!b.filter||b.rainCatchment)return null
 const minutes=45,now=b.minutes,at=b.nextRain,validRain=Number.isFinite(at)&&at>now,left=filterLeft(b),currentRate=rainCatchRate(b),futureRate=3,oldClean=Math.min(currentRate,left)
 const finishesBeforeRain=validRain&&now+minutes<at,newClean=finishesBeforeRain?Math.min(futureRate,left):oldClean
 const local=nearby()===0,quiet=shelterQuiet(),ledger=supplyLedgerRows(b)
 const materials=[['scrap',3],['parts',1]].map(([key,need])=>{
  const carried=Math.max(0,Math.floor(g[key]||0)),locker=Math.max(0,Math.floor(b.store[key]||0)),other=ledger.filter(r=>r.id!=='locker').reduce((n,r)=>n+r.amounts[key],0)
  return {key,need,carried,locker,other,missing:Math.max(0,need-carried)}
 })
 const added=materials.reduce((n,o)=>n+o.missing*(o.key==='scrap'?2:1),0),load=loadUnits(),capacity=kitCapacity()
 return {minutes,now,at,validRain,left,currentRate,futureRate,oldClean,newClean,finishesBeforeRain,local,quiet,materials,load,capacity,added,ready:local&&quiet&&materials.every(m=>!m.missing),fittings:materials[0].missing?fieldFittingSources(b):[],readiness:materials[0].missing?fieldFittingReadiness(b):[],town:here().site===0&&Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5}
}
// Explicitly translate real project requirements into the existing
// carried-minimum planning system. Higher existing goals stay intact.
function projectPackGoalQuote(b,materials){
 if(!isCountySandbox()||g.free!==b||!Array.isArray(materials)||!materials.length)return null
 const rows=materials.filter(m=>['scrap','parts'].includes(m.key)&&Number.isInteger(m.need)&&m.need>0&&m.need<=20).map(m=>{
  const before=packGoalValue(m.key,b),after=Math.max(before,m.need),carried=Math.max(0,Math.floor(g[m.key]||0))
  return {key:m.key,need:m.need,before,after,carried,missing:Math.max(0,after-carried)}
 })
 if(!rows.length)return null
 const added=rows.reduce((n,r)=>n+r.missing*(r.key==='scrap'?2:1),0),load=loadUnits(),capacity=kitCapacity()
 return {rows,added,load,capacity,changed:rows.some(r=>r.after!==r.before)}
}
function projectPackGoalsMenu(title,materials,verify,back){
 const owner=g,b=g.free,q=projectPackGoalQuote(b,materials)
 if(!q||!verify())return back()
 const current=()=>g===owner&&g.free===b&&verify()&&JSON.stringify(projectPackGoalQuote(b,materials))===JSON.stringify(q)
 const cards=q.rows.map(r=>'<div class="field-report-row"><strong>'+safe(goods[r.key])+'</strong><span>Goal '+(r.before||'Off')+' → '+r.after+'</span></div><p class="field-report-hint">Project '+r.need+' · Actual pack '+r.carried+' · '+r.missing+' missing for the new target.</p>').join('')
 show('pack',fieldReportHead('Pack goals · Project planning','Pack for '+title,'No automatic collection')+'<div class="field-report-body"><section class="field-report-card">'+cards+'</section><section class="field-report-card"><h3>Actual carrying estimate</h3><div class="field-report-row'+(q.load+q.added>q.capacity?' caution':'')+'"><strong>Current load '+q.load+'/'+q.capacity+'</strong><span>With missing project goals '+(q.load+q.added)+'/'+q.capacity+'</span></div><p class="field-report-hint">Other existing pack goals are untouched, and higher material goals are never lowered. No supplies are reserved, collected or discarded.</p></section></div>',[['Back',back],[q.changed?'Apply project pack goals':'Project targets already covered',q.changed?()=>{
  if(!current())return back()
  const goals=b.packGoals??={};for(const r of q.rows)goals[r.key]=r.after
  save();packGoalsMenu(back)
 }:null],['Review existing pack goals',()=>{if(current())packGoalsMenu(back);else back()}]],'',fieldReportLayout)
}
function fieldRainExpansionMenu(back=firstDayPlan,backLabel='Back to field plan'){
 const owner=g,b=g.free,q=fieldRainExpansionFacts(b),again=()=>fieldRainExpansionMenu(back,backLabel)
 if(!q)return back()
 const current=()=>g===owner&&g.free===b&&JSON.stringify(fieldRainExpansionFacts(b))===JSON.stringify(q)
 const when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 const cards='<div class="field-report-body"><section class="field-report-card"><h3>Original catchment upgrade</h3><div class="field-report-grid three">'+fieldReportMetric('Current rate',q.currentRate,' bottles')+fieldReportMetric('After fitting',q.futureRate,' bottles')+fieldReportMetric('Work',q.minutes,' min')+'</div><p class="field-report-hint">Future rain can collect up to one extra bottle. The same finite filter has '+q.left+'/'+filterCapacity+' remaining uses. A clogged filter will not produce more clean water until serviced.</p>'+(q.validRain?'<div class="field-report-row"><strong>Next rain · '+when(q.at)+'</strong><span>'+q.oldClean+' → '+q.newClean+' clean</span></div><p class="field-report-hint">'+(q.finishesBeforeRain?'If the existing project were fitted immediately and no other water work intervened, the next rain would use the larger catchment.':'Even if fitted immediately, rain during the 45-minute work uses the old catchment.')+' This is conditional, not collected or reserved stock.</p>':'<p class="field-report-hint">Next rain is not reliably scheduled.</p>')+'</section>'+q.materials.map(m=>'<section class="field-report-card"><h3>'+safe(goods[m.key])+'</h3><div class="field-report-grid three">'+fieldReportMetric('Need',m.need)+fieldReportMetric('Pack',m.carried)+fieldReportMetric('Missing',m.missing,'',m.missing>0)+'</div><div class="field-report-row"><strong>Shared locker '+m.locker+'</strong><span>Other recorded '+m.other+'</span></div></section>').join('')+'<section class="field-report-card"><h3>Known optional fitting salvage</h3>'+(q.fittings.length?q.fittings.map(f=>'<div class="field-report-row"><strong>'+safe(f.name)+'</strong><span>1 scrap · '+f.minutes+' min</span></div><p class="field-report-hint">'+(f.tool?safe(f.tool)+' '+f.left+' condition remaining; work costs one.':'Need a usable carried tool.')+'</p>').join('')+'<p class="field-report-hint">Known separate fitting work, never counted as ordinary stored scrap. Reach the actual source.</p>':'<p class="field-report-hint">No remaining known fitting work needed or recorded.</p>')+'</section>'+fieldFittingReadinessMarkup(q.readiness)+'<section class="field-report-card"><h3>Actual carrying budget</h3><div class="field-report-row'+(q.load+q.added>q.capacity?' caution':'')+'"><strong>Load '+q.load+'/'+q.capacity+'</strong><span>With missing material '+(q.load+q.added)+'/'+q.capacity+'</span></div><p class="field-report-hint">Scrap counts double. '+(q.local?'Original local upgrade requires three carried scrap and one fuse.':'Remote record only. Return to Red Pine to fit the actual project.')+' Nothing is collected or spent by this review.</p></section></div>'
 const rows=[[backLabel,back],['Review pack goals for catchment',()=>{if(!current())return again();projectPackGoalsMenu('rain catchment',q.materials,current,again)}]]
 if(q.town&&q.quiet)for(const f of q.fittings)rows.push(['Mark fittings at '+f.mark,()=>{if(!current())return again();const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)}])
 if(q.town&&q.quiet)for(const f of q.readiness.filter(r=>r.state==='occupied'))rows.push(['Mark checked cabinet at '+f.mark,()=>{if(!current())return again();const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)}])
 if(q.local&&q.quiet)rows.push(['Open water station upgrades',()=>{if(!current())return again();panelTabs['water-shell']=2;waterStation()}])
 if(q.local&&q.quiet&&q.materials.some(m=>m.missing&&m.locker))rows.push(['Review shared locker',()=>{if(!current())return again();locker()}])
 if(q.quiet)for(const m of q.materials)if(m.missing)rows.push(['Find recorded '+goods[m.key].toLowerCase(),()=>{if(!current())return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(m.key,again)}])
 rows.push(['Resume',play])
 show('pack',fieldReportHead('Red Pine · Optional water project','Room for rain','Actual catchment material and clock review')+cards,rows,'',fieldReportLayout)
}
function fieldHomeMaterialsMenu(back=firstDayPlan){
 const owner=g,b=g.free,q=fieldHomeMaterials(b),again=()=>fieldHomeMaterialsMenu(back)
 if(!q||!q.quiet)return back()
 const guard=()=>g===owner&&g.free===b&&JSON.stringify(fieldHomeMaterials(b))===JSON.stringify(q)
 const fittingsCard=q.fittings.length?'<section class="field-report-card"><h3>Known optional fitting salvage</h3>'+q.fittings.map(r=>'<div class="field-report-row"><strong>'+safe(r.name)+'</strong><span>1 scrap · '+r.minutes+' min</span></div><p class="field-report-hint">'+(r.tool?safe(r.tool)+' '+r.left+' condition remaining; work costs one.':'Need a usable carried crowbar or hammer.')+'</p>').join('')+'<p class="field-report-hint">Only already searched empty cupboards and cabinets appear here. These fittings are not counted as ordinary scrap in the budget; reach the actual cupboard and explicitly recover them. '+(q.town?'A local approach can be marked; it is not a safety guarantee.':'Return to Four Corners before marking a local approach.')+'</p></section>':''
 const body='<div class="field-report-body"><section class="field-report-card"><h3>Remaining projects</h3>'+q.projects.map(p=>'<div class="field-report-row"><strong>'+safe(p.name)+'</strong><span>'+p.scrap+' scrap'+(p.parts?' · '+p.parts+' fuse':'')+'</span></div>').join('')+'<p class="field-report-hint">Combined material budget, not an automatic build order.</p></section>'+q.materials.map(m=>'<section class="field-report-card"><h3>'+safe(goods[m.key])+'</h3><div class="field-report-grid three">'+fieldReportMetric('Need',m.need)+fieldReportMetric('Pack',m.carried)+fieldReportMetric('Missing',m.missing,'',m.missing>0)+'</div><div class="field-report-row"><strong>Shared locker '+m.locker+'</strong><span>Other recorded '+m.other+'</span></div><p class="field-report-hint">'+(m.missing===0?'Already carried for the remaining projects.':m.afterLocker?m.afterLocker+' still needed after shared locker stock.':'The recorded locker covers the missing material.')+' Unsearched stock is excluded.</p></section>').join('')+fittingsCard+fieldFittingReadinessMarkup(q.readiness)+'<section class="field-report-card"><h3>Carrying all remaining material</h3><div class="field-report-grid three">'+fieldReportMetric('Now',q.load+'/'+q.capacity)+fieldReportMetric('Added load',q.added)+fieldReportMetric('Then',q.projected+'/'+q.capacity,'',q.projected>q.capacity)+'</div><p class="field-report-hint">'+(q.projected>q.capacity?(q.added?'Heavy by '+(q.projected-q.capacity)+' if carried together. Consider separate trips or building one project first.':'Already heavy by '+(q.projected-q.capacity)+'. Consider building one project first or storing supplies.'):'Within the current backpack capacity.')+' Scrap counts double. No material is collected or spent by this review.</p></section></div>'
 const rows=[['Back to field plan',back],['Review pack goals for home projects',()=>{if(!guard())return again();projectPackGoalsMenu('home projects',q.materials,guard,again)}]]
 if(q.local&&q.materials.some(m=>m.missing&&m.locker))rows.push(['Review shared locker',()=>{if(!guard())return again();locker()}])
 for(const m of q.materials)if(m.missing)rows.push(['Find recorded '+goods[m.key].toLowerCase(),()=>{if(!guard())return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(m.key,again)}])
 if(q.town)for(const f of q.fittings)rows.push(['Mark fittings at '+f.mark,()=>{if(!guard())return again();const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)}])
 if(q.town)for(const f of q.readiness.filter(r=>r.state==='occupied'))rows.push(['Mark checked cabinet at '+f.mark,()=>{if(!guard())return again();const target=localWalkTarget(f.target);if(!target)return again();selectLocalWalk(target.id,...target.p,target.label)}])
 rows.push(['Resume',play]);show('pack',fieldReportHead('Red Pine · Project budget','Materials for home',q.local?'Actual pack and recorded storage':'Remote record · No collection at a distance')+body,rows,'',fieldReportLayout)
}
// Read actual accepted invitations, never unknown survivors or their
// unrecorded whereabouts. The first breakfast is after the actual arrival.
function fieldArrivalFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 const names={len:'Len',dee:'Dee',rhea:'Rhea',noel:'Noel',inez:'Inez'},next=nextBreakfast()
 return Object.entries(names).flatMap(([key,name])=>{
  const at=b[key]?.arrives
  if(!Number.isFinite(at)||at<=b.minutes)return []
  const breakfast=next+Math.max(0,Math.ceil((at-next)/1440))*1440
  return [{key,name,at,remaining:Math.ceil(at-b.minutes),breakfast}]
 }).sort((a,c)=>a.at-c.at||a.key.localeCompare(c.key))
}
// Read the actual carried condition and kit, without predicting combat.
function fieldDepartureFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b)return null
 const held=readyWeapon(),p=held&&patterns[held.type],load=loadUnits(),capacity=kitCapacity()
 return {health:g.hp,dressings:Math.max(0,Math.floor(g.kits||0)),bleeding:openBleeding(b),held:p?{name:p[0],left:held.left,max:p[3]}:null,load,capacity,excess:Math.max(0,load-capacity)}
}
function fieldDepartureHint(q){
 return (!q?'':q.bleeding?'Treat actual bleeding before relying on a return.':q.health<3?'You have an actual injury; review first aid and available treatment.':!q.dressings?'No dressing carried. An injury away from supplies may be harder to treat.':q.excess?'Heavy pack reduces movement and stamina.':'Current personal kit only; the road is not guaranteed safe.')
}
// Expose the already-authoritative garden outlook in the same field plan
// used for supply runs. Unknown gardens remain undisclosed; no remote work.
// Compare the authoritative growth outlook to the actual next table,
// without treating unripe crops as owned meals or assuming future work.
function fieldGardenBreakfast(b,q=gardenOutlook(b)){
 const table=tableForecast(b)
 if(!table.need||!b.bed?.crop||!['wet','dry','ripe'].includes(q.state))return null
 const enabled=!!b.gardenTable,possible=Math.floor(Math.max(0,q.portions||0)/2)
 const before=at=>Number.isFinite(at)&&at<table.at&&at+1440>table.at
 const timing=q.state==='ripe'?q.expires>table.at?'ripe':'expires':before(q.rainOnly)?'rain':before(q.earliest)?'early':Number.isFinite(q.earliest)&&q.earliest>=table.at?'late':'uncertain'
 return {at:table.at,need:table.need,shortFood:table.shortFood,counted:table.garden,possible,enabled,timing}
}
function fieldGardenBreakfastMarkup(q){
 if(!q)return ''
 const when='D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at%1440)
 const timing={ripe:'Already ripe and in date at breakfast.',expires:'Current ripe crop expires before breakfast.',rain:'Current growth and scheduled rain could ripen this crop in time.',early:'Only the earlier watering estimate could ripen this crop in time.',late:'Even the earliest estimated harvest is not before breakfast.',uncertain:'No reliable full crop is projected in time.'}[q.timing]
 return '<div class="field-report-row"><strong>Next garden breakfast · '+when+'</strong><span>'+(q.enabled?'Sharing on':'Sharing off')+'</span></div><p class="field-report-hint">'+timing+' '+q.possible+' possible full garden meal'+(q.possible===1?'':'s')+'; '+q.counted+' counted now. '+(q.enabled?'Existing ripe portions feed residents only if still available.':'Enable the original garden breakfast option to let residents eat directly from the tray.')+' The current table shortfall stays '+q.shortFood+'.</p>'
}
// One real ripe portion can buy time during a dry spell, but is not
// equivalent to a clean bottle. Quote the actual personal and table effects.
function fieldGardenPortionQuote(b=g.free){
 if(!isCountySandbox()||g.free!==b||!gardenAccess())return null
 const r=b.bed,c=r&&seeds[r.crop]
 if(!c||!Number.isInteger(r.portions)||r.portions<1||!Number.isFinite(r.due)||r.due<=b.minutes||g.hunger<1&&g.thirst<1)return null
 const table=tableForecast(b),gardenAfter=table.garden>0?Math.floor((r.portions-1)/2):0
 const hungerAfter=Math.max(0,g.hunger-c.meal),thirstAfter=Math.max(0,g.thirst-12)
 const beforeLimit=Math.max(0,Math.floor(Math.min((100-g.hunger)/hungerRate,(100-g.thirst)/thirstRate)))
 const afterLimit=Math.max(0,Math.floor(Math.min((100-hungerAfter)/hungerRate,(100-thirstAfter)/thirstRate)))
 let water=null
 if(!g.water&&!b.store.water&&g.thirst>=65){
  const options=[]
  if((b.trip?.item==='water'||validMixedSupply(b.trip))&&b.trip.back>b.minutes)options.push({kind:'June is due back with water',at:b.trip.back})
  if(b.filter&&b.nextRain>b.minutes&&countyWaterOutlook(b).clean>0)options.push({kind:'Next filtered rain',at:b.nextRain})
  if(!b.trip&&b.lastRun!==dayNumber()&&(g.food>0||b.store.food>0))options.push({kind:'If you send June for spring water now',at:b.minutes+90,meal:g.food>0?'carried':'shared'})
  const event=options.sort((a,z)=>a.at-z.at)[0]
  if(event){const delta=event.at-b.minutes;water={...event,minutes:Math.ceil(delta),affordable:hungerAfter+delta*hungerRate<=100&&thirstAfter+delta*thirstRate<=100}}
 }
 return {crop:r.crop,portions:r.portions,expiry:r.due,at:b.minutes,hunger:g.hunger,thirst:g.thirst,hungerAfter,thirstAfter,beforeLimit,afterLimit,gardenBefore:table.garden,gardenAfter,shortBefore:table.shortFood,shortAfter:Math.max(0,table.need-table.shelf-gardenAfter-table.tins),water}
}
function fieldGardenPortionMarkup(q){
 if(!q)return ''
 const pct=n=>Math.floor(n)+'%',water=q.water
 const usage='<p class="field-report-hint"><strong>One ripe portion:</strong> hunger '+pct(q.hunger)+' → '+pct(q.hungerAfter)+'; thirst '+pct(q.thirst)+' → '+pct(q.thirstAfter)+'. '+(q.gardenBefore!==q.gardenAfter?'Shared garden meals at next breakfast '+q.gardenBefore+' → '+q.gardenAfter+'. ':'')+(q.shortAfter>q.shortBefore?'Projected breakfast meal shortage '+q.shortBefore+' → '+q.shortAfter+'. ':'')+'Leaves '+(q.portions-1)+' ripe portion'+(q.portions-1===1?'':'s')+'.</p>'
 return usage+(water?'<p class="field-report-hint'+(water.affordable?'':' caution')+'">'+safe(water.kind)+' · '+water.minutes+' min. '+(water.meal==='shared'?'Requires taking one real shared meal and choosing the spring objective; check breakfast reserves. ':water.meal==='carried'?'Requires giving one carried meal and choosing the spring objective. ':'')+(water.affordable?'One portion would bring needs within the original time-advance limit for that interval.':'One portion alone would not bring needs within the original time-advance limit for that interval.')+' Current maximum by needs '+q.beforeLimit+' → '+q.afterLimit+' min. No return, rain or safety is guaranteed; no water is owned yet.</p>':'')
}
// Recorded irrigation-only equipment is separate from clean drinking
// stock. Reading the plan never fills a can or consumes a shared bottle.
function fieldGardenIrrigation(b=g.free){
 if(!b.bed)return null
 const w=b.gardenWater||{},can=gardenCan(),gloves=gardenGloves()
 return {bucket:!!w.bucket,caught:w.bucket?Math.max(0,Math.min(2,Math.floor(Number(w.caught)||0))):0,can:can?Math.max(0,Math.min(2,Math.floor(Number(can.water)||0))):null,gloves:gloves?gloves.left:null,hose:!!w.hose,filter:!!b.filter,scrap:Math.max(0,Math.floor(g.scrap||0))}
}
function fieldGardenIrrigationMarkup(q){
 if(!q)return ''
 return '<div class="field-report-row"><strong>Irrigation-only catch</strong><span>'+(q.bucket?q.caught+'/2 portions':'Bucket unbuilt · '+q.scrap+'/1 scrap')+'</span></div><div class="field-report-grid two">'+fieldReportMetric('Watering can',q.can===null?'Not carried':q.can+'/2')+fieldReportMetric('Gloves',q.gloves===null?'Not carried':q.gloves+'/6')+'</div><p class="field-report-hint">'+(q.hose?'Garden hose fitted. Existing shared water reserve rules apply.':q.filter?'Garden hose available as an optional project.':'Garden hose requires the original rain filter.')+' Captured irrigation portions are not drinking water or breakfast stock.</p>'
}
function fieldGardenFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return null
 const local=nearby()===0,known=b.bed||b.len&&!b.len.arrives||local&&b.stock?.[0]&&g.scrap>=1
 if(!known)return null
 const outlook=gardenOutlook(b)
 return {outlook,portion:fieldGardenPortionQuote(b),weatherWindow:gardenWeatherWindow(b,outlook),breakfast:fieldGardenBreakfast(b,outlook),irrigation:fieldGardenIrrigation(b),local,quiet:shelterQuiet(),scrap:Math.max(0,Math.floor(g.scrap||0)),water:Math.max(0,Math.floor(g.water||0))}
}
function fieldGardenCard(f){
 if(!f)return ''
 const q=f.outlook,when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 const note='<p class="field-report-hint">'+(f.local?'Review the original garden work at Red Pine.':'Remote record only. Return to Red Pine to work the tray.')+' No projected harvest is counted as current food.</p>'
 const info=q.state==='unbuilt'?'<div class="field-report-row"><strong>Growing tray unbuilt</strong><span>'+f.scrap+'/1 scrap carried</span></div>':q.state==='empty'?'<div class="field-report-row"><strong>Tray ready to plant</strong><span>'+f.water+' clean bottles carried</span></div>':q.state==='ripe'?'<div class="field-report-row"><strong>'+safe(q.crop)+' · '+q.portions+' ripe</strong><span>Expires '+when(q.expires)+'</span></div>':q.state==='wet'||q.state==='dry'?'<div class="field-report-row"><strong>'+safe(q.crop)+' · '+(q.state==='wet'?'Growing':'Dry')+'</strong><span>'+q.remaining+' stages left</span></div><div class="field-report-row"><strong>'+(q.state==='wet'?'Next stage':'Next scheduled rain')+'</strong><span>'+when(q.next)+'</span></div><div class="field-report-row"><strong>Earliest harvest</strong><span>'+when(q.earliest)+'</span></div><div class="field-report-row"><strong>Rain-only harvest</strong><span>'+when(q.rainOnly)+'</span></div><p class="field-report-hint">'+q.portions+' portions if ripe. Earliest assumes immediate watering; rain-only assumes scheduled rain. Future tending may change timing.</p>':'<p class="field-report-hint">Current garden record has no reliable harvest estimate.</p>'
 return '<section class="field-report-card"><h3>Renewable food · Kitchen garden</h3>'+info+(f.weatherWindow?'<p class="field-report-hint">'+safe(gardenWeatherWindowText(f.weatherWindow))+'</p>':'')+fieldGardenPortionMarkup(f.portion)+fieldGardenBreakfastMarkup(f.breakfast)+fieldGardenIrrigationMarkup(f.irrigation)+note+'</section>'
}

// The current district map already names its local landmarks. Bring the
// same known crate and building approach to the phone's field plan without
// revealing unsearched supplies, unentered roof conditions or live threats.
function fieldDistrictLandmarks(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return null
 const site=here().site;if(site<=0)return null
 const c=currentCountyCrate(),room=countyRoomAt(site),entry=countyRoomEntrance(site),inside=countyRoomInterior()?.site===site
 return {site,crate:c?{key:c.key,distance:Math.round(dist(g.p,c.p)),checked:c.checked,marked:validCountyCrateBearing(),at:atBox()}:null,building:room&&entry?{name:room.name,distance:Math.round(dist(g.p,entry)),record:countyRoomRecord(site),inside,marked:b.roomBearing===site}:null}
}
function fieldDistrictLandmarksCard(q){
 if(!q)return ''
 return '<section class="field-report-card"><h3>'+safe(districts[q.site][2])+' · Mapped landmarks</h3>'+(q.crate?'<div class="field-report-row"><strong>Amber crate'+(q.crate.checked?' · Checked':'')+'</strong><span>'+q.crate.distance+' m'+(q.crate.marked?' · Marked':'')+'</span></div>':'')+(q.building?'<div class="field-report-row"><strong>'+safe(q.building.name)+'</strong><span>'+(q.building.inside?'Inside':q.building.distance+' m to entrance')+(q.building.marked?' · Marked':'')+'</span></div><p class="field-report-hint">'+safe(q.building.record)+'</p>':'')+'<p class="field-report-hint">Current district map only. No unsearched stock, unknown shelter conditions or active threat locations are disclosed.</p></section>'
}

// A local secured refuge can allow rest while the stricter general work
// gate remains blocked. Read the same actual rest reasons, never expose
// a body position or relax any other work, search or route guard.
function fieldCountyRefuge(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return null
 const r=countyRoomInterior();if(!r)return null
 const door=countyDoorState(r),hatch=countyHatchPoint(r)?countyHatchState(r):null,reason=countyRestReason(r,30)
 const access=restPrepAllowed(reason)
 return {site:r.site,name:r.name,roof:r.roofed?'Intact':'Damaged',door:door.broken?'Broken':door.closed?'Shut':'Open',hatch:hatch?hatch.broken?'Broken':hatch.open?'Open':'Shut':null,reason,access,cot:!!b.countyCots?.[r.site],nearCot:countyCotNear(r)}
}
function fieldCountyRefugeCard(q){
 if(!q)return ''
 return '<section class="field-report-card"><h3>Local refuge · '+safe(q.name)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Roof',q.roof,'',q.roof==='Damaged')+fieldReportMetric('Door',q.door,'',q.door!=='Shut')+(q.hatch?fieldReportMetric('Hatch',q.hatch,'',q.hatch!=='Shut'):fieldReportMetric('Cot',q.cot?'Fitted':'None'))+'</div><div class="field-report-row'+(q.reason?' caution':'')+'"><strong>30-minute rest</strong><span>'+safe(q.reason||'Available now')+'</span></div><p class="field-report-hint">The local rest check is separate from the general work and travel check. Roof, openings, current danger and needs still determine whether you can rest; time advances and patrols can change.</p></section>'
}
// A real forthcoming clean-water event can make a risky supply trip
// unnecessary. Count neither the future water nor a future harvest as stock.
// Only offer the existing home alarm when current safety, food and needs
// allow the wait and the predicted rain leaves one bottle above reserves.
function fieldRainWaitFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||!b.filter||!Number.isFinite(b.nextRain)||b.nextRain<=b.minutes)return null
 const water=countyWaterOutlook(b),table=tableForecast(b),budget=countyWaterBudget(b)?.rows?.[0],remaining=b.nextRain-b.minutes
 const beforeTable=Number.isFinite(table.at)&&b.nextRain<=table.at
 const work=Number.isInteger(b.workReserves?.water)?optionalWorkReserve(b,'water'):0
 const projected=beforeTable?water.locker+water.clean:water.locker,required=table.need+work,spare=Math.max(0,projected-required)
 const local=nearby()===0,quiet=shelterQuiet(),door=redPineDoorState(b),safety=fieldBaseSafetyFacts(b)
 const readyFood=!!g.food||foodClockRows(b).some(r=>!r.raw&&r.left>0)
 const hunger=g.hunger+remaining*hungerRate,thirst=g.thirst+remaining*thirstRate
 const restMinutes=Math.min(480,Math.max(1,remaining))
 const stable=!!door?.closed&&!door.broken&&safety?.watch>0&&(!safety.critical||safety.at>b.nextRain)
 const wait=local&&quiet&&stable&&!g.water&&!water.locker&&readyFood&&beforeTable&&water.clean>0&&spare>=1&&g.hp===3&&!openBleeding(b)&&!fever()&&hunger<65&&thirst<65&&!homeRestReason(null,restMinutes)
 return {at:b.nextRain,remaining:Math.ceil(remaining),clean:water.clean,locker:water.locker,tableAt:table.at,demand:table.need,work,spare,beforeTable,projectedShort:budget?.shortage??null,hunger:Math.ceil(hunger),thirst:Math.ceil(thirst),local,quiet,wait,directAlarm:wait&&remaining<=480}
}
function fieldRainWaitMarkup(q){
 if(!q)return ''
 return (q.beforeTable&&q.demand?'<p class="field-report-hint">If the current filter and stock are unchanged, scheduled rain before breakfast leaves '+q.projectedShort+' bottles missing at the table, and '+q.spare+' spare above breakfast and explicit work reserves. No future bottles are owned or reserved now.</p>':'')+(q.wait?'<p class="field-report-hint"><strong>Waiting is worth reviewing.</strong> Rain in '+q.remaining+' min. Estimated needs at rain: hunger '+q.hunger+'%, thirst '+q.thirst+'%. '+(q.directAlarm?'Review the existing Evening rain alarm.':'Rain is beyond one eight-hour alarm. Review an earlier alarm and reassess when you wake.')+' Actual patrols, needs and supplies still change.</p>':'')
}
// The next table is a forecast; the previous actual breakfast and duty
// are separate recorded outcomes. This summary remains available on
// outings without revealing an unrecorded resident position or new stock.
function fieldResidentMorningFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 const names={len:'Len',dee:'Dee',rhea:'Rhea',noel:'Noel',inez:'Inez'},day=1+Math.floor(b.minutes/1440),notes=shiftRows(b),rows=[]
 for(const [id,name] of Object.entries(names)){
  const r=b[id],record=notes.filter(t=>t.name===name).at(-1)
  // For a departed resident, show only an actual current-day departure record.
  if(!r||r.arrives){
   if(!r&&record?.day===day&&record.outcome.includes('Left after'))rows.push({id,name,day:record.day,food:record.food,water:record.water,outcome:record.outcome,missed:null,departed:true})
   continue
  }
  if(!Number.isInteger(r.day)||r.day<1||r.day>day||typeof r.food!=='boolean'||typeof r.water!=='boolean')continue
  const outcome=typeof r.done==='string'&&r.done?r.done:record?.day===r.day?record.outcome:!r.food||!r.water?'No completed duty after incomplete breakfast':'No completed duty recorded'
  rows.push({id,name,day:r.day,food:r.food,water:r.water,outcome,missed:Number.isInteger(r.missed)?Math.max(0,r.missed):null,departed:false})
 }
 return rows
}
function fieldResidentMorningCard(rows){
 if(!rows.length)return ''
 return '<section class="field-report-card"><h3>Last recorded resident mornings</h3>'+rows.map(q=>'<div class="field-report-row'+(!q.food||!q.water||q.departed?' caution':'')+'"><strong>'+safe(q.name)+' · D'+q.day+'</strong><span>'+(q.food?'Fed':'No meal')+' / '+(q.water?'Water':'No water')+'</span></div><p class="field-report-hint">'+safe(q.outcome)+(q.missed?' · '+q.missed+' incomplete breakfast'+(q.missed===1?'':'s'):'')+'</p>').join('')+'<p class="field-report-hint">Completed records only; no current location or future work is implied.</p></section>'
}
function firstDayFacts(){
 const b=g.free,dinerHere=nearby()===0&&!b.cellarSession,house=firInside(g.p),room=countyRoomInterior(),site=here().site,quiet=shelterQuiet(),covered=weatherSheltered()
 const place=dinerHere?'Red Pine Diner':b.cellarSession?'Underground shelter':house?house.name:room?room.name:site>0?districts[site][2]:'Blackwater County'
 const pantry=dinerHere?b.stock[0]:null,pantryOpened=!!pantry,pantryStock=pantryOpened?{food:Math.max(0,Number(pantry.food)||0),water:Math.max(0,Number(pantry.water)||0)}:null
 const readyFood=foodClockRows(b).filter(r=>!r.raw&&r.left>0).length
 const main=readyWeapon(),starter=b.kit.items.dinerChairLeg
 const held=main?{name:patterns[main.type][0],left:main.left,max:patterns[main.type][3]}:null
 const equipment={held:held?.name||null,condition:held,starterKnown:dinerHere&&pantryOpened&&starter?.place==='t0',starterCarried:starter?.place==='pack'&&starter.left>0&&!main,usable:Object.keys(b.kit.items).filter(id=>slotEligible(b.kit.items[id],'Main'))}
 const load=loadUnits(),capacity=kitCapacity(),excess=Math.max(0,load-capacity),larger=excess?packCapacityOptions(b).filter(q=>q.usable&&!q.current&&q.capacity>capacity).sort((a,c)=>c.capacity-a.capacity||c.left-a.left||a.id.localeCompare(c.id))[0]||null:null
 const cargo={load,capacity,excess,larger}
 const needs={food:g.food,water:g.water,readyFood,hunger:Math.floor(g.hunger),thirst:Math.floor(g.thirst),fatigue:Math.floor(b.fatigue||0),cold:Math.round(strainLevel(b.coldStrain)),wet:Math.round(clothingWetness(b)),bleeding:openBleeding(b),health:g.hp}
 const night=b.minutes%1440>=1080||b.minutes%1440<360
 let priority='Check supplies',advice='Look for actual containers nearby. Keep a meal and clean water for the road.',nextLocal=null
 const portion=fieldGardenPortionQuote(b),rainWait=fieldRainWaitFacts(b),refuge=fieldCountyRefuge(b),safety=fieldBaseSafetyFacts(b),ripe=!!(b.bed?.portions&&b.bed.due>b.minutes),arrivals=fieldArrivalFacts(b),entrance=fieldEntranceProject(b),table=!b.cellarSession&&(b.helped||b.len||b.dee||b.rhea||b.noel||b.inez)?tableForecast(b):null
 if(!quiet&&refuge?.access){priority='Review secured refuge';advice=refuge.reason?'The current refuge permits personal rest preparation, but your needs block a 30-minute rest. Review carried food and water. Other work still requires quiet.':'The local rest check permits a short rest behind secured openings. Other work still requires quiet. Review the actual shelter before choosing.'}
 else if(!quiet){priority='Make distance';advice='Nearby danger makes work and rest unsafe. Resume and move to a quieter position before using supplies.'}
 else if(needs.bleeding||fever()||b.bleedOpen?.some((open,i)=>open&&wrapLeft(b,i)>0&&wrapLeft(b,i)<=10)){priority='Check your condition';advice='Open First aid to see your actual wounds, expiring wraps and available treatment.'}
 else if(needs.thirst>=85||needs.hunger>=90){priority='Eat or drink';advice='A critical need is the immediate concern. Review the actual carried or local provisions before choosing one. A stable wound can be reviewed after this.';if(portion&&needs.thirst>=85&&!g.water&&!b.store.water){advice='No clean bottle in pack or locker. One actual ripe garden portion can relieve 12 thirst; compare the time gained and shared breakfast before choosing.';nextLocal='garden'}}
 else if(g.hp<3){priority='Check your condition';advice='Open First aid to see your actual wounds and available treatment.'}
 else if(needs.thirst>=65||needs.hunger>=65){priority='Eat or drink';advice='Use the carried provisions in your pack if available. The need bars tell you when to replenish.';if(portion&&needs.thirst>=65&&!g.water&&!b.store.water){advice='A ripe garden portion gives partial thirst relief without a clean bottle. Review the actual garden and the next water opportunity.';nextLocal='garden'}}
 else if(!covered&&(night||needs.fatigue>=70||needs.cold>=50)){priority='Find shelter';advice='Review the closest genuinely recorded roofed shelter before choosing an approach or route. A recorded refuge is not proof it is safe or warm now.'}
 else if(dinerHere&&!pantryOpened){priority='Check the diner pantry';advice='Open the local diner and inspect its finite pantry. Nothing is granted for reading this plan.'}
 else if(dinerHere&&pantryStock&&(pantryStock.food||pantryStock.water)&&(!g.food||g.water<2)){priority='Take local provisions';advice='The opened pantry has recorded supplies. Take what you need before leaving.'}
 else if(dinerHere&&((!g.water&&b.store.water>0)||(!g.food&&!readyFood&&b.store.food>0))){priority='Check the shared locker';advice='The actual shared locker has a provision missing from your pack. Review the stock and community reserve before choosing a transfer.';nextLocal='locker'}
 else if(rainWait?.wait){priority='Review the coming rain';advice='The fitted filter could provide a clean bottle above recorded reserves before your needs become urgent. Review the existing home alarm rather than assuming another supply trip is necessary. No water is collected yet.'}
 else if(!g.water||(!g.food&&!readyFood)){priority='Find provisions';advice='The pack lacks a ready meal or clean bottle. Search real nearby containers or consult the supply ledger.'}
 else if(house&&!claimed(house)){priority='Inspect the house';advice='Look at the openings, then use Pack → House to inspect this location. Claiming is optional.'}
 else if(covered&&needs.fatigue>=70){priority='Rest when safe';advice='Use the shelter’s actual rest or alarm action. Time advances and patrols can change.'}
 else if(dinerHere&&safety?.critical){priority='Review base safety';advice='The recorded watch may be exhausted at the next check or the diner entrance is already broken. Review actual conditions and the existing repair actions before relying on the base.';nextLocal='security'}
 else if(dinerHere&&!b.filter&&g.scrap>=2&&g.parts>=1){priority='Fit the rain filter';advice='You carry the actual materials. Open the existing diner upgrade to choose whether to use two scrap and one fuse.'}
 else if(dinerHere&&ripe&&b.bed.due-b.minutes<=120){priority='Harvest before spoilage';advice='Ripe portions will expire soon. Review the kitchen garden to eat, share or preserve them.';nextLocal='garden'}
 else if(dinerHere&&b.filter&&filterLeft(b)<rainCatchRate(b)){priority='Clean the rain filter';advice='The current filter cannot clean the whole next rain. At the water station, cleaning uses thirty game minutes and no new materials.';nextLocal='water'}
 else if(dinerHere&&ripe){priority='Harvest or preserve the garden';advice='The tray has actual ripe portions with an expiry. Review the kitchen garden before they spoil.';nextLocal='garden'}
 else if(dinerHere&&table&&(table.shortFood||table.shortWater)){priority='Review community supplies';advice='The next scheduled breakfast is currently short. Review the supply board and existing supplies; no future return or rain is assumed.';nextLocal='supply'}
 else if(dinerHere&&entrance&&!entrance.door&&entrance.packScrap>=entrance.scrap&&entrance.packFuse>=entrance.fuse){priority='Review entrance protection';advice='The diner entrance is still unfitted. You carry the remaining materials for the original watch and door projects. Open the real perimeter menu to choose the next step.'}
 else if(dinerHere&&cargo.excess){priority='Review heavy pack';advice='Your carried load exceeds the actual backpack capacity. Review the heaviest carried items or a larger bag. Store only what you choose; nothing is discarded automatically.'}
 else if(dinerHere&&arrivals.length){priority='Review expected arrivals';advice='An accepted invitation is still pending. Review the actual arrival time and first scheduled breakfast. You can rest only if the normal shelter and provision rules allow it.'}
 else if(dinerHere){priority='Choose a short outing';advice=equipment.starterKnown?'Your opened pantry has an optional chair leg. Take it or leave it. Check the map, avoid infected and keep a way back.':equipment.starterCarried?'The chair leg is in your pack, not your hands. Use the ready-tool option if you want it equipped. Avoid infected and keep a way back.':'Visit the map, check what you carry and leave a route back to the diner. Avoid infected rather than fighting every one.'}
 else if(covered){priority='Check the shelter';advice='Use the local physical interaction to inspect storage and rest options. Keep enough supplies for the return route.'}
 const waterProject=(dinerHere||b.stock?.[0]||b.helped||b.filter)?{installed:!!b.filter,scrap:Math.max(0,Math.floor(g.scrap||0)),fuse:Math.max(0,Math.floor(g.parts||0)),ready:g.scrap>=2&&g.parts>=1,garageMarked:b.localWalk==='point-2'}:null
 return {place,dinerHere,house:house?.id??null,quiet,covered,refuge,pantryOpened,pantryStock,equipment,needs,night,priority,advice,nextLocal,waterProject,rainWait,safety,cargo,arrivals,entrance,table,returnTarget:fieldReturnTarget()}
}

// One explicit local shared provision can address an urgent need without
 // a separate inventory transfer. The same scheduled stock protection
 // as manual locker taking applies; current body need is part of the quote.
function fieldSharedProvisionQuote(b,key){
 if(!restockAccess(b)||!['food','water'].includes(key)||g[key]>0)return null
 const need=key==='food'?'hunger':'thirst'
 if(g[need]<65||key==='food'&&firstDayFacts().needs.readyFood>0)return null
 const q=manualLockerQuote(b,key,1)
 return q?{...q,need,value:g[need],afterNeed:Math.max(0,g[need]-65),minute:b.minutes}:null
}
function fieldSharedProvisionUse(b,key,back,expected=null){
 const owner=g,q=fieldSharedProvisionQuote(b,key)
 if(!q||expected&&JSON.stringify(q)!==JSON.stringify(expected))return back()
 const verb=key==='food'?'Eat':'Drink',label=key==='food'?'one shared meal':'one shared bottle'
 const commit=()=>{
  if(g!==owner||g.free!==b||JSON.stringify(fieldSharedProvisionQuote(b,key))!==JSON.stringify(q))return back()
  b.store[key]--;trackIntake(key==='food'?'tin':'water');g[q.need]=q.afterNeed
  fieldLog((key==='food'?'Ate':'Drank')+' '+label+' at Red Pine'+(q.shortAfter>q.shortBefore?' after reviewing the protected reserve shortfall.':'.'));save();back()
 }
 if(q.shortAfter<=q.shortBefore)return commit()
 const when=q.at===null?'No automatic breakfast requirement':'D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at%1440)
 show('locker','<small>Red Pine · Shared provisions</small><h2>'+verb+' protected stock?</h2><div class="base-summary"><div><small>Locker now</small><strong>'+q.stock+'</strong></div><div><small>After using</small><strong>'+q.after+'</strong></div><div><small>Projected shortfall</small><strong>'+q.shortBefore+' → '+q.shortAfter+'</strong></div><div><small>'+safe(q.need)+'</small><strong>'+Math.floor(q.value)+'% → '+Math.floor(q.afterNeed)+'%</strong></div></div><p>Breakfast '+q.breakfast+' · Explicit work reserve '+q.work+' · '+when+'. Current stock only. You may decide your immediate need comes first. Nothing is used or moved until you choose.</p>',[['Back without consuming',back],[verb+' '+label+' anyway',commit]])
}

// A small read-only departure check for the actual carried equipment. Never
// recommend consuming stock or equipping a specific item automatically.
function fieldToolFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(b.kit.items).flatMap(([id,o])=>{
  const p=patterns[o?.type];if(o?.place!=='pack'||p?.[1]!=='Weapon')return []
  const slot=Object.keys(b.kit.slots).find(k=>b.kit.slots[k]===id)||null
  return [{id,name:p[0],left:o.left,max:p[3],weight:p[2],slot,ready:slotEligible(o,'Main')}]
 }).sort((a,c)=>Number(c.slot==='Main')-Number(a.slot==='Main')||a.name.localeCompare(c.name)||a.id.localeCompare(c.id))
}
function fieldToolReview(back,guard){
 const b=g.free,owner=g,rows=fieldToolFacts(b),again=()=>fieldToolReview(back,guard)
 if(!guard()||!rows.length)return back()
 const cards='<div class="field-report-body">'+rows.map(q=>'<section class="field-report-card"><h3>'+safe(q.name)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Condition',q.left+'/'+q.max)+fieldReportMetric('Load',q.weight)+fieldReportMetric('Location',q.slot||'Pack')+'</div><p class="field-report-hint">'+(q.ready?'Actual carried tool.':'Broken or currently unavailable; use the existing inventory repair if possible.')+'</p></section>').join('')+'<section class="field-report-card"><p class="field-report-hint">Check wear before leaving. Equipping an item does not repair it, change its load, discard the previous item or make the route safe. Avoid infected when possible.</p></section></div>'
 show('pack',fieldReportHead('Field plan · Carried gear','Review held tools','Your actual equipment')+cards,[['Back to field plan',back],...rows.filter(q=>q.ready&&q.slot!=='Main').map(q=>['Equip '+safe(q.name)+' · '+q.left+'/'+q.max,()=>{
  if(g!==owner||g.free!==b||!guard()||JSON.stringify(fieldToolFacts(b))!==JSON.stringify(rows))return again()
  const item=b.kit.items[q.id];if(!slotEligible(item,'Main'))return again()
  fitItem(q.id,'Main');again()
 }]),['Resume',play]],'',fieldReportLayout)
}

// Keep the compact urgent view grounded in currently accessible recorded
// local provisions. An unopened pantry stays unknown; future crops/rain
// are not counted, and this never reads a remote or unsafe container.
function fieldBriefProvisionFacts(f,b=g.free){
 if(!f?.dinerHere||!f.quiet||g.free!==b||!restockAccess(b))return null
 const n=f.needs,food=n.hunger>=65&&n.food===0&&!n.readyFood,water=n.thirst>=65&&n.water===0
 if(!food&&!water)return null
 const pantry=f.pantryOpened?f.pantryStock:null,ripe=b.bed?.portions>0&&b.bed.due>b.minutes?Math.max(0,Math.floor(b.bed.portions)):0
 return {food,water,pantry,sharedFood:Math.max(0,Math.floor(b.store.food||0)),sharedWater:Math.max(0,Math.floor(b.store.water||0)),fresh:sharedFresh(b.minutes).length,ripe}
}
function fieldBriefProvisionMarkup(f,b){
 const q=fieldBriefProvisionFacts(f,b);if(!q)return ''
 return (q.food?'<p class="field-report-hint">Known food now · shared '+q.sharedFood+' meals · '+(q.pantry?'pantry '+q.pantry.food:'pantry unsearched')+' · fresh shared '+q.fresh+' · ripe tray '+q.ripe+'.</p>':'')+(q.water?'<p class="field-report-hint">Known clean bottles · shared '+q.sharedWater+' · '+(q.pantry?'pantry '+q.pantry.water:'pantry unsearched')+'.</p>':'')
}
function fieldBriefCard(f,b,garden){
 const n=f.needs,table=f.table,safety=f.safety,outlook=garden?.outlook,when=t=>'D'+(1+Math.floor(t/1440))+' '+clockLabel(t)
 const priority='<section class="field-report-card"><h3>Suggested next step</h3><p class="field-report-hint"><strong>'+safe(f.priority)+'</strong></p><p class="field-report-hint">'+safe(f.advice)+'</p>'+fieldBriefProvisionMarkup(f,b)+'</section>'
 const condition='<section class="field-report-card"><h3>Current condition & pack</h3><div class="field-report-grid three">'+fieldReportMetric('Hunger',n.hunger,'% ',n.hunger>=85)+fieldReportMetric('Thirst',n.thirst,'%',n.thirst>=85)+fieldReportMetric('Fatigue',n.fatigue,'%',n.fatigue>=70)+'</div><div class="field-report-row"><strong>'+n.food+' sealed meals · '+n.water+' clean bottles</strong><span>'+n.readyFood+' fresh</span></div><div class="field-report-row'+(!f.quiet?' caution':'')+'"><strong>'+safe(f.place)+'</strong><span>'+(f.quiet?'Quiet for now':'Nearby danger')+'</span></div></section>'
 const home=table?.need||safety||outlook?'<section class="field-report-card"><h3>Home record</h3>'+(table?.need?'<div class="field-report-row'+(table.shortFood||table.shortWater?' caution':'')+'"><strong>Breakfast · '+when(table.at)+'</strong><span>'+table.shortFood+' meal / '+table.shortWater+' bottle short</span></div>':'')+(safety?'<div class="field-report-row'+(safety.critical?' caution':'')+'"><strong>Watch · '+when(safety.at)+'</strong><span>'+safety.watch+'/3 → '+safety.watchAfter+'/3</span></div>':'')+(outlook?'<div class="field-report-row"><strong>Garden · '+safe(outlook.state)+'</strong><span>'+(Number.isFinite(outlook.next)?when(outlook.next):Number.isFinite(outlook.expires)?'Expires '+when(outlook.expires):'Current tray')+'</span></div>':'')+'<p class="field-report-hint">Current recorded stock and conditional events only. Full plan has more detail.</p></section>':''
 return '<div class="field-report-body compact-field-brief">'+priority+condition+home+'</div>'
}
function firstDayPlan(back=fieldPack,backLabel='Back to pack',brief=false){
 if(!isCountySandbox())return back()
 const b=g.free,f=firstDayFacts(),n=f.needs,owner=g,w=f.waterProject,rain=w?.installed?countyWaterOutlook(b):null
 const waterCard=w?'<section class="field-report-card"><h3>Red Pine water project</h3>'+(w.installed?'<p class="field-report-hint">Rain filter fitted. The barrel collects at 18:00 while capacity remains. Next rain: '+rain.clean+' clean bottle'+(rain.clean===1?'':'s')+' if conditions are unchanged; '+rain.remaining+' filter portion'+(rain.remaining===1?'':'s')+' left.</p>'+fieldRainWaitMarkup(f.rainWait):'<div class="field-report-grid three">'+fieldReportMetric('Pack scrap',w.scrap+'/2')+fieldReportMetric('Pack fuse',w.fuse+'/1')+fieldReportMetric('Filter',w.ready?'Ready':'Unbuilt')+'</div><p class="field-report-hint">'+(w.ready?'Bring these actual materials to the diner upgrade. Nothing is spent before you choose to fit it.':'The garage is one known town building to inspect for useful salvage. Unsearched stock and route safety are not guaranteed.')+'</p>')+'</section>':''
 const arrivalsCard=f.arrivals.length?'<section class="field-report-card"><h3>Expected arrivals</h3>'+f.arrivals.map(q=>{
  const when=t=>'D'+(1+Math.floor(t/1440))+' · '+clockLabel(t%1440)
  return '<div class="field-report-row"><strong>'+safe(q.name)+' · '+q.remaining+' min</strong><span>'+safe(when(q.at))+'</span></div><p class="field-report-hint">First breakfast · '+safe(when(q.breakfast))+'</p>'
 }).join('')+'<p class="field-report-hint">'+(f.dinerHere?(f.quiet?(f.arrivals[0].remaining<=480?'Review the existing alarm for the arrival.':'The arrival is outside the eight-hour alarm window. Review ordinary sleep options.'): 'Nearby danger makes sleeping unsafe. Resume and find quiet before setting an alarm.'):'Return to a quiet sleeping shelter before resting.')+' These are accepted invitations and conditional times, not tracked locations or guaranteed meals.</p></section>':''
 const e=f.entrance,entranceCard=e&&!e.door?'<section class="field-report-card"><h3>Red Pine entrance</h3><div class="field-report-row caution"><strong>No fitted door</strong><span>'+(e.watch?'Watch established':'Watch unbuilt')+'</span></div><div class="field-report-grid three">'+fieldReportMetric('Pack scrap',e.packScrap+'/'+e.scrap)+fieldReportMetric('Pack fuse',e.packFuse+'/'+e.fuse)+fieldReportMetric('Remaining work',e.minutes,' min')+'</div><p class="field-report-hint">A roof is not a secure entrance. '+(e.watch?'Fit the existing door using two scrap and one fuse.':'Build the watch for two scrap, then fit the door for two scrap and one fuse.')+' The watch itself does not block entry. The door initially fits open and must be closed physically when clear. No future safety is guaranteed.</p></section>':e?.door?'<section class="field-report-card"><h3>Red Pine entrance</h3><div class="field-report-row'+(e.status==='Shut'?'':' caution')+'"><strong>Door '+safe(e.status.toLowerCase())+'</strong><span>'+(redPineDoorMax-e.wear)+'/4 impacts remaining</span></div><p class="field-report-hint">'+(e.status==='Broken'?'The damaged entrance no longer blocks entry. Restore from the clear interior threshold.':e.status==='Open'?'A fitted but open door does not block entry. Close it physically when the threshold is clear.':'The current door blocks entry and line of sight while shut, but can still be damaged. Open it physically before leaving.')+(e.near?(e.obstruction?.self?' Stand clear of the threshold.':e.obstruction?.other?' Another obstruction is in the doorway or swing arc.': ' The entrance is within reach.'):' Approach the actual entrance to operate it.')+'</p></section>':''
 const table=f.table,tableCard=table?.need?'<section class="field-report-card"><h3>Next shared breakfast</h3>'+(f.dinerHere?'':'<p class="field-report-hint">Red Pine · Remote stock record, no collection at a distance.</p>')+'<div class="field-report-row"><strong>D'+(1+Math.floor(table.at/1440))+' · '+clockLabel(table.at%1440)+'</strong><span>'+table.need+' expected</span></div><div class="field-report-grid three">'+fieldReportMetric('Meals covered',table.need-table.shortFood+'/'+table.need,'',table.shortFood>0)+fieldReportMetric('Water covered',table.need-table.shortWater+'/'+table.need,'',table.shortWater>0)+fieldReportMetric('Fresh meals',table.fresh)+'</div><p class="field-report-hint'+(table.shortFood||table.shortWater?' caution':'')+'">'+(table.shortFood||table.shortWater?'Projected shortage · '+table.shortFood+' meal / '+table.shortWater+' bottle.':'Current shared stock covers this table.')+' Only existing shared food still fresh at 08:00 and current clean bottles count. Your personal pack and future supply trips are not included.</p></section>':''
 const safetyCard=f.safety&&(f.dinerHere||f.safety.critical)?'<section class="field-report-card"><h3>Red Pine watch</h3><div class="field-report-row'+(f.safety.critical?' caution':'')+'"><strong>Next check · D'+f.safety.day+' '+clockLabel(f.safety.at)+'</strong><span>'+f.safety.watch+'/3 → '+f.safety.watchAfter+'/3</span></div><p class="field-report-hint">'+(f.safety.critical?'Exhausted watch or broken entrance · Review conditions.':'Conditional projection from existing recorded projects and duties.')+'</p></section>':''
 const cargo=f.cargo.excess?'<div class="field-report-row caution"><strong>Load '+f.cargo.load+'/'+f.cargo.capacity+'</strong><span>Heavy by '+f.cargo.excess+'</span></div>'+(f.cargo.larger?'<p class="field-report-hint">Carried '+safe(f.cargo.larger.name)+' · '+f.cargo.larger.capacity+' capacity · '+(f.cargo.larger.excess?'Still heavy by '+f.cargo.larger.excess:'Within capacity if equipped')+'.</p>':''):''
 const detail=(f.dinerHere?'<div class="field-report-row"><strong>Pantry</strong><span>'+(f.pantryOpened?f.pantryStock.food+' meal'+(f.pantryStock.food===1?'':'s')+' · '+f.pantryStock.water+' bottle'+(f.pantryStock.water===1?'':'s')+' recorded':'Not checked')+'</span></div>':'')+'<div class="field-report-row"><strong>Held tool</strong><span>'+safe(f.equipment.held||'None equipped')+(f.equipment.condition?' · '+f.equipment.condition.left+'/'+f.equipment.condition.max:'')+'</span></div>'+(f.equipment.starterKnown?'<div class="field-report-row"><strong>Pantry find</strong><span>Chair leg · Optional</span></div>':f.equipment.starterCarried?'<div class="field-report-row"><strong>Carried tool</strong><span>Chair leg · Not equipped</span></div>':'')
 const departure=fieldDepartureFacts(b),departureRow=departure?'<div class="field-report-row'+(departure.bleeding||departure.health<3?' caution':'')+'"><strong>Health '+departure.health+'/3 · Dressings '+departure.dressings+'</strong><span>Pack '+departure.load+'/'+departure.capacity+'</span></div>'+(!departure.dressings||departure.bleeding||departure.health<3?'<p class="field-report-hint caution">'+safe(fieldDepartureHint(departure))+'</p>':''):''
 const mornings=fieldResidentMorningFacts(b),morningCard=fieldResidentMorningCard(mornings),garden=fieldGardenFacts(b),gardenCard=fieldGardenCard(garden),landmarks=fieldDistrictLandmarks(b),landmarkCard=fieldDistrictLandmarksCard(landmarks),refugeCard=fieldCountyRefugeCard(f.refuge)
 const report='<div class="field-report-body"><section class="field-report-card"><h3>Suggested next step</h3><p class="field-report-hint"><strong>'+safe(f.priority)+'</strong></p><p class="field-report-hint">'+safe(f.advice)+'</p></section><section class="field-report-card"><h3>What you have</h3><div class="field-report-grid three">'+fieldReportMetric('Sealed meals',n.food)+fieldReportMetric('Clean bottles',n.water)+fieldReportMetric('Fresh food',n.readyFood)+'</div><div class="field-report-row"><strong>Hunger '+n.hunger+'% · Thirst '+n.thirst+'%</strong><span>Fatigue '+n.fatigue+'%</span></div>'+(n.cold>=25||n.wet>=50?'<div class="field-report-row'+(n.cold>=50?' caution':'')+'"><strong>Cold strain '+n.cold+'%</strong><span>Clothing wet '+n.wet+'%</span></div>':'')+detail+departureRow+cargo+'</section>'+waterCard+safetyCard+entranceCard+arrivalsCard+tableCard+morningCard+gardenCard+landmarkCard+refugeCard+'<section class="field-report-card"><h3>Where you are</h3><div class="field-report-row"><strong>'+safe(f.place)+'</strong><span>'+(f.covered?'Under cover':'Exposed outdoors')+'</span></div><div class="field-report-row'+(!f.quiet?' caution':'')+'"><strong>'+(f.quiet?'Quiet for now':f.refuge?.access?'General work blocked · refuge check separate':'Nearby danger')+'</strong><span>'+(f.night?'Night / low light':'Daylight')+'</span></div>'+(f.returnTarget?'<div class="field-report-row"><strong>Return guide'+(f.returnTarget.marked?' · Marked':'')+'</strong><span>'+safe(f.returnTarget.name)+' · '+f.returnTarget.direct+' m direct</span></div><p class="field-report-hint">A marked walk is not proof of safety.</p>':'')+'<p class="field-report-hint">Start small: inspect containers, carry provisions, rest when safe. This plan reads current conditions only; it does not advance time or control the game.</p></section></div>'
 const rows=[[backLabel,back],['Open map',map],['Resume',play]]
 // A concrete optional action from the current actual carried gear. Never
 // replace an equipped usable tool or silently change the selected loadout.
 const again=()=>firstDayPlan(back,backLabel,brief),ready=()=>g===owner&&g.free===b&&firstDayFacts().quiet&&!readyWeapon()
 if(f.quiet&&f.dinerHere&&f.nextLocal){
  const key=f.nextLocal,options={locker:['Open shared locker',locker],garden:['Open kitchen garden',kitchen],water:['Open water station',waterStation],supply:['Open supply board',()=>supplyBoard(diner,'Back to diner')]},choice=options[key]
  if(choice)rows.splice(1,0,[choice[0],()=>{if(g!==owner||g?.free!==b)return;const current=firstDayFacts();if(!current.quiet||!current.dinerHere||current.nextLocal!==key)return again();choice[1]()}])
 }
 const projectAccess=()=>g===owner&&g.free===b&&firstDayFacts().quiet&&firstDayFacts().dinerHere&&!b.filter
 if(f.quiet&&f.dinerHere&&w&&!w.installed){
  if(w.ready)rows.splice(1,0,['Open filter upgrade',()=>{if(!projectAccess()||!firstDayFacts().waterProject?.ready)return again();panelTabs['base-shell']=2;diner()}])
  else if(!w.garageMarked&&n.water>0&&(n.food>0||n.readyFood>0))rows.splice(1,0,['Mark garage walk',()=>{const fresh=firstDayFacts(),target=localWalkTarget('point-2');if(!projectAccess()||!target||fresh.waterProject?.ready||fresh.waterProject?.garageMarked||!fresh.needs.water||(!fresh.needs.food&&!fresh.needs.readyFood))return again();selectLocalWalk(target.id,...target.p,target.label)}])
 }
 if(f.returnTarget&&!f.returnTarget.marked){
  const target=f.returnTarget
  rows.splice(1,0,['Mark return walk',()=>{if(g!==owner||g.free!==b)return again();const fresh=fieldReturnTarget();if(!fresh||fresh.id!==target.id)return again();selectLocalWalk(fresh.id,...fresh.p,fresh.label)}])
 }
 if(f.quiet&&!f.equipment.held&&f.equipment.usable.length===1){
  const id=f.equipment.usable[0],o=b.kit.items[id]
  rows.splice(1,0,['Ready '+safe(patterns[o.type][0]),()=>{if(!ready()||b.kit.items[id]!==o||!slotEligible(o,'Main'))return again();fitItem(id,'Main');again()}])
 }else if(f.quiet&&!f.equipment.held&&f.equipment.usable.length>1)rows.splice(1,0,['Choose held tool',()=>{if(!ready())return again();slotPicker('Main',again,'Back to field plan',ready)}])
 if(f.quiet&&fieldToolFacts(b).length)rows.splice(1,0,['Review held tools',()=>fieldToolReview(again,()=>g===owner&&g.free===b&&firstDayFacts().quiet)])
 if(f.quiet&&f.dinerHere)rows.splice(1,0,['Open local diner',()=>{if(g!==owner||g.free!==b||!firstDayFacts().quiet||!firstDayFacts().dinerHere)return firstDayPlan(back,backLabel,brief);diner()}])
 else if(f.quiet&&f.house!=null)rows.splice(1,0,['Open local house',()=>{const fresh=firstDayFacts(),h=firInside(g.p);if(g!==owner||g.free!==b||!fresh.quiet||fresh.house!==f.house||!h)return firstDayPlan(back,backLabel,brief);houseMenu(h)}])
 // Priority actions belong above the optional tool/route shortcuts, even
 // inside the diner or a house. They never make the choice for the player.
 const current=()=>g===owner&&g.free===b&&firstDayFacts().quiet
 const essentials=[]
 if(strainLevel(b.needStrain?.water)>=20||strainLevel(b.needStrain?.food)>=20)rows.splice(1,0,['Review shortage recovery',()=>{if(g!==owner||g.free!==b)return again();fieldRecoveryMenu(again)}])
 if(f.rainWait?.wait){
  const q=f.rainWait
  essentials.push(['Review water outlook',()=>{if(!current()||JSON.stringify(fieldRainWaitFacts(b))!==JSON.stringify(q))return again();waterOutlookMenu(again,'Back to field plan')}])
  essentials.push([q.directAlarm?'Review evening rain alarm':'Review a shorter home alarm',()=>{if(!current()||JSON.stringify(fieldRainWaitFacts(b))!==JSON.stringify(q)||!q.local)return again();alarm()}])
 }
 if(f.refuge&&(f.quiet||f.refuge.access)){
  const q=f.refuge
  const row=['Review local refuge',()=>{const fresh=fieldCountyRefuge(b);if(g!==owner||g.free!==b||!fresh||JSON.stringify(fresh)!==JSON.stringify(q)||(!shelterQuiet()&&!fresh.access))return again();countyRoomMenu(countyRoomAt(q.site))}]
  if(f.priority==='Review secured refuge'||f.priority==='Rest when safe'||f.priority==='Check the shelter')essentials.push(row);else rows.splice(1,0,row)
 }
 if(mornings.length&&shiftRows(b).length){
  const row=['Review resident shift notes',()=>{if(g!==owner||g.free!==b||JSON.stringify(fieldResidentMorningFacts(b))!==JSON.stringify(mornings))return again();shiftNotesMenu(again,'Back to field plan')}]
  rows.splice(1,0,row)
 }
 if(table?.need&&f.dinerHere&&f.quiet){
  const row=['Review shared breakfast',()=>{if(!current()||!firstDayFacts().dinerHere||JSON.stringify(tableForecast(b))!==JSON.stringify(table))return again();tableForecastMenu()}]
  if(f.priority==='Review community supplies')essentials.push(row);else rows.splice(1,0,row)
  if(table.shortFood||table.shortWater){
   const basket=breakfastBasketQuote(b)
   if(basket.items.length+basket.tins+basket.water){
    const share=['Review breakfast basket',()=>{if(!current()||!firstDayFacts().dinerHere||JSON.stringify(breakfastBasketQuote(b))!==JSON.stringify(basket))return again();breakfastBasketMenu(again,'Back to field plan')}]
    if(f.priority==='Review community supplies')essentials.push(share);else rows.splice(1,0,share)
   }
  }
 }
 // While out collecting, the recorded breakfast shortfall remains visible;
 // access only the existing known ledger, never the remote shared locker.
 if(table?.need&&!f.dinerHere&&f.quiet&&(table.shortFood||table.shortWater)){
  for(const [key,missing,label] of [['food',table.shortFood,'meals'],['water',table.shortWater,'clean water']])if(missing)rows.splice(1,0,['Find recorded '+label+' for Red Pine',()=>{const live=firstDayFacts();if(!current()||live.dinerHere||JSON.stringify(live.table)!==JSON.stringify(table))return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(key,again)}])
 }

 if(garden&&garden.quiet){
  const same=()=>current()&&JSON.stringify(fieldGardenFacts(b))===JSON.stringify(garden)
  rows.splice(1,0,['Review garden outlook',()=>{if(!same())return again();gardenOutlookMenu(again,'Back to field plan')}])
  if(garden.local&&f.nextLocal!=='garden')rows.splice(1,0,['Open kitchen garden',()=>{if(!same()||!gardenAccess())return again();kitchen()}])
  if(garden.local&&garden.breakfast)rows.splice(1,0,['Review garden breakfast',()=>{if(!same()||!gardenAccess())return again();gardenTableMenu(again,'Back to field plan')}])
  if(garden.local&&garden.irrigation)rows.splice(1,0,['Review garden water',()=>{if(!same()||!gardenAccess())return again();gardenWaterMenu()}])
 }
 if(landmarks&&f.quiet){
  const same=()=>current()&&JSON.stringify(fieldDistrictLandmarks(b))===JSON.stringify(landmarks)
  if(landmarks.crate&&!landmarks.crate.marked&&!landmarks.crate.at){const row=['Mark local amber crate',()=>{if(!same())return again();markCountyCrate(landmarks.site,landmarks.crate.key)}];if(f.priority==='Find provisions')essentials.push(row);else rows.splice(1,0,row)}
  if(landmarks.crate&&!landmarks.crate.at){const row=['Review crate approaches',()=>{if(!same())return again();countyCrateApproachMenu(landmarks.site,landmarks.crate.key,again,'Back to field plan')}];if(f.priority==='Find provisions'||f.priority==='Eat or drink')essentials.push(row);else rows.splice(1,0,row)}
  if(landmarks.building&&!landmarks.building.inside){const row=['Review mapped building',()=>{if(!same())return again();countyRoomBrief(landmarks.site)}];if(f.priority==='Find shelter')essentials.push(row);else rows.splice(1,0,row)}
 }
 if(f.quiet&&fieldRainExpansionFacts(b))rows.splice(1,0,['Review catchment upgrade',()=>{if(!current()||!fieldRainExpansionFacts(b))return again();fieldRainExpansionMenu(again)}])
 if(f.dinerHere&&f.quiet&&pantryFittingsQuote(b)?.local)rows.splice(1,0,['Review pantry fitting · 1 scrap',()=>{if(!current()||!pantryFittingsQuote(b)?.local)return again();pantryFittingsMenu()}])
 if(f.quiet&&fieldHomeMaterials(b))rows.splice(1,0,['Review home materials',()=>{if(!current()||!fieldHomeMaterials(b))return again();fieldHomeMaterialsMenu(again)}])
 if(e?.door&&e.near&&f.quiet)rows.splice(1,0,['Review diner door',()=>{if(!current()||JSON.stringify(fieldEntranceProject(b))!==JSON.stringify(e)||!redPineDoorNear())return again();redPineDoorMenu()}])
 if(e&&!e.door&&f.quiet){
  const row=['Review entrance protection',()=>{if(!current()||JSON.stringify(fieldEntranceProject(b))!==JSON.stringify(e))return again();securityMenu()}]
  if(f.priority==='Review entrance protection')essentials.push(row);else rows.splice(1,0,row)
 }

 if(f.arrivals.length&&f.dinerHere&&f.quiet){
  const arrivals=f.arrivals,row=[arrivals[0].remaining<=480?'Review arrival alarm':'Review sleep and alarms',()=>{if(!current()||!firstDayFacts().dinerHere||JSON.stringify(fieldArrivalFacts(b))!==JSON.stringify(arrivals))return again();alarm()}]
  if(f.priority==='Review expected arrivals')essentials.push(row);else rows.splice(1,0,row)
 }

 if(f.cargo.excess){const cargoRows=[['Review pack weight',()=>{if(!current()||!firstDayFacts().cargo.excess)return again();packReviewMenu()}]];if(f.cargo.larger){const q=f.cargo.larger;cargoRows.push(['Review larger backpack · '+safe(q.name),()=>{if(!current()||JSON.stringify(firstDayFacts().cargo.larger)!==JSON.stringify(q))return again();packReviewCapacityQuote(q)}])}if(f.dinerHere&&f.quiet)cargoRows.push(['Review locker for storage',()=>{const live=firstDayFacts();if(!current()||!live.dinerHere||!live.cargo.excess)return again();locker()}]);if(f.quiet){if(f.priority==='Review heavy pack')essentials.push(...cargoRows);else rows.splice(1,0,...cargoRows)}}
 if(f.safety){const row=['Review Red Pine safety',()=>{if(g!==owner||g.free!==b||!fieldBaseSafetyFacts(b))return again();fieldBaseSafetyMenu(again,'Back to field plan')}];if(f.priority==='Review base safety')essentials.push(row);else rows.splice(1,0,row)}
 if(f.quiet&&f.priority==='Find shelter'){const closest=fieldShelterChoices()[0];if(closest)essentials.push(['Review known shelters · '+safe(closest.name),()=>{if(!current()||firstDayFacts().priority!==f.priority)return again();fieldShelterMenu(again,'Back to field plan')}])}
 if(f.quiet&&f.priority==='Check your condition'){essentials.push(['Open first aid',()=>{if(!current()||firstDayFacts().priority!==f.priority)return again();firstAid()}]);if(g.hp<3&&!g.kits)essentials.push(['Review known dressings',()=>{if(!current()||firstDayFacts().priority!==f.priority||g.hp>=3||g.kits)return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('kits',again)}])}
 if(f.quiet&&f.priority==='Eat or drink'){
  for(const [key,need,label] of [['water','thirst','Drink one clean bottle'],['food','hunger','Eat one sealed meal']])if(n[need]>=65&&g[key]>0)essentials.push([label+' · '+g[key]+' carried',()=>{
   if(!current()||firstDayFacts().priority!==f.priority||g[need]<65||g[key]<1)return again();packConsume(owner,key,again)
  }])
  if(n.hunger>=65&&n.readyFood>0)essentials.push(['Review edible fresh food',()=>{if(!current()||g.hunger<65||!firstDayFacts().needs.readyFood)return again();panelTabs['food-clock-shell']=0;foodClockMenu()}])
  const missing=q=>(q.needs.thirst>=65&&!q.needs.water)||(q.needs.hunger>=65&&!q.needs.food&&!q.needs.readyFood)
  const localStock=q=>q.dinerHere&&((q.needs.thirst>=65&&!q.needs.water&&b.store.water>0)||(q.needs.hunger>=65&&!q.needs.food&&!q.needs.readyFood&&b.store.food>0))
  if(localStock(f)){
   for(const [key,verb,label] of [['water','Drink','one shared bottle'],['food','Eat','one shared meal']]){
    const q=fieldSharedProvisionQuote(b,key)
    if(q)essentials.push([(q.shortAfter>q.shortBefore?'Review protected · '+label:verb+' '+label)+' · '+q.stock+' in locker',()=>{if(!current())return again();fieldSharedProvisionUse(b,key,again,q)}])
   }
   essentials.push(['Review shared locker',()=>{if(!current()||!localStock(firstDayFacts()))return again();locker()}])
  }
  if(f.dinerHere&&missing(f)&&!homeWaitReason(b)&&b.filter&&b.nextRain>b.minutes&&!g.water&&!b.store.water)rows.splice(1,0,['Review awake wait',()=>{if(!current()||homeWaitReason(b))return again();homeWaitMenu()}])
  if(missing(f))essentials.push(['Review known supplies',()=>{const fresh=firstDayFacts();if(!current()||fresh.priority!==f.priority||!missing(fresh))return again();panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(fresh.needs.thirst>=65&&!fresh.needs.water?'water':'food',again)}])
 }
 if(f.quiet&&f.priority==='Rest when safe'){
  const h=firInside(g.p),room=countyRoomInterior()
  if(f.dinerHere)essentials.push(['Review sleep and alarm',()=>{if(!current()||!firstDayFacts().dinerHere||firstDayFacts().priority!==f.priority)return again();alarm()}])
  else if(h&&claimed(h))essentials.push(['Review sleep and alarm',()=>{if(!current()||firInside(g.p)!==h||!claimed(h)||firstDayFacts().priority!==f.priority)return again();alarm(h)}])
  else if(room?.roofed&&b.countyCots?.[room.site])essentials.push(['Review local shelter rest',()=>{if(!current()||countyRoomInterior()?.site!==room.site||!b.countyCots?.[room.site]||firstDayFacts().priority!==f.priority)return again();countySleepMenu(countyRoomAt(room.site))}])
 }
 rows.splice(1,0,...essentials)
 const switchLabel=brief?'Full field plan':'Brief view';rows.splice(1,0,[switchLabel,()=>firstDayPlan(back,backLabel,!brief)])
 // Priority actions stay on the first tab. Everything else is available
 // on the second tab, with Back/Resume fixed in the same location.
 const primary=new Set([switchLabel,...essentials.map(r=>r[0])])
 if(brief&&f.priority==='Eat or drink'&&f.dinerHere)primary.add('Review awake wait')
 for(const label of ['Open map',...(f.dinerHere?['Open local diner']:f.house!=null?['Open local house']:[]),...(e?.door&&e.near?['Review diner door']:[]),...(f.nextLocal==='locker'?['Open shared locker']:f.nextLocal==='garden'?['Open kitchen garden']:f.nextLocal==='water'?['Open water station']:f.nextLocal==='supply'?['Open supply board']:[]),...(w&&!w.installed&&w.ready?['Open filter upgrade']:[])])primary.add(label)
 if(f.priority==='Check the diner pantry'||f.priority==='Take local provisions')primary.add('Open local diner')
 if(f.priority==='Choose a short outing'&&w&&!w.installed&&!w.ready)primary.add('Mark garage walk')
 const dock=label=>label===backLabel||label==='Resume'
 const layout={shell:'field-report-shell',tabs:true,groups:[{title:'Next actions',kind:'field-next-tab',match:label=>!dock(label)&&primary.has(label)},{title:'More actions',kind:'field-more-tab',match:label=>!dock(label)&&!primary.has(label)},{kind:'field-plan-dock',dock:true,match:dock}]}
 panelTabs['field-report-shell']=0
 show('pack',fieldReportHead('Blackwater · Day '+dayNumber(),brief?'Field brief':'Field plan',clockLabel(b.minutes)+' · '+f.place)+(brief?fieldBriefCard(f,b,garden):report),rows,'',layout)
}

function openSupplyLedger(back=county){panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('all',back)}

function supplyLocationMenu(id,filter,back){
 const row=supplyLedgerRows().find(r=>r.id===id),again=()=>supplyLedgerMenu(filter,back)
 if(!row)return again()
 const content=row.items.map(o=>'<p>'+safe(o.name)+(o.spoiled?' · Spoiled':'')+'</p>').join('')
 show('county','<small>Known storage · Current record</small><h2>'+safe(row.label)+'</h2><p>'+inventory(row.amounts)+'</p>'+(content||'')+'<p>Recorded supplies only. No remote collection, and a waypoint is not proof of safe access. '+(row.p?'Mark the actual storage or its building entrance.':'This underground bundle has no surface waypoint.')+'</p>',[['Back to ledger',again],['Mark supply location',row.p?()=>markSupplyLocation(row):null]])
}

function packGoalValue(key,b=g.free){
 const n=b?.packGoals?.[key]
 return Object.hasOwn(goods,key)&&Number.isInteger(n)&&n>=0&&n<=20?n:0
}

function packGoalFacts(b=g.free){
 return Object.keys(goods).map(key=>{const target=packGoalValue(key,b),raw=Number(g[key]),carried=Number.isFinite(raw)?Math.max(0,Math.floor(raw)):0
 return {key,target,carried,missing:Math.max(0,target-carried)}})
}

function packGoalStatus(){
 const active=packGoalFacts().filter(q=>q.target)
 return active.length?active.filter(q=>!q.missing).length+'/'+active.length+' met':'Off'
}

function packGoalSetMenu(key,back){
 if(!isCountySandbox()||!Object.hasOwn(goods,key))return packGoalsMenu(back)
 const owner=g,b=g.free,active=packGoalValue(key,b),q=packGoalFacts(b).find(q=>q.key===key)
 show('pack','<small>Pack goals · Planning only</small><h2>Set '+goods[key].toLowerCase()+' target</h2><p>Currently carried '+q.carried+' · Target '+(active||'Off')+'. Choose a minimum carried amount, not an automatic collection.</p>',[
  ['Back to pack goals',()=>packGoalsMenu(back)],...[0,1,2,3,5,8,10,15,20].map(n=>[n===0?'Turn off':n+' carried'+(n===active?' · Selected':''),n===active?null:()=>{
   if(g!==owner||g.free!==b)return packGoalsMenu(back)
   const goals=b.packGoals??={};if(n)goals[key]=n;else delete goals[key];save();packGoalsMenu(back)
  }])])
}

function packGoalsMenu(back=fieldPack){
 if(!isCountySandbox())return back()
 const facts=packGoalFacts(),active=facts.filter(q=>q.target),missing=active.reduce((n,q)=>n+q.missing,0),known=supplyLedgerRows(),rows=[['Back',back],...(restockAccess(g.free)?[['Resupply pack',restockMenu]]:[])]
 for(const q of facts){
  rows.push(['Set '+goods[q.key].toLowerCase()+' · '+q.carried+'/'+(q.target||'Off')+(q.target?' · '+(q.missing?q.missing+' short':'Met'):''),()=>packGoalSetMenu(q.key,back)])
  if(q.target&&q.missing){const stock=known.reduce((n,row)=>n+row.amounts[q.key],0)
   rows.push(['Find '+goods[q.key].toLowerCase()+' · '+q.missing+' needed / '+stock+' known',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(q.key,()=>packGoalsMenu(back))}])
  }
 }
 show('pack','<small>Survival pack · Planning</small><h2>Pack goals</h2><div class="base-summary"><div><small>Targets met</small><strong>'+active.filter(q=>!q.missing).length+'/'+active.length+'</strong></div><div><small>Units short</small><strong>'+missing+'</strong></div></div><p>Optional minimums for actual carried tins, bottles, dressings, scrap and fuses. Fresh individual food is separate. Nothing is reserved, collected or discarded automatically.</p>',rows,'',packGoalsLayout)
}

// When a recorded resource ledger is empty, point only to existing mapped
// town inspections. Never read the unsearched container definitions to
// imply a resource is there; unknown is unknown until a real search.
function fieldUnsearchedTownLandmarks(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||dist(g.p,[0,0])>38)return []
 const names=['Red Pine Diner','Clinic','Garage','Relay','Bus stop','Bus','Service panel','Post box'],rows=[]
 for(let i=0;i<points.length;i++)if(!Object.hasOwn(b.stock||{},i)){
  const target=localWalkTarget('point-'+i);if(target)rows.push({...target,name:names[i]||target.label,direct:Math.round(dist(g.p,target.p))})
 }
 for(const h of firHomes)if(!b.fir?.[h.id]?.visited){
  const target=localWalkTarget('house-'+h.id);if(target)rows.push({...target,name:h.name,direct:Math.round(dist(g.p,target.p))})
 }
 if(!b.serviceCoverFound){const target=localWalkTarget('service-cover');if(target)rows.push({...target,name:target.label,direct:Math.round(dist(g.p,target.p))})}
 return rows.sort((a,c)=>a.direct-c.direct||a.id.localeCompare(c.id))
}
function fieldUnsearchedTownMenu(back){
 const rows=fieldUnsearchedTownLandmarks();if(!rows.length)return back()
 const owner=g,b=g.free,quiet=shelterQuiet(),again=()=>fieldUnsearchedTownMenu(back)
 show('county','<small>Four Corners · Mapped places</small><h2>Unsearched landmarks</h2><p>These are existing map locations without a recorded search or visit. No food, water, materials or safety is promised. Mark an approach and investigate physically.</p>'+(quiet?'':'<p>Nearby danger blocks these shortcuts. Resume and get clear before marking a route.</p>'),[['Back',back],['Resume',play],...rows.map(q=>['Mark '+safe(q.name)+' · '+q.direct+' m',quiet?()=>{
  if(g!==owner||g.free!==b||!shelterQuiet())return again()
  const fresh=fieldUnsearchedTownLandmarks(b).find(x=>x.id===q.id)
  if(!fresh||JSON.stringify(fresh)!==JSON.stringify(q))return again()
  selectLocalWalk(fresh.id,...fresh.p,fresh.label)
 }:null])])
}
// The existing county map identifies buildings, not their hidden loot.
// A depleted filtered ledger can offer alternative mapped inspections
// without pretending a water bottle or meal is waiting there.
function fieldUnsearchedCountyLandmarks(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession)return []
 const rows=[]
 for(const raw of Object.keys(countyRooms)){
  const site=Number(raw),r=countyRoomAt(site),p=countyRoomEntrance(site)
  if(!r||!p)continue
  const known=countyRoomKnown(site),stock=b.countyInteriors?.[site]||{},searched=r.fixtures.filter((_,i)=>Object.hasOwn(stock,i)).length
  if(known&&searched>=r.fixtures.length)continue
  rows.push({site,name:r.name,direct:dist(g.p,p),local:here().site===site,known,record:known?searched+'/'+r.fixtures.length+' searched':'Not explored'})
 }
 return rows.sort((a,b)=>a.direct-b.direct||a.site-b.site)
}
function fieldUnsearchedCountyMenu(back){
 const owner=g,b=g.free,rows=fieldUnsearchedCountyLandmarks(b),quiet=shelterQuiet(),again=()=>fieldUnsearchedCountyMenu(back)
 if(!rows.length)return back()
 const access=q=>g===owner&&g.free===b&&shelterQuiet()&&JSON.stringify(fieldUnsearchedCountyLandmarks(b).find(x=>x.site===q.site))===JSON.stringify(q)
 show('county','<small>Blackwater · Existing mapped buildings</small><h2>Further inspections</h2><p>These mapped buildings are unvisited or have unfinished search records. They are sorted by direct distance, not by a guess at loot or route safety. No food, water, equipment or safe access is promised.</p>'+(quiet?'':'<p>Nearby danger blocks reviewing these routes. Make distance first.</p>'),[['Back to ledger',back],['Resume',play],...rows.map(q=>['Review '+safe(q.name)+' · '+fieldShelterDistance(q.direct)+'<small>'+safe(q.record)+(q.local?' · This district':'')+'</small>',quiet?()=>{if(!access(q))return again();countyRoomBrief(q.site,again,'Back to inspections',()=>access(q))}:null])])
}
function supplyLedgerMenu(filter='all',back=county){
 if(!isCountySandbox())return back()
 if(!supplyLedgerFilters.some(q=>q[0]===filter))filter='all'
 const all=supplyLedgerRows(),matches=all.filter(q=>supplyLedgerMatch(q,filter)),total=matches.reduce((n,q)=>n+supplyLedgerCount(q,filter),0)
 const unknown=total===0&&fieldUnsearchedTownLandmarks().length
 const moreUnknown=total===0&&fieldUnsearchedCountyLandmarks().length
 const rows=[['Back',back],['Pack goals',()=>packGoalsMenu(()=>supplyLedgerMenu(filter,back))],...supplyLedgerFilters.map(([id,label])=>['Filter · '+label+(id===filter?' · Selected':''),id===filter?null:()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(id,back)}])]
 if(unknown)rows.push(['Inspect · Unsearched mapped town places',()=>fieldUnsearchedTownMenu(()=>supplyLedgerMenu(filter,back))])
 if(moreUnknown)rows.push(['Inspect · Unsearched mapped county buildings',()=>fieldUnsearchedCountyMenu(()=>supplyLedgerMenu(filter,back))])
 for(const row of matches.slice(0,36))rows.push(['Locate · '+safe(row.label)+'<small>'+safe(filter==='all'?inventory(row.amounts)+(row.items.length?' · '+row.items.length+' items':''):(filter==='items'?row.items.length+' individual items':row.amounts[filter]+' '+goods[filter].toLowerCase()))+(row.p?' · '+Math.round(dist(g.p,row.p))+' m':'')+'</small>',()=>supplyLocationMenu(row.id,filter,back)])
 if(matches.length>36)rows.push(['Show remaining '+(matches.length-36)+' locations',()=>supplyLedgerMore(matches,filter,back)])
 show('county','<small>County · Actual storage records</small><h2>Supply ledger</h2><div class="base-summary"><div><small>Locations</small><strong>'+matches.length+'</strong></div><div><small>Recorded units</small><strong>'+total+'</strong></div></div><p>'+supplyLedgerFilters.find(q=>q[0]===filter)[1]+' · Player pack and unsearched supplies excluded. Current recorded stock, not a safety forecast.</p>'+(unknown||moreUnknown?'<p>No recorded units here. Unsearched mapped places are available to inspect, not guaranteed supplies.</p>':'')+(Object.hasOwn(goods,filter)&&packGoalValue(filter)?'<p>Pack goal · '+packGoalFacts().find(q=>q.key===filter).missing+' still needed.</p>':''),rows,'',supplyLedgerLayout)
}

function supplyLedgerMore(matches,filter,back){
 show('county','<small>County · Additional records</small><h2>More supply locations</h2><p>Only actual saved stock.</p>',[['Back to ledger',()=>supplyLedgerMenu(filter,back)],...matches.slice(36).map(row=>['Locate · '+safe(row.label),()=>supplyLocationMenu(row.id,filter,back)])])
}

function fieldCountyReturnTarget(){
 if(!isCountySandbox()||g.free.cellarSession||dist(g.p,[0,0])<=38)return null
 const h=firHomes.find(claimed),p=districts[0].slice(0,2)
 return {name:h?h.name:'Red Pine Diner',district:districts[0][2],direct:dist(g.p,p)}
}

function fieldCountyReturnRows(owner=g){
 const target=fieldCountyReturnTarget()
 return target?[['Plan county return · '+(target.direct/1000).toFixed(2)+' km',()=>{
  if(g!==owner||!fieldCountyReturnTarget())return fieldPack()
  travel(0)
 }]]:[]
}

function fieldResupplyRows(owner=g){
 const b=g.free
 if(!restockAccess(b)||!packGoalFacts(b).some(q=>q.target&&q.missing))return []
 return [['Resupply from locker',()=>{if(g!==owner||!restockAccess(b))return fieldPack();restockMenu(fieldPack,'Back to pack')}]]
}

function fieldHomeRouteRows(owner=g){
 const target=fieldReturnTarget()
 if(!target)return []
 if(target.marked)return [['Clear home route',()=>{
  if(g===owner&&g.free.localWalk===target.id){clearLocalWalk();save()}fieldPack()
 }]]
 return [['Mark home route · '+target.direct+' m',()=>{
  if(g!==owner)return fieldPack()
  const now=fieldReturnTarget();if(!now||now.id!==target.id)return fieldPack()
  selectLocalWalk(now.id,...now.p,now.label)
 }]]
}

// Keep the HUD's original contextual default, but permit explicitly
// selecting a physically reachable alternative when two real objects overlap.
// No hidden destination, remote use, active search/drag or threatened action.
function fieldLocalChoices(){
 if(!isCountySandbox()||g.free.cellarSession||bodyDrag||scouting||!shelterQuiet())return []
 const verb=fieldVerb(),rows=[]
 if(['Pack','County'].includes(verb))return rows
 const focusHere=countyRoomFocus(),spotHere=firFocus(),timed=verb==='Search'||verb==='Crate'||verb==='Search body'||focusHere&&verb==='Search '+focusHere.r.fixtures[focusHere.n][0].toLowerCase()||spotHere&&!spotHere.slot&&verb===spotHere.label
 rows.push({id:'default',label:verb,run:()=>{if(timed)play();fieldAction()}})
 const add=(id,label,run)=>{if(!rows.some(x=>x.label===label))rows.push({id,label,run})}
 const siteIndex=nearby();if(siteIndex===0)add('diner','Diner',diner)
 if(siteIndex>0&&verb!=='Search')add('local-search:'+siteIndex,'Search '+points[siteIndex][2].toLowerCase(),()=>{play();startSearch(siteIndex)})
 if(redPineDoorNear())add('diner-door','Diner door',redPineDoorMenu)
 const h=firInside(g.p);if(h)add('house:'+h.id,claimed(h)?'Safehouse':'House',()=>houseMenu(h))
 const room=countyRoomInterior();if(room)add('shelter:'+room.site,'Shelter',()=>countyRoomMenu(room))
 const focus=countyRoomFocus();if(focus){const label='Search '+focus.r.fixtures[focus.n][0].toLowerCase();add('fixture:'+focus.id,label,()=>{play();startSearch(focus.id)})}
 const spot=firFocus();if(spot&&!spot.slot)add('furniture:'+spot.h.id+':'+spot.i,spot.label,()=>{play();startSearch(8+spot.h.id*5+spot.i)})
 if(atBox()&&verb!=='Crate')add('crate:'+here().key,'Crate',()=>{play();startSearch(-1)})
 if(pileNear()&&verb!=='Bundle')add('ground','Ground bundle',groundView)
 const june=juneClose(),visitor=canTalk()
 if(june&&verb!=='Talk')add('june','Talk to June',talkJune)
 if(visitor&&(verb!=='Talk'||june)){const site=here().site,name=visitors[site]?.[0];if(name)add('visitor:'+site,'Talk to '+name,trade)}
 return rows
}
function fieldLocalChoiceMenu(back=fieldPack,backLabel='Back to pack'){
 const owner=g,b=g.free,choices=fieldLocalChoices(),again=()=>fieldLocalChoiceMenu(back,backLabel)
 if(choices.length<2)return back()
 const snapshot=choices.map(q=>[q.id,q.label]),position=g.p.slice(),minute=b.minutes
 const rows=[[backLabel,back],...choices.map(q=>[safe(q.label)+(q.id==='default'?' · Current action':''),()=>{
  if(g!==owner||g.free!==b)return back()
  if(dist(g.p,position)>.01||b.minutes!==minute)return again()
  const live=fieldLocalChoices();if(JSON.stringify(live.map(r=>[r.id,r.label]))!==JSON.stringify(snapshot))return again()
  live.find(r=>r.id===q.id)?.run()
 }]),...(backLabel==='Resume'?[]:[['Resume',play]])]
 show('pack',fieldReportHead('County · Nearby physical actions','Nearby choices','Choose the object you mean')+'<div class="field-report-body"><section class="field-report-card"><p class="field-report-hint">These actions are physically available here in a quiet area. Your field button still chooses the original default. Selecting another option uses its original interaction and safety checks; nothing moves or is collected by reviewing this list.</p></section></div>',rows,'',fieldReportLayout)
}

// The original refuge menu is accessible from the phone's Field tab
// even if a nearby fixture currently owns the world interaction button.
// This only opens the local menu; every individual action retains its guard.
function fieldPackRefugeRows(owner,b){
 const q=fieldCountyRefuge(b);if(!q)return []
 const enabled=shelterQuiet()||q.access
 return [['Local refuge · '+safe(q.name),enabled?()=>{
  if(g!==owner||g.free!==b)return
  const fresh=fieldCountyRefuge(b)
  if(!fresh||JSON.stringify(fresh)!==JSON.stringify(q)||(!shelterQuiet()&&!fresh.access))return fieldPack()
  countyRoomMenu(countyRoomAt(q.site))
 }:null]]
}
// Put the user's current local refuge and remembered route into a single
// compact, readable card in the phone Field tab. All actions stay below.
function fieldPackContextMarkup(refuge,homeRoute,countyReturn){
 const row=(name,detail,warning=false)=>'<div class="field-pack-context-row'+(warning?' caution':'')+'"><strong>'+safe(name)+'</strong><span>'+safe(detail)+'</span></div>'
 const parts=[]
 if(refuge)parts.push(row(refuge.name,refuge.reason||'30-minute rest available',!!refuge.reason))
 if(homeRoute)parts.push(row(homeRoute.name,homeRoute.direct+' m direct'+(homeRoute.marked?' · Marked':'')))
 else if(countyReturn)parts.push(row(countyReturn.name,(countyReturn.direct/1000).toFixed(2)+' km direct · '+countyReturn.district))
 if(!parts.length)return ''
 return '<div class="field-pack-context">'+parts.join('')+(homeRoute?'<span class="field-pack-context-note">Remembered return guide · Safety unknown.</span>':countyReturn?'<span class="field-pack-context-note">Review the return quote before travel.</span>':'')+'</div>'
}
// Use the original shortage integration to explain why a survivor can
// remain depleted after eating or drinking. This is a conditional review,
// not a provision action, automatic rest or prediction of a safe location.
function fieldRecoveryChoices(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 const choices=[['current','Current needs']]
 if(g.food>0&&g.hunger>=1)choices.push(['meal','After one carried meal'])
 if(g.water>0&&g.thirst>=1)choices.push(['water','After one carried bottle'])
 if(g.food>0&&g.water>0&&g.hunger>=1&&g.thirst>=1)choices.push(['both','After both carried provisions'])
 return choices
}
function fieldRecoveryQuote(b=g.free,minutes=60,choice='current'){
 if(!isCountySandbox()||g.free!==b||![60,120,240].includes(minutes)||!fieldRecoveryChoices(b).some(r=>r[0]===choice))return null
 const hunger=Math.max(0,g.hunger-(['meal','both'].includes(choice)?65:0)),thirst=Math.max(0,g.thirst-(['water','both'].includes(choice)?65:0))
 const end={hunger:Math.min(100,hunger+minutes*hungerRate),thirst:Math.min(100,thirst+minutes*thirstRate)}
 const calc=resting=>{
  const strain=previewNeedStrain(b,minutes,1,resting,hunger,thirst)
  const limits=needLimits(end.hunger,end.thirst,strain,0,0)
  return {water:strain.water,food:strain.food,cap:limits.cap}
 }
 return {choice,minutes,hunger,thirst,end,water:strainLevel(b.needStrain?.water),food:strainLevel(b.needStrain?.food),actualCap:needLimits().cap,awake:calc(false),rest:calc(true),afford:hunger+minutes*hungerRate<=100&&thirst+minutes*thirstRate<=100}
}
function fieldRecoveryMenu(back=fieldPack,minutes=60,choice='current'){
 const b=g.free,q=fieldRecoveryQuote(b,minutes,choice)||fieldRecoveryQuote(b,minutes,'current')
 if(!q)return back()
 const again=(m,c)=>fieldRecoveryMenu(back,m,c),choices=fieldRecoveryChoices(b)
 const pct=n=>Math.floor(n)+'%',card=(title,x)=>'<section class="field-report-card"><h3>'+title+'</h3><div class="field-report-grid three">'+fieldReportMetric('Fluid strain',pct(x.water),'',x.water>=50)+fieldReportMetric('Food strain',pct(x.food),'',x.food>=50)+fieldReportMetric('Needs-only cap',x.cap+'/100')+'</div></section>'
 const current='<section class="field-report-card"><h3>Actual current body condition</h3><div class="field-report-grid three">'+fieldReportMetric('Fluid strain',pct(q.water),'',q.water>=50)+fieldReportMetric('Food strain',pct(q.food),'',q.food>=50)+fieldReportMetric('Current stamina cap',q.actualCap+'/100')+'</div><p class="field-report-hint">Eating or drinking lowers the need bar immediately. Shortage strain improves only over time while the relevant need is below 70%. The original rest calculation recovers strain faster. Blood loss, cold and other conditions may still limit actual stamina.</p></section>'
 const forecast='<section class="field-report-card"><h3>'+safe(choices.find(r=>r[0]===q.choice)[1])+' · '+q.minutes+' min</h3><div class="field-report-row"><strong>Starting hunger / thirst</strong><span>'+pct(q.hunger)+' / '+pct(q.thirst)+'</span></div><div class="field-report-row"><strong>Ending hunger / thirst</strong><span>'+pct(q.end.hunger)+' / '+pct(q.end.thirst)+'</span></div><p class="field-report-hint'+(q.afford?'':' caution')+'">'+(q.afford?'Needs would permit this duration under the original sleep limit.':'Needs would exceed the original sleep limit for this interval.')+' Actual rest is separately guarded by your location and nearby danger. Neither forecast consumes supplies or advances time.</p></section>'
 show('pack',fieldReportHead('Pack · Shortage strain','Recovery outlook','Compare the original game-time rates')+'<div class="field-report-body">'+current+forecast+card('Awake · ordinary effort',q.awake)+card('Rest · original strain recovery',q.rest)+'</div>',[['Back',back],...[60,120,240].map(m=>[m+' min'+(m===q.minutes?' · Selected':''),m===q.minutes?null:()=>again(m,q.choice)]),...choices.map(([key,label])=>[label+(key===q.choice?' · Selected':''),key===q.choice?null:()=>again(q.minutes,key)]),['Resume',play]],'',fieldReportLayout)
}
function fieldCourierToolRows(owner,b){
 const q=courierToolFacts(b)
 return q?[['Courier tool · '+safe(q.name)+' · '+(q.state==='away'?'On loan':'Returned'),()=>{if(g===owner&&g.free===b)courierToolReview(fieldPack,'Back to pack');else fieldPack()}]]:[]
}
function fieldPack(){
 packScrollSession();if(packFilterOwner!==g)resetPackFilter()
 const b=g.free,owner=g,h=firInside(g.p),loc=pileNear(),state=kitStatus()
 const condition='<div class="field-condition"><h3>Survivor status</h3>'+(isCountySandbox()?'<p>'+staminaReviewText()+'</p><p>'+tensionHint()+'<br><small>Quiet shelter and rest help recovery. Fictional field condition.</small></p><p>Field grime '+Math.round(fieldGrime())+'%'+(fieldGrime()>=25?' · Visible clothing dirt':'')+'</p>':'')+'<p>Main · '+kitLabel('Main')+'<br>Off hand · '+kitLabel('Off hand')+(state?'<br>'+state:'')+(g.free.fatigue>=70?'<br>Fatigued · slower stamina recovery':'')+(conditionName()?'<br>'+conditionName()+' · Slower movement · Maximum stamina '+needLimits().cap+' / 100. '+(isCountySandbox()&&(openBleeding()||strainLevel(b.bloodLoss)>=20)?'Treat bleeding and allow recovery time; address other needs as well.':/cold/i.test(conditionName())?'Rest in shelter and warm up to recover.':'Eat and drink to recover.'):'')+'</p><p>'+(heavy()?'Heavy load slows you and costs stamina. ':'')+runStatus(b)+(footingText()?'<br>'+footingText():'')+(rawBottles().length?'<br>Untreated water · '+rawBottles().length:'')+(b.rations?.enabled?'<br>'+rationStatus(b):'')+(b.len||b.lenLeft?'<br>'+residentStatus(b):'')+(b.bed?.crop?'<br>'+bedState():'')+'</p></div>'
 const groups=packLayout.groups.flatMap(group=>{
  if(group.kind==='more-tab'&&isCountySandbox())return [{title:'Field',kind:'field-tab',match:s=>/^(Penny ·|Local refuge ·|Journal$|First day plan$|Field plan$|Field brief$|Courier tool ·|Nearby choices ·|Supply ledger$|Pack goals ·|Mark home route ·|Clear home route$|Plan county return ·|Resupply from locker$|Garden outlook$|Water outlook$)/.test(s),note:'Routes, journal, supplies and companion.'},group]
  return [group]
 })
 const refuge=fieldCountyRefuge(b),homeRoute=fieldReturnTarget(),countyReturn=fieldCountyReturnTarget(),fieldIntro=fieldPackContextMarkup(refuge,homeRoute,countyReturn)
 const layout={...packLayout,groups:groups.map(group=>group.kind==='items-tab'?{...group,intro:(isCountySandbox()&&packUseFeedback?.owner===g?'<p class="base-context" role="status">'+packUseFeedback.text+'</p>':'')+packFilterMarkup()}:group.kind==='condition-tab'?{...group,intro:condition}:group.kind==='field-tab'?{...group,intro:fieldIntro}:group)}
 show('pack','<div class="pack-heading"><small>Day '+dayNumber()+' · '+time()+' / '+g.name+'</small><h2>Survivor pack</h2><span>'+kitLabel('Back')+'</span></div>'+fieldSummary(false),[
 ['Resume',play],...(b.cellarSession?[['Cellar ladder',cellarMenu]]:[]),['Detailed inventory',openGear],...(isCountySandbox()&&foodClockRows(b).length?[['Food clock · '+foodClockRows(b).length+' portions',()=>{panelTabs['food-clock-shell']=0;foodClockMenu()}]]:[]),[loc?'Ground · Pick up':'Ground · Drop',groundView],...(isCountySandbox()&&flashlightPackId()?[['Flashlight · '+(activeFlashlight()?'On':'Off')+' · '+Math.ceil(flashlightCharge(b.kit.items[flashlightPackId()]))+' min',()=>{toggleFlashlight(flashlightPackId());fieldPack()}]]:[]),...quickRows(),...(h?[[claimed(h)?'Safehouse':'House',()=>houseMenu(h)]]:[]),['Eat',g.food&&g.hunger>=1?()=>packConsume(owner,'food'):null],
 ['Drink',g.water&&g.thirst>=1?()=>packConsume(owner,'water'):null],
 ['First aid'+(g.hp<3?' · '+(3-g.hp):''),firstAid],...(isCountySandbox()?[['Pack review',packReviewMenu],['Personal care',fieldCareMenu],...(strainLevel(b.needStrain?.water)>0||strainLevel(b.needStrain?.food)>0||g.thirst>=85||g.hunger>=90?[['Shortage recovery',()=>fieldRecoveryMenu(fieldPack)]]:[])]:[]),
 ['Call out',()=>{play();call()}],...(isCountySandbox()&&fieldLocalChoices().length>1?[['Nearby choices · '+fieldLocalChoices().length,()=>fieldLocalChoiceMenu(fieldPack)]]:[]),...(isCountySandbox()?fieldPackRefugeRows(owner,b):[]),...(isCountySandbox()&&b.penny?.joined?[['Penny · '+countyDogStatus(),countyPennyMenu]]:[]),['Journal',fieldNotes],...(isCountySandbox()?[...fieldHomeRouteRows(owner),...fieldCountyReturnRows(owner),...fieldResupplyRows(owner)]:[]),...(isCountySandbox()?[['Field brief',()=>firstDayPlan(fieldPack,'Back to pack',true)],[dayNumber()<=2?'First day plan':'Field plan',()=>firstDayPlan(fieldPack,'Back to pack')]]:[]),...(isCountySandbox()?[...fieldCourierToolRows(owner,b),['Supply ledger',()=>openSupplyLedger(fieldPack)],['Pack goals · '+packGoalStatus(),()=>packGoalsMenu(fieldPack)],...(b.bed?[['Garden outlook',()=>gardenOutlookMenu(fieldPack,'Back to pack')]]:[]),...(b.filter?[['Water outlook',()=>waterOutlookMenu(fieldPack,'Back to pack')]]:[])]:[]),
 ['Field nutrition and weather',nutritionMenu],['Field skills',fieldSkillsMenu],['Controls & settings',settings],...(updateReady?[['Save & update game',saveAndRefresh]]:[]),['Save and exit',()=>{save();menu()}],...packItemRows(),...packSlotRows()],'',layout)
 attachPackFilter();restorePackScroll()
}

function manualLockerQuote(b,key,n){
 if(!Object.hasOwn(goods,key)||!Number.isInteger(n)||n<1)return null
 const stock=Math.max(0,Math.floor(Number(b.store?.[key])||0));if(n>stock)return null
 const f=tableForecast(b),breakfast=key==='food'?Math.max(0,f.need-f.fresh):key==='water'?f.need:0
 const work=['water','scrap'].includes(key)&&Number.isInteger(b.workReserves?.[key])?optionalWorkReserve(b,key):0
 const required=breakfast+work,after=stock-n
 return {key,n,stock,after,breakfast,work,required,shortBefore:Math.max(0,required-stock),shortAfter:Math.max(0,required-after),at:breakfast?f.at:null}
}

function manualLockerTake(b,key,n,back=locker,cancel=back,logMove=false){
 if(!restockAccess(b))return cancel()
 const owner=g,q=manualLockerQuote(b,key,n)
 if(!q)return cancel()
 const warning=q.shortAfter>q.shortBefore,label=goods[key].toLowerCase()
 const commit=()=>{
  if(g!==owner||g.free!==b||!restockAccess(b)||JSON.stringify(manualLockerQuote(b,key,n))!==JSON.stringify(q))return cancel()
  b.store[key]-=n;g[key]=(g[key]||0)+n
  if(warning)fieldLog('Took '+n+' '+label+' from the shared locker after reviewing the projected reserve shortage.')
  else if(logMove)fieldLog('Took '+n+' '+label+' from the shared locker.')
  save();back()
 }
 if(!warning)return commit()
 const breakfast=q.breakfast?'Next breakfast · '+q.breakfast+' needed from this stock at D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at%1440)+'. ':''
 const work=q.work?'Your chosen optional work reserve · '+q.work+'.':''
 show('locker','<small>Red Pine · Shared provisions</small><h2>Take protected stock?</h2><p>'+breakfast+work+'</p><div class="base-summary"><div><small>Locker now</small><strong>'+q.stock+'</strong></div><div><small>After taking</small><strong>'+q.after+'</strong></div><div><small>Required</small><strong>'+q.required+'</strong></div><div><small>Shortfall</small><strong>'+q.shortBefore+' → '+q.shortAfter+'</strong></div></div><p>This would worsen the currently projected community shortage. New supplies may change it. You can still take the provision if you need it; nothing moves until you choose.</p>',[['Back without taking',cancel],['Take anyway · '+n+' '+label,commit]])
}

function lockerStacks(){
 const b=g.free,at=()=>g.free===b&&nearby()===0&&shelterQuiet(),rows=[['Back to shared locker',locker]]
 for(const [key,label] of Object.entries(goods)){
  if(g[key]>0)rows.push(['Store '+label.toLowerCase()+' · '+g[key]+' in pack',at()?()=>lockerQuantity(key,'store'):null])
  if(b.store[key]>0)rows.push(['Take '+label.toLowerCase()+' · '+b.store[key]+' in locker',at()?()=>lockerQuantity(key,'take'):null])
 }
 show('locker','<small>Red Pine · Shared provisions</small><h2>Move a stack</h2><p>Select a direction and quantity. The original one-unit buttons remain available in the locker. No time passes until you resume the game, and no materials are created.</p><p>Pack · '+inventory(g)+'<br>Locker · '+inventory(b.store)+'</p>',rows)
}

function lockerQuantity(key,direction,amount=1){
 const b=g.free,store=direction==='store'
 if(!Object.hasOwn(goods,key)||(!store&&direction!=='take'))return lockerStacks()
 const from=store?g:b.store,to=store?b.store:g,available=Math.max(0,from[key]||0)
 const n=Math.min(available,Math.max(1,Math.floor(Number.isFinite(amount)?amount:1))),label=goods[key].toLowerCase()
 const at=()=>g.free===b&&nearby()===0&&shelterQuiet(),change=q=>lockerQuantity(key,direction,q)
 const verb=store?'Store':'Take',unit=key==='scrap'?2:1,after=loadUnits()+(store?-1:1)*n*unit
 show('locker','<small>Red Pine · '+(store?'Pack to locker':'Locker to pack')+'</small><h2>'+verb+' '+label+'</h2><div class="resource-stack"><strong>'+n+'</strong><span>of '+available+' available</span></div><p>Pack load after transfer · '+Math.max(0,after)+' / '+kitCapacity()+(after>kitCapacity()?' · Heavy pack':'')+'</p><p>Selection alone changes nothing. The move button transfers exactly the displayed amount.</p>',[
 ['Back to stack list',lockerStacks],['One less',n>1?()=>change(n-1):null],['One more',n<available?()=>change(n+1):null],['Five more',n<available?()=>change(n+5):null],['Select all '+available,available>0&&n!==available?()=>change(available):null],
 [verb+' '+n+' '+label,at()&&n>0?()=>{if(!at()||from[key]<n)return lockerQuantity(key,direction,n);if(!store&&isCountySandbox())return manualLockerTake(b,key,n,lockerStacks,()=>lockerQuantity(key,direction,n),true);from[key]-=n;to[key]=(to[key]||0)+n;fieldLog((store?'Stored':'Took')+' '+n+' '+label+' '+(store?'in':'from')+' the shared locker.');save();lockerStacks()}:null]])
}

function restockAccess(b){return isCountySandbox()&&g.free===b&&nearby()===0&&shelterQuiet()}

function restockQuote(b=g.free){
 const {forecast,reserves}=restockReserves(b)
 const facts=packGoalFacts(b),load=loadUnits(),capacity=kitCapacity(),rows=[];let remaining=Math.max(0,capacity-load)
 for(const key of restockPriority){
  const q=facts.find(r=>r.key===key),stock=Math.max(0,Math.floor(Number(b.store?.[key])||0)),reserve=reserves[key],unit=key==='scrap'?2:1
  const take=Math.min(q.missing,Math.max(0,stock-reserve),Math.floor(remaining/unit));remaining-=take*unit
  rows.push({...q,stock,reserve,unit,take})
 }
 return {load,capacity,after:load+rows.reduce((n,r)=>n+r.take*r.unit,0),total:rows.reduce((n,r)=>n+r.take,0),at:forecast.at,rows}
}

function restockCommit(b,quote,back=locker,backLabel='Back to shared locker'){
 if(!restockAccess(b)||!quote.total||JSON.stringify(restockQuote(b))!==JSON.stringify(quote))return restockMenu(back,backLabel)
 for(const row of quote.rows)if(row.take){b.store[row.key]-=row.take;g[row.key]+=row.take}
 fieldLog('Resupplied '+quote.total+' actual units from the shared locker, preserving the quoted table and work reserves.');save();restockMenu(back,backLabel)
}

function restockMenu(back=locker,backLabel='Back to shared locker'){
 if(!isCountySandbox())return back()
 const b=g.free,q=restockQuote(b),rows=q.rows.filter(r=>r.target),active=q.rows.some(r=>r.target)
 const cards='<div class="base-summary"><div><small>Pack now</small><strong>'+q.load+'/'+q.capacity+'</strong></div><div><small>After restock</small><strong>'+q.after+'/'+q.capacity+'</strong></div><div><small>Units moved</small><strong>'+q.total+'</strong></div></div>'
 const plan=rows.map(r=>'<p><strong>'+safe(goods[r.key])+' · '+r.carried+' → '+(r.carried+r.take)+' / '+r.target+'</strong><br>Take '+r.take+' · Locker '+r.stock+' → '+(r.stock-r.take)+(r.reserve?' · Protected '+r.reserve:'')+'</p>').join('')
 show('locker','<small>Red Pine · Pack goals</small><h2>Resupply pack</h2>'+cards+(plan||'<p>No pack goals are set. Choose carried minimums first.</p>')+'<details class="base-context"><summary>'+(restockAccess(b)?'At the shared locker':'Return to the actual shared locker')+'</summary><p>One optional batch fills missing actual pack goals up to normal capacity, in order water, meals, dressings, fuses, scrap. It protects predicted next breakfast tins and bottles, plus the current optional water and scrap work reserves. It uses existing food forecasts only, not future rain or arrivals beyond the recorded roster. Already carried extras are never removed. If stock, goals, weight or reserve changes, the quote must be reviewed again.</p></details>',[[backLabel,back],['Set pack goals',()=>packGoalsMenu(()=>restockMenu(back,backLabel))],['Take '+q.total+' planned supplies',active&&q.total&&restockAccess(b)?()=>restockCommit(b,q,back,backLabel):null]])
}

function locker(){
 const owner=g,b=g.free,s=b.store,buttons=[],county=isCountySandbox(),at=()=>g===owner&&g.free===b&&b.store===s&&!b.cellarSession&&restockAccess(b)
 for(const [k,n] of Object.entries(goods)){
  if(!s[k]&&!g[k])continue
  buttons.push(['Take '+n.toLowerCase()+' · '+(s[k]||0),s[k]&&(!county||at())?()=>county?manualLockerTake(b,k,1,locker):transfer(s,g,k,locker):null])
  buttons.push(['Store '+n.toLowerCase()+' · '+(g[k]||0),g[k]&&(!county||at())?(county?countyUnitAction(g,s,k,at,locker):()=>transfer(g,s,k,locker)):null])
 }
 const counts=bag=>Object.entries(goods).map(([key,name])=>'<span><small>'+safe(name)+'</small><b>'+Number(bag[key]||0)+'</b></span>').join('')
 const scroll=mode==='locker'?ui.querySelector?.('.tab-body')?.scrollTop:0
 show('locker','<small>Red Pine Diner</small><h2>Shared locker</h2><div class="locker-overview"><div><h3>Shared locker</h3>'+counts(s)+'</div><div><h3>Your pack</h3>'+counts(g)+'</div></div>',[['Back to diner',diner],...(isCountySandbox()?[['Resupply pack',restockMenu]]:[]),...buttons,['Fresh shelf · '+freshMealDescription(),freshShelfMenu],...(isCountySandbox()?[['Cold cabinet · '+(g.free.coldReserve?kitLoad(coldShelf)+'/8':'Not fitted'),coldStorageMenu]]:[]),['Move a stack',lockerStacks]],'',storageLayout)
 if(scroll){const body=ui.querySelector?.('.tab-body');if(body)body.scrollTop=scroll}
}

function supplyBoard(back=roundPlan,backLabel='Back to morning runs'){
 const b=g.free,s=b.store,order=supplyOrder(b)
 const rows=[[backLabel,back]]
 if(isCountySandbox())rows.push(['Find known dressings',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('kits',()=>supplyBoard(back,backLabel))}],['Find known meals',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('food',()=>supplyBoard(back,backLabel))}],['Find known clean water',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('water',()=>supplyBoard(back,backLabel))}],['Garden outlook',()=>gardenOutlookMenu(()=>supplyBoard(back,backLabel),'Back to supply board')],['Three-breakfast water outlook',()=>countyWaterBudgetMenu(()=>supplyBoard(back,backLabel),'Back to supply board')],['Three-breakfast food outlook',()=>countyFoodBudgetMenu(()=>supplyBoard(back,backLabel),'Back to supply board')],...(b.filter?[['Water outlook',()=>waterOutlookMenu(()=>supplyBoard(back,backLabel),'Back to supply board')]]:[]))
 if(isCountySandbox())rows.push(['Next breakfast'+(order===countyTableSupplyOrder?' · Selected':''),order===countyTableSupplyOrder?null:()=>{if(g.free!==b||!isCountySandbox())return supplyBoard(back,backLabel);b.order='table';fieldLog('June’s morning priority: Next breakfast.');save();supplyBoard(back,backLabel)}])
 for(const [id,[name,goal]] of Object.entries(supplyOrders))rows.push([name+(goal?' · '+goal+' target':'')+(order===supplyOrders[id]?' · Selected':''),order===supplyOrders[id]?null:()=>{
  b.order=id;fieldLog('June’s morning priority: '+name+'.');save();supplyBoard(back,backLabel)
 }])
 const assignment=order[0]+' · '+(b.roundsOn?'Active at 08:00':'Paused — give June the key'),rules='Set a target for the shared locker. If it is met, June checks other shortages as usual. Urgent dressings still come first when you are hurt. She takes one spare ration for the road, leaves the last one untouched and makes at most one trip per day. Changing the order never redirects an existing trip.'
 if(!isCountySandbox())return show('rounds','<small>Red Pine · Morning assignment</small><h2>Supply board</h2><p>'+assignment+'</p><p>'+rules+'</p><p>Meals '+s.food+' · Water '+s.water+' · Dressings '+s.kits+'</p>',rows)
 const medical=countyMedicalRouteLeft(b),food=countyFoodRouteLeft(b),when=n=>Number.isFinite(n)?'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440):'Not scheduled'
 const routes='<p class="base-context">Ordinary medical route reserve · '+medical+' / '+countyMedicalRouteCapacity+' dressings'+(!medical?' · Exhausted; no ration is spent on this route.':'')+'<br>Ordinary food route reserve · '+food+' / '+countyFoodRouteCapacity+' meals'+(!food?' · Exhausted; no ration is spent on this route.':'')+'</p><p class="tab-note">If a morning route is exhausted, June checks other genuine shortages before keeping the spare ration. Known searched cache supplies and crops remain separate. The spring route is renewable.</p>'
 const rain=b.filter?countyWaterOutlook(b):null,crop=b.bed?gardenOutlook(b):null
 const renewable=(rain?'<div class="field-report-row"><strong>Next rain</strong><span>'+when(rain.at)+' · '+rain.clean+' clean if unchanged</span></div>':'')+(crop?'<div class="field-report-row"><strong>Garden</strong><span>'+(crop.state==='ripe'?crop.portions+' ripe · expires '+when(crop.expires):crop.state==='dry'||crop.state==='wet'?'Rain-only harvest '+when(crop.rainOnly):crop.state==='empty'?'Ready to plant':'No reliable crop estimate')+'</span></div>':'')
 const table=communityTableRunPlan(b),tableWhen=when(table.at),tableNote='<p class="base-context"><strong>Next breakfast priority</strong><br>'+tableWhen+' · '+table.need+' expected<br>Short · '+table.shortFood+' meals / '+table.shortWater+' water<br>Spare above reserves · '+table.spare.food+' meals / '+table.spare.water+' water<br>'+(table.plan?'Current choice · '+safe(routeName(table.plan))+' · '+table.plan.n+' '+goods[table.target].toLowerCase()+' for one spare '+goods[table.source].toLowerCase()+'.':safe(table.reason))+'</p><details class="base-context"><summary>How next-breakfast priority works</summary><p>After the actual morning table and work, recalculate the next scheduled breakfast. Urgent available medical supplies come first, then the largest genuine table shortage. No automatic run without a spare ration above the table and explicit water work reserve. Future rain and deliveries are not assumed.</p></details><details class="base-context"><summary>Other morning priorities</summary><p>'+rules+'</p></details>'
 const layout={shell:'supply-board-shell',tabs:true,groups:[{title:'Stock & outlook',kind:'supply-stock',match:s=>/^(Find known|Garden outlook|Water outlook|Three-breakfast water outlook|Three-breakfast food outlook)/.test(s),intro:routes+(renewable?'<div class="field-condition">'+renewable+'</div>':'')},{title:'Morning priority',kind:'supply-priority',match:s=>/^(Balanced|Food reserve|Water reserve|Medical reserve|Next breakfast)/.test(s),intro:tableNote},{dock:true,match:()=>true}]}
 const cards='<div class="base-summary"><div><small>Meals</small><strong>'+s.food+'</strong></div><div><small>Water</small><strong>'+s.water+'</strong></div><div><small>Dressings</small><strong>'+s.kits+'</strong></div></div>'
 show('rounds','<small>Red Pine · Morning assignment</small><h2>Supply board</h2>'+cards+'<p class="base-context">'+assignment+'</p>',rows,'',layout)
}

const ABSENT_FIELD_PLANNING_BUILD="4390-1"
//# sourceMappingURL=../tools/toolchain/field-planning-v1.js.map
