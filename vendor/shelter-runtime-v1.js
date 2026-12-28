'use strict'
// Original shelter rest, Red Pine grounds, entrance and perimeter security declarations.
function shelterQuiet(){
 return !underPressure()&&!g.foes.some(f=>f.hp&&dist(f.p,g.p)<6)
}

function canAffordRest(delta){
 return delta>=1&&delta<=480&&g.hunger+delta*hungerRate<=100&&g.thirst+delta*thirstRate<=100
}

// Optional alarm before the same critical needs used by the Field plan.
// It is a conservative whole game-minute quote, not an automatic meal or safe-sleep guarantee.
function homeRestNeedLimit(hunger=g.hunger,thirst=g.thirst){
 if(!Number.isFinite(hunger)||!Number.isFinite(thirst))return null
 const food=(90-hunger)/hungerRate,water=(85-thirst)/thirstRate
 const minutes=Math.ceil(Math.min(food,water))-1
 return minutes>=1&&minutes<480?{minutes,need:food<water?'hunger':'thirst'}:null
}

function restPrepRows(valid,back,allowLocker=false){
 if(!isCountySandbox())return []
 const owner=g,b=g.free
 const row=(key,need,label)=>[label+' · '+g[key]+' carried · '+Math.floor(g[need])+'% '+need,valid()&&g[key]>0&&g[need]>=1?()=>{
  if(g!==owner||!isCountySandbox()||!valid()||g[key]<1||g[need]<1)return back()
  g[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,g[need]-65);save();back()
 }:null]
 const rows=[row('food','hunger','Eat before sleep'),row('water','thirst','Drink before sleep')]
 // Only when the pack lacks the provision, at the actual safe Red Pine
 // locker. Protect the same breakfast/work stock as planned restocking.
 if(allowLocker&&restockAccess(b))for(const [key,need,label] of [['food','hunger','Eat spare locker meal'],['water','thirst','Drink spare locker water']]){
  if(g[key]>0||g[need]<1||!(b.store[key]>0))continue
  const reserve=restockReserves(b).reserves[key],spare=Math.max(0,b.store[key]-reserve)
  rows.push([spare?label+' · '+spare+' spare':(key==='food'?'Locker meals':'Locker water')+' reserved · '+Math.min(b.store[key],reserve)+' protected',spare&&valid()?()=>{
   if(g!==owner||g.free!==b||!valid()||!restockAccess(b)||g[key]>0||g[need]<1||b.store[key]<=restockReserves(b).reserves[key])return back()
   b.store[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,g[need]-65);fieldLog((key==='food'?'Ate one spare meal':'Drank one spare bottle')+' from the shared locker before resting.');save();back()
  }:null])
 }
 return rows
}

function restPrepAllowed(reason){return !reason||reason==='Eat or drink first'}

function homeRestKey(h){return h?'house-'+h.id:'diner'}

function homeRestReason(h,delta){
 // The county sleep screen must never allow remote or cellar rest.
 if(isCountySandbox()&&(g.free.cellarSession||(h?firInside(g.p)!==h:nearby()!==0)))return 'Return to the sleeping shelter'
 if(h&&(!claimed(h)||firRisk(h)))return 'Too dangerous to sleep'
 if(!h&&!shelterQuiet())return 'Too dangerous to sleep'
 return canAffordRest(delta)?'':'Eat or drink first'
}

function validHomeRestRecord(record){
 return !!(record&&Number.isFinite(record.start)&&Number.isFinite(record.end)&&record.end>=record.start&&record.before&&record.after)
}

function homeRestSummary(h,record,backOverride=null){
 const back=backOverride||(()=>alarm(h)),place=h?h.name:'Red Pine'
 if(!validHomeRestRecord(record))return back()
 const row=(key,label,suffix='%')=>'<div><small>'+label+'</small><strong>'+Math.round(Number(record.before[key])||0)+suffix+' → '+Math.round(Number(record.after[key])||0)+suffix+'</strong></div>'
 show('alarm','<small>'+place+' · Last sleep</small><h2>How you woke</h2><p>Day '+(1+Math.floor(record.end/1440))+' · '+clockLabel(record.end%1440)+' · '+Math.round(record.end-record.start)+' min slept</p><div class="base-summary sleep-summary">'+row('fatigue','Fatigue')+row('stamina','Stamina','')+row('cold','Cold strain')+row('wet','Wetness')+row('hunger','Hunger')+row('thirst','Thirst')+(record.before.tension>0||record.after.tension>0?row('tension','Field tension'):'')+'</div><p>Actual outcomes at waking, not your current condition. The world clock and local patrols advanced.</p>',[[backOverride?'Back to diner':'Back to alarms',back],['Resume',play]])
}

function homeRestVitals(){return {...countySleepVitals(),stamina:g.stam}}

function takeRest(delta,h){
 const blocked=homeRestReason(h,delta)
 if(blocked==='Return to the sleeping shelter')return play()
 if(blocked)return h?houseMenu(h):diner()
 resetMotion()
 const rate=houseRestRate(h),b=g.free,record=isCountySandbox()?{start:b.minutes,before:homeRestVitals()}:null
 advanceField(delta,1,true,false,rate)
 g.stam=needLimits().cap;g.tired=0;g.grace=5
 patrolRefresh()
 if(record){record.end=b.minutes;record.after=homeRestVitals();(b.homeSleepLog??={})[homeRestKey(h)]=record}
 fieldLog(h?'You woke at '+h.name+'.':'You woke to fresh tracks outside.')
 save();if(h)houseMenu(h);else diner()
}

function alarm(h){
 const back=h?()=>houseMenu(h):diner,backLabel=h?'Back to safehouse':'Back to diner',name=h?h.name:'Red Pine'
 const b=g.free,now=b.minutes,r=b.bed,rate=houseRestRate(h)
 const slots=[]
 function add(title,at){
  const remaining=at-now
  if(!Number.isFinite(remaining)||remaining<=0||remaining>480||!isCountySandbox()&&remaining<1)return
  const delta=Math.max(1,remaining),imminent=remaining<1
  if(imminent)title+=' (within one minute)'
  const old=slots.find(o=>Math.abs(o.delta-delta)<.00001)
  if(old){old.title+=' / '+title;old.imminent||=imminent}
  else slots.push({title,delta,imminent})
 }
 const next=t=>Math.floor((now-t)/1440+1)*1440+t
 add('Daybreak',next(360))
 add('Evening rain',b.nextRain)
 if(b.roundsOn||b.rations?.enabled||b.len||b.dee||b.rhea||b.noel||b.inez)add('Morning check',next(480))
 if(b.len?.arrives)add('Len arrives',b.len.arrives)
 if(b.dee?.arrives)add('Dee arrives',b.dee.arrives)
 if(b.rhea?.arrives)add('Rhea arrives',b.rhea.arrives)
 if(b.noel?.arrives)add('Noel arrives',b.noel.arrives)
 if(b.inez?.arrives)add('Inez arrives',b.inez.arrives)
 if(b.security)add('Perimeter night check',next(1320))
 if(b.trip)add('June home',b.trip.back)
 if(r?.due&&!r.portions)add(r.stage+1===seeds[r.crop].stages?'Greens ready':'Check soil',r.due)
 if(r?.portions)add('Before spoilage',r.due-30)
 if(rate>1)add('Prepared-bed power nap',now+30)
 const needLimit=isCountySandbox()?homeRestNeedLimit():null
 if(needLimit)add('Before urgent '+needLimit.need,now+needLimit.minutes)
 add('Short nap',now+60);add('Four hours',now+240);add('Eight hours',now+480)
 slots.sort((a,b)=>a.delta-b.delta)
 show('alarm','<small>'+name+' · '+time()+'</small><h2>Set an alarm</h2><p>Rest up to eight hours. Patrols change while you sleep. Check the cost before you settle in.</p>'+(needLimit?'<p>Current personal needs limit a lower-risk rest to '+needLimit.minutes+' min before urgent '+needLimit.need+'. This is an optional alarm, not a safety guarantee.</p>':'')+(rate>1?'<p>Prepared bed · 30% faster fatigue recovery; food and water costs unchanged.</p>':''),[
  [backLabel,back],...slots.map(({title,delta,imminent})=>[title+' · '+clockLabel(now+delta)+(isCountySandbox()?' · '+Math.ceil(delta)+' min'+(homeRestReason(h,delta)?' · '+homeRestReason(h,delta):'') : ''),()=>{
   const owner=g,needsAlarm=title.includes('Before urgent ')
   const sameRest=()=>g===owner&&g.free===b&&b.minutes===now&&houseRestRate(h)===rate
   const confirm=()=>{
    const reason=homeRestReason(h,delta)
    show('alarm','<small>'+name+' · '+Math.ceil(delta)+' min</small><h2>'+title+'</h2><p>'+timePreview(delta,true,false,1,false,houseRestRate(h))+'</p>'+(imminent?'<p>Recorded event is less than one minute away. This uses the existing minimum one game minute of rest; the clock still advances normally.</p>':'')+(isCountySandbox()?'<p>Eating or drinking here does not advance the clock. '+(needsAlarm?'A needs-based alarm will be recalculated.':'Your chosen wake time stays the same.')+'</p>':''),[
     ['Change time',()=>alarm(h)],[reason||'Sleep until '+clockLabel(now+delta),reason?null:()=>{
      if(isCountySandbox()&&!sameRest())return alarm(h)
      if(needsAlarm&&(homeRestNeedLimit()?.minutes!==needLimit?.minutes||homeRestNeedLimit()?.need!==needLimit?.need))return alarm(h)
      takeRest(delta,h)
     }],[backLabel,back],...restPrepRows(()=>sameRest()&&restPrepAllowed(homeRestReason(h,delta)),()=>sameRest()&&!needsAlarm&&restPrepAllowed(homeRestReason(h,delta))?confirm():alarm(h),!h)])
   }
   confirm()
  }]),...(isCountySandbox()&&b.homeSleepLog?.[homeRestKey(h)]?[['Last sleep summary',()=>homeRestSummary(h,b.homeSleepLog[homeRestKey(h)])]]:[]),...restPrepRows(()=>g.free===b&&b.minutes===now&&restPrepAllowed(homeRestReason(h,1)),()=>alarm(h),!h)])
}

// Ordinary awake time is distinct from sleep. In an actually shut,
// quiet Red Pine shelter, permit bounded explicit waiting with normal
// deprivation and fatigue even when sleep is blocked by those needs.
function homeWaitReason(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||nearby()!==0||!weatherSheltered())return 'Return inside Red Pine'
 if(!shelterQuiet())return 'Clear nearby danger'
 const door=redPineDoorState(b)
 return !door?.closed||door.broken?'Shut an intact diner entrance first':''
}
function homeWaitEvents(b=g.free,extended=false){
 if(!isCountySandbox()||g.free!==b)return []
 const now=b.minutes,events=[]
 const add=(title,at)=>{if(Number.isFinite(at)&&at>now)events.push({title,at})}
 add('Evening rain',b.nextRain)
 if(extended&&b.security)add('Perimeter night check',(Math.floor((now-1320)/1440)+1)*1440+1320)
 if(b.trip)add('June home',b.trip.back)
 if(b.bed?.due)add(b.bed.portions?'Crop expiry':b.bed.stage+1===seeds[b.bed.crop]?.stages?'Greens ready':'Check soil',b.bed.due)
 if(b.len?.arrives)add('Len arrives',b.len.arrives)
 if(b.dee?.arrives)add('Dee arrives',b.dee.arrives)
 if(b.rhea?.arrives)add('Rhea arrives',b.rhea.arrives)
 if(b.noel?.arrives)add('Noel arrives',b.noel.arrives)
 if(b.inez?.arrives)add('Inez arrives',b.inez.arrives)
 if(b.len||b.dee||b.rhea||b.noel||b.inez||b.rations?.enabled||b.roundsOn)add('Morning check',nextBreakfast())
 return events.sort((a,b)=>a.at-b.at)
}
function homeWaitSlots(b=g.free,extended=false){
 if(!isCountySandbox()||g.free!==b)return []
 const now=b.minutes,limit=extended?240:60,slots=[{title:'Wait 15 minutes',delta:15},{title:'Wait 30 minutes',delta:30},{title:'Wait 60 minutes',delta:60}]
 if(extended)slots.push({title:'Wait 120 minutes',delta:120},{title:'Wait 240 minutes',delta:240})
 for(const {title,at} of homeWaitEvents(b,extended)){
  const delta=at-now;if(delta>limit)continue
  const minutes=Math.max(1,delta),existing=slots.find(q=>Math.abs(q.delta-minutes)<1e-8)
  if(existing)existing.title+=' / '+title;else slots.push({title,delta:minutes})
 }
 return slots.sort((a,c)=>a.delta-c.delta)
}
function homeNextEvent(b=g.free){
 if(!isCountySandbox()||g.free!==b)return null
 const events=homeWaitEvents(b,true),first=events[0]
 if(!first)return null
 const at=first.at,delta=at-b.minutes,title=events.filter(e=>Math.abs(e.at-at)<1e-8).map(e=>e.title).join(' / ')
 const slot=delta<=240?homeWaitSlots(b,true).find(s=>Math.abs(s.delta-Math.max(1,delta))<1e-8):null
 return {at,delta,title,slot:slot||null,reason:homeWaitReason(b)}
}
function homeNextEventRow(b=g.free){
 const owner=g,started=b.minutes,q=homeNextEvent(b)
 if(!q?.slot)return []
 return [['Review next event · '+q.title+' · '+Math.ceil(q.delta)+' min',!q.reason?()=>{
  if(g!==owner||g.free!==b||b.minutes!==started||JSON.stringify(homeNextEvent(b))!==JSON.stringify(q))return diner()
  homeWaitQuote(q.slot)
 }:null]]
}
// Longer awake pauses replay the existing hourly operation, including
// its patrol refresh and local entrance check, rather than jumping time.
function homeWaitAdvance(b,delta){
 if(!Number.isFinite(delta)||delta<1||delta>240||homeWaitReason(b))return {elapsed:0,reason:homeWaitReason(b)||'Invalid wait'}
 const start=b.minutes,end=start+delta
 let reason=''
 for(let i=0;i<4&&end-b.minutes>1e-7;i++){
  const remaining=end-b.minutes,part=remaining>60&&remaining<61?remaining-1:Math.min(60,remaining)
  if((reason=homeWaitReason(b)))break
  advanceField(part,1,false,false);g.grace=Math.max(0,(g.grace||0)-part);patrolRefresh()
  if((reason=homeWaitReason(b)))break
 }
 return {elapsed:b.minutes-start,reason}
}
function homeWaitQuote(q){
 const b=g.free,owner=g,started=b.minutes
 const same=()=>g===owner&&g.free===b&&b.minutes===started&&!homeWaitReason(b)&&homeWaitSlots(b,true).some(s=>s.title===q.title&&Math.abs(s.delta-q.delta)<1e-8)
 if(!same())return homeWaitMenu()
   const limit=previewNeedStrain(b,q.delta,1,false)
   const critical=g.hunger+q.delta*hungerRate>=98||g.thirst+q.delta*thirstRate>=95
   show('alarm','<small>Red Pine · '+Math.ceil(q.delta)+' min awake</small><h2>'+safe(q.title)+'</h2><p>'+timePreview(q.delta,false,false,1)+'</p><p>Projected water-shortage strain '+Math.round(strainLevel(b.needStrain?.water))+'% → '+Math.round(limit.water)+'%; food-shortage strain '+Math.round(strainLevel(b.needStrain?.food))+'% → '+Math.round(limit.food)+'%.</p>'+(critical?'<p>Serious deprivation is projected. Waiting does not restore these needs.</p>':'')+'<p>Patrols can change. No new protection or supply is guaranteed.</p>'+(q.delta>60?'<p>Hourly safety rechecks may end this wait early. The preview assumes the full time elapses.</p>':'') ,[
    ['Change wait time',homeWaitMenu],['Wait awake until '+clockLabel(started+q.delta),()=>{
     if(!same())return homeWaitMenu()
     const result=homeWaitAdvance(b,q.delta),elapsed=Math.round(result.elapsed)
     fieldLog('Waited awake at Red Pine for '+elapsed+' min.'+(result.reason&&q.delta>60?(result.elapsed<q.delta-1e-7?' Stopped: ':' At end: ')+result.reason+'.':''));save()
     if(q.delta>60&&result.reason)return show('alarm','<small>Red Pine · Awake time</small><h2>'+(result.elapsed<q.delta-1e-7?'Wait interrupted':'Wait complete · check surroundings')+'</h2><p>'+elapsed+' of '+Math.round(q.delta)+' minutes passed. '+safe(result.reason)+'. Check your surroundings.</p>',[['Resume',play]])
     diner()
    }],['Back to diner',diner]])
}
function homeWaitMenu(){
 const b=g.free,owner=g,started=b.minutes,reason=homeWaitReason(b),slots=homeWaitSlots(b,true)
 const same=()=>g===owner&&g.free===b&&b.minutes===started&&!homeWaitReason(b)
 show('alarm','<small>Red Pine · Awake time</small><h2>Stay awake and wait</h2><p>Pass 15 minutes to four hours inside the shut diner, or wait for a recorded event. This is not sleep: fatigue and deprivation continue normally, even at severe need levels. No stamina refill, injury treatment or extra supplies. The world clock, resident duties, rain and patrols still advance.</p>'+(reason?'<p>'+safe(reason)+'</p>':'')+'<p>Long waits recheck the actual entrance and nearby danger at most every 60 game minutes and stop if unsafe. Review current condition before continuing.</p>',[
  ['Back to diner',diner],...slots.map(q=>[q.title+' · '+clockLabel(started+q.delta),reason?null:()=>{if(!same())return homeWaitMenu();homeWaitQuote(q)}])])
}
function redPinePatrolBodies(b=g?.free){
 const key=patrolKey([-8,-8])
 const list=b===g.free&&b.patrolKey===key&&Array.isArray(g.foes)&&!b.cellarSession?g.foes:b.patrols?.[key]?.foes
 return Array.isArray(list)?list:[]
}

function redPineGroundBodies(b=g?.free){
 if(!isCountySandbox()||!b)return []
 const key=patrolKey([-8,-8])
 // Use the actual active patrol only when it is the Red Pine sector.
 // While away, the same physical body positions are in its saved ledger.
 const list=redPinePatrolBodies(b)
 return (Array.isArray(list)?list:[]).filter(f=>f&&!f.hp&&safeCorpseRecord(f.corpse)&&patrolPoint(f.p)&&dist(f.p,[-8,-8])<redPineGroundRadius).map(f=>({id:f.corpse.id,p:f.p.slice(),d:dist(f.p,[-8,-8])})).sort((a,c)=>a.d-c.d||a.id.localeCompare(c.id))
}

function groundDutySegment(a,z,b){
 const n=Math.max(1,Math.ceil(dist(a,z)/.25)),foes=redPinePatrolBodies(b).filter(f=>f.hp>0&&patrolPoint(f.p))
 for(let i=0;i<=n;i++){
  const p=[a[0]+(z[0]-a[0])*i/n,a[1]+(z[1]-a[1])*i/n]
  if(!clear(...p)||foes.some(f=>dist(f.p,p)<3.3))return false
 }
 return true
}

function groundDutyPath(a,z,b){
 const nodes=[a,z,...groundsRouteNodes],cost=nodes.map(()=>Infinity),last=nodes.map(()=>-1),pending=new Set(nodes.map((_,i)=>i))
 cost[0]=0
 while(pending.size){
  const i=[...pending].reduce((x,y)=>cost[x]<=cost[y]?x:y);pending.delete(i)
  if(!Number.isFinite(cost[i]))break
  if(i===1){const route=[];for(let j=i;j>=0;j=last[j])route.unshift(nodes[j].slice());return {route,length:cost[i]}}
  for(const j of pending){const step=dist(nodes[i],nodes[j]);if(cost[i]+step<cost[j]&&groundDutySegment(nodes[i],nodes[j],b)){cost[j]=cost[i]+step;last[j]=i}}
 }
 return null
}

function groundDutyPlan(b=g?.free,worker='Len'){
 if(!isCountySandbox()||!b?.security||b.groundsTask||b.cellarSession)return null
 const home=worker==='Dee'?[-8.55,-8.2]:[-7.24,-8.2]
 for(const body of redPineGroundBodies(b)){
  if(bodyDrag?.c?.id===body.id||redPineDoorState(b)?.closed&&(Math.abs(body.p[0]+8)>2.4||Math.abs(body.p[1]+8)>3.1))continue
  const approach=groundDutyPath(home,body.p,b);if(!approach)continue
  const angle=Math.atan2(body.p[1]+8,body.p[0]+8)
  const candidates=[0,1,-1,2,-2,3,-3,4,-4].map(i=>[-8+14.3*Math.cos(angle+i*Math.PI/8),-8+14.3*Math.sin(angle+i*Math.PI/8)])
  for(const drop of candidates){
   const haul=groundDutyPath(body.p,drop,b);if(!haul||haul.length>32)continue
   return {kind:'grounds',label:'Clear one recorded body · '+(Math.ceil(approach.length)+2+Math.max(1,Math.ceil(haul.length*2)))+' min',bodyId:body.id,source:body.p.slice(),approach:approach.route,approachLength:approach.length,route:haul.route,haulLength:haul.length}
  }
 }
 return null
}

function routeProgress(route,distance){
 let remain=Math.max(0,distance)
 for(let i=1;i<route.length;i++){
  const a=route[i-1],z=route[i],length=dist(a,z)
  if(remain<=length){const t=length?remain/length:1;return {p:[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t],angle:Math.atan2(a[0]-z[0],a[1]-z[1]),segment:i}}
  remain-=length
 }
 return {p:route.at(-1).slice(),angle:0,segment:route.length-1}
}

function beginGroundDuty(b,worker){
 const plan=groundDutyPlan(b,worker);if(!plan)return false
 const start=b.minutes,haulAt=start+Math.ceil(plan.approachLength)+2
 b.groundsTask={...plan,worker,start,haulAt,finish:haulAt+Math.max(1,Math.ceil(plan.haulLength*2)),last:plan.source.slice(),progress:0,approachProgress:0}
 b.groundsReport=worker+' started grounds duty.';fieldLog(b.groundsReport);return true
}

function endGroundDuty(b,ok,reason){
 const task=b.groundsTask;if(!task)return
 const worker=task.worker,resident=worker==='Dee'?b.dee:b.len
 b.groundsReport=worker+(ok?' cleared one recorded body from the grounds.':' stopped grounds duty · '+reason+'.')
 if(resident&&resident.day===dayNumber()){
  resident.done=ok?'Cleared one body':'Grounds duty interrupted'
  if(resident.rotaPendingDay===resident.day)specialistRotaFinish(resident,ok)
 }
 delete b.groundsTask;fieldLog(b.groundsReport)
 if(b.patrolKey===patrolKey([-8,-8])&&!b.cellarSession)rememberPatrol()
 save()
}

function groundDutyStep(b,end){
 const t=b.groundsTask;if(!t||!isCountySandbox())return
 const resident=t.worker==='Dee'?b.dee:b.len
 if(!resident||resident.arrives||!resident.maintenance||resident.auto)return endGroundDuty(b,false,'worker unavailable')
 const body=redPinePatrolBodies(b).find(f=>!f.hp&&f.corpse?.id===t.bodyId)
 if(!body||!patrolPoint(body.p)||!patrolPoint(t.last)||dist(body.p,t.last)>.15||bodyDrag?.c?.id===t.bodyId)return endGroundDuty(b,false,'body no longer available')
 if(!Array.isArray(t.route)||!Array.isArray(t.approach)||t.route.length<2||t.approach.length<2||t.route.length>16||t.approach.length>16||!t.route.every(patrolPoint)||!t.approach.every(patrolPoint)||![t.start,t.haulAt,t.finish,t.haulLength,t.approachLength,t.progress,t.approachProgress].every(Number.isFinite)||t.finish<=t.haulAt)return endGroundDuty(b,false,'invalid route')
 const approachDistance=Math.max(t.approachProgress,Math.min(t.approachLength,(end-t.start)*t.approachLength/Math.max(1,t.haulAt-t.start)))
 for(let d=t.approachProgress;d<approachDistance-1e-7;){
  const nd=Math.min(approachDistance,d+.2),a=routeProgress(t.approach,d).p,z=routeProgress(t.approach,nd).p
  if(!groundDutySegment(a,z,b))return endGroundDuty(b,false,'route to body obstructed')
  t.approachProgress=nd;d=nd
 }
 if(end<=t.haulAt)return
 const nextDistance=Math.max(t.progress,Math.min(t.haulLength,(end-t.haulAt)*t.haulLength/(t.finish-t.haulAt)))
 // Advance every traversed short interval, so a large sleep/time skip
 // follows precisely the same checked polyline as live play.
 for(let d=t.progress;d<nextDistance-1e-7;){
  const nd=Math.min(nextDistance,d+.2),next=routeProgress(t.route,nd)
  if(!groundDutySegment(body.p,next.p,b))return endGroundDuty(b,false,'route obstructed')
  body.p=next.p;body.angle=next.angle;body.bodyAngle=next.angle;t.last=next.p.slice();t.progress=nd;d=nd
 }
 // During travel advanceField may run before the new district spawns.
 // Mirror only this exact body position into the current patrol record so
 // an in-progress grounds job remains coherent when crossing districts.
 if(b.patrolKey===patrolKey([-8,-8])&&!b.cellarSession&&g.foes?.includes(body)){
  const stored=b.patrols?.[b.patrolKey]?.foes?.find(f=>!f.hp&&f.corpse?.id===t.bodyId)
  if(stored){stored.p=body.p.slice();stored.angle=body.angle}else rememberPatrol()
 }
 if(end>=t.finish-1e-7)endGroundDuty(b,dist(body.p,[-8,-8])>=redPineGroundRadius,'route incomplete')
}

function groundDutyActor(b,name){
 const t=b.groundsTask
 if(!t||t.worker!==name||!Array.isArray(t.route)||!Array.isArray(t.approach)||t.route.length<2||t.approach.length<2||!t.route.every(patrolPoint)||!t.approach.every(patrolPoint)||![t.progress,t.approachProgress,t.haulAt,t.start].every(Number.isFinite))return null
 const p=b.minutes<t.haulAt?routeProgress(t.approach,t.approachProgress):routeProgress(t.route,t.progress)
 if(!clear(...p.p))return null
 return {p:p.p,angle:p.angle,walk:.65,stride:(b.minutes-t.start)*.6,animation:b.minutes>=t.haulAt?'maintenance':null,onDuty:true}
}

function redPineGrounds(){
 if(!isCountySandbox())return securityMenu()
 const bodies=redPineGroundBodies(),direction=p=>{
  const a=p[0]+8,z=p[1]+8
  if(Math.hypot(a,z)<1)return 'Beside the diner'
  if(Math.abs(a)>Math.abs(z)*1.6)return a>0?'East':'West'
  if(Math.abs(z)>Math.abs(a)*1.6)return z>0?'South':'North'
  return (z>0?'South':'North')+'-'+(a>0?'east':'west')
 }
 const lines=bodies.map(f=>'<p>'+direction(f.p)+' · '+Math.round(f.d)+' m from diner</p>').join('')
 const task=g.free.groundsTask,report=task?task.worker+' clearing one body · '+Math.max(0,Math.ceil(task.finish-g.free.minutes))+' min remaining':g.free.groundsReport||'No grounds duty recorded.'
 show('rounds','<small>Red Pine · Grounds</small><h2>Clear the grounds</h2><div class="resource-stack"><strong>'+bodies.length+'</strong><span>Recorded fallen infected within '+redPineGroundRadius+' m</span></div><p>'+(bodies.length?'The recorded bodies add one point of simulated night pressure until moved beyond the grounds.':'No recorded bodies are within the grounds; no extra pressure from them.')+'</p><p>'+safe(report)+'</p>'+(lines||'')+'<p>Approach a body and use its context action to drag it clear. This list is only from the active or saved patrol, not a live map of threats.</p>',[['Back to perimeter',securityMenu],['Resume',play]])
}

function securityStatus(b){return b.security?'Condition '+b.security.condition+'/3':'Unbuilt'}

// A new assignment chooses the next eligible breakfast. Do not revoke
// today's actually recorded completed perimeter check by changing that
// preference later. The old flag path is retained for older save records.
function guardRecorded(b,day){
 const l=b.len
 if(!l||l.arrives||b.security?.guardDay!==day)return false
 return !!(l.guard||l.auto||isCountySandbox()&&l.day===day&&l.food&&l.water&&['Checked perimeter','Repaired perimeter'].includes(l.done))
}
function guardReady(b){return guardRecorded(b,Math.floor(b.minutes/1440)+1)}

function securityNightProjection(b,at=b.minutes){
 const sec=b.security,day=Math.floor(at/1440)+1
 if(!sec)return null
 const rain=rainfall(at)>.70?1:0,guard=guardRecorded(b,day)?1:0,tidy=tidyBonus(b,day)
 const bodyCount=redPineGroundBodies(b).length,bodyPressure=bodyCount>0?1:0
 const pressure=Math.max(0,1+rain+bodyPressure-guard-tidy),absorbed=pressure>0&&sec.fence?.condition>0?1:0,loss=pressure-absorbed
 const condition=Math.max(0,sec.condition-loss),plan={day,at,rain,guard,tidy,pressure,absorbed,loss,condition,fence:sec.fence?Math.max(0,sec.fence.condition-absorbed):null}
 // Abstract offscreen pressure can reach an existing shut entrance only
 // after the outer watch condition is exhausted. Physical active attacks
 // remain the sole source of impacts while the player is at Red Pine.
 if(isCountySandbox()){plan.bodyCount=bodyCount;plan.bodyPressure=bodyPressure}
 const door=redPineDoorState(b)
 if(door){plan.doorWear=door.wear;plan.doorExposed=!!door.closed&&loss>0&&condition===0;plan.doorAwayWear=Math.min(redPineDoorMax,door.wear+Number(plan.doorExposed))}
 return plan
}

function securityNight(away=dist(g.p,[-8,-8])>38){
 const b=g.free,sec=b.security,day=dayNumber()
 if(!sec||sec.lastNight===day)return
 const plan=securityNightProjection(b);sec.lastNight=day
 if(plan.absorbed){sec.fence.condition=plan.fence;fieldLog('The reinforced fence absorbed one level of night pressure.')}
 sec.condition=plan.condition
 sec.report=plan.loss?'Night pressure wore the perimeter down to '+sec.condition+'/3.':'The watch held. No perimeter wear tonight.'
 if(plan.bodyPressure)sec.report+=' Recorded bodies near the diner added one level of pressure.'
 if(away&&plan.doorExposed){
  redPineDoorWrite(plan.doorAwayWear<redPineDoorMax,plan.doorAwayWear)
  const doorReport=plan.doorAwayWear>=redPineDoorMax?'Away check · The diner entrance failed after the outer perimeter gave way.':'Away check · The exposed diner door lost one impact of condition.'
  sec.report+=' '+doorReport;fieldLog(doorReport)
 }
 fieldLog(sec.report)
}

function securityForecast(){
 const b=g.free;if(!b.security)return securityMenu()
 const next=(Math.floor((b.minutes-1320)/1440)+1)*1440+1320,p=securityNightProjection(b,next),sec=b.security
 show('rounds','<small>Red Pine · Planning</small><h2>Next perimeter check</h2><p>Day '+p.day+' · '+clockLabel(next)+' · '+Math.ceil(next-b.minutes)+' min away</p><p>Base pressure · 1<br>Heavy rain · +'+p.rain+'<br>Completed watch · −'+p.guard+'<br>Cleared refuse · −'+p.tidy+(p.bodyCount==null?'':'<br>Grounds · '+p.bodyCount+' recorded bodies · +'+p.bodyPressure)+'</p><p>Projected pressure · '+p.pressure+'<br>Fence absorbs · '+p.absorbed+'<br>Perimeter wear · '+p.loss+'<br>Perimeter condition · '+sec.condition+'/3 → '+p.condition+'/3'+(p.fence==null?'':'<br>Fence condition · '+sec.fence.condition+'/2 → '+p.fence+'/2')+(p.doorWear==null?'':'<br>Diner door · '+(redPineDoorMax-p.doorWear)+'/4 → '+(redPineDoorMax-p.doorAwayWear)+'/4 if away at check'+(p.doorExposed?' · Outer perimeter exhausted':' · No extra away damage'))+'</p><p>Conditional on current installed projects and completed tasks. Tomorrow’s breakfast, assignments and maintenance are not assumed complete. The forecast spends nothing and does not advance the clock.</p>',[['Back',securityMenu]])
}

function redPineDoorState(b=g?.free){
 const d=b?.security?.door;if(!d||!isCountySandbox())return null
 const wear=Math.max(0,Math.min(redPineDoorMax,Math.floor(Number(d.wear)||0)))
 return {wear,closed:!!d.closed&&wear<redPineDoorMax,broken:wear>=redPineDoorMax}
}

function redPineDoorNear(p=g?.p){
 if(!p||!redPineDoorState()||g.free.cellarSession)return false
 return Math.abs(p[0]+8)<1.45&&Math.abs(p[1]+5.07)<1.58
}

function redPineDoorObstruction(close=true){
 const [x,z]=redPineDoorPoint
 // Preserve the exact original threshold and inward swing envelope.
 // Distinguish only your occupancy from another physical obstruction;
 // no position or identity is revealed through the door.
 const blocks=o=>!!(o?.hp&&(Math.abs(o.p[0]-x)<1.14&&Math.abs(o.p[1]-z)<.54||!close&&Math.abs(o.p[0]-(x-.75))<.50&&Math.abs(o.p[1]-(z-.73))<1.0))
 return {self:blocks(g),other:(g.foes||[]).some(blocks)}
}
function redPineDoorOccupied(close=true){const q=redPineDoorObstruction(close);return q.self||q.other}

function redPineDoorNoise(radius){
 fx('rustle')
 const p=redPineDoorPoint
 for(const f of g.foes||[])if(f.hp&&dist(f.p,p)<radius){
  f.sound=[p[0],p[1]+Math.sign(f.p[1]-p[1])*.62];f.way=null
 }
}

function redPineDoorWrite(closed,wear){
 entranceSoundMemory=null
 const d=g.free.security.door
 d.wear=Math.max(0,Math.min(redPineDoorMax,wear));d.closed=!!closed&&d.wear<redPineDoorMax
}

function redPineDoorMenu(){
 if(!redPineDoorNear())return play()
 const owner=g,d=g.free.security.door,state=redPineDoorState(),inside=g.p[1]<redPineDoorPoint[1]-.52
 const current=()=>g===owner&&g.free.security?.door===d&&redPineDoorNear()
 const workSafe=()=>current()&&g.p[1]<redPineDoorPoint[1]-.52&&shelterQuiet()&&!redPineDoorOccupied()&&!redPineDoorOccupied(false)
 const rows=[['Step away',play]],block=state.broken?null:redPineDoorObstruction(!state.closed)
 if(!state.broken){
  const close=!state.closed,occupied=block.self||block.other
  const blocked=block.self?(close?'Step clear to close':'Step clear to open'):(close?'Doorway obstructed · Cannot close':'Doorway obstructed · Cannot open')
  rows.push([occupied?blocked:close?'Close diner door':'Open diner door',!occupied?()=>{
   const next=redPineDoorState()
   if(!current()||next.broken||next.closed===close||redPineDoorOccupied(close))return redPineDoorMenu()
   redPineDoorWrite(close,next.wear);uiClip('door-creak','mp3');redPineDoorNoise(close?4:3);fieldLog('Red Pine · '+(close?'Closed':'Opened')+' the diner door.');save();play()
  }:null])
 }
 if(inside&&state.wear>0){
  const cost=state.broken?2:1,mins=state.broken?30:15,restore=state.broken
  rows.push([(restore?'Restore diner door':'Repair diner door')+' · '+cost+' scrap · '+mins+' min',workSafe()&&g.scrap>=cost?()=>{
   const next=redPineDoorState()
   if(!workSafe()||!next.wear||next.broken!==restore||g.scrap<cost)return redPineDoorMenu()
   g.scrap-=cost;advanceField(mins);redPineDoorWrite(restore?false:next.closed,0);redPineDoorNoise(12);fieldLog('Red Pine · '+(restore?'Restored':'Repaired')+' the diner door.');save();play()
  }:null])
 }
 if(inside&&nearby()===0)rows.push(['Diner',diner])
 const status=state.broken?'Broken · entrance open':(state.closed?'Shut':'Open')+' · '+(redPineDoorMax-state.wear)+'/'+redPineDoorMax+' impacts remaining'
 const heard=inside&&state.closed?'<section class="base-context"><h3>Listen at the entrance</h3><p>'+(entranceSoundCue()||'No recent exterior sound recorded at this doorway.')+' Quiet does not establish safety. Step away and listen again if needed.</p></section>':''
 show('house','<small>Red Pine · Entrance</small><h2>Diner door</h2><p>'+status+'</p><p>Opening or closing makes a little noise. A closed door breaks line of sight and blocks bodies, but infected who observed a survivor can damage it. Work from inside when the threshold is clear and the area quiet.</p>'+heard+(block?.self?'<p>You are in the doorway or swing arc. Step clear first.</p>':'')+(block?.other?'<p>Another physical obstruction occupies the doorway or swing arc. The door cannot move until it is clear.</p>':''),rows)
}

function redPineDoorBreach(f,dt){
 const d=redPineDoorState(),[x,z]=redPineDoorPoint
 if(!d?.closed||g.free.cellarSession||!f.hp||!f.alert||!f.seen||Math.abs(f.p[0]-x)>1.04||Math.abs(f.p[1]-z)>1.33||((f.seen[1]-z)*(f.p[1]-z)>0&&dist(f.seen,[x,z])>1.1)){
  delete f.dinerPound;return false
 }
 f.angle=Math.atan2(f.p[0]-x,f.p[1]-z);f.dinerPound=(f.dinerPound||0)+dt;f.uncoil=Math.max(0,1-Math.abs(.7-f.dinerPound)*4)
 if(f.dinerPound>=.85){
  f.dinerPound=0;fx('impact',f);const wear=d.wear+1;redPineDoorWrite(wear<redPineDoorMax,wear)
  if(wear>=redPineDoorMax){f.way=null;f.seen=[x,z+Math.sign(z-f.p[1])*1.1];f.checking=false;fieldLog('Red Pine · The diner door gave way.')}
  save()
 }
 return true
}

function securityAccess(){return nearby()===0&&shelterQuiet()}

function securityMenu(){
 const b=g.free,sec=b.security,rows=[['Back to diner',diner]]
 const access=securityAccess()
 if(!sec)rows.push(['Build watch post · 2 scrap · 30 min',access&&g.scrap>=2?()=>{
  if(!securityAccess()||g.scrap<2||b.security)return securityMenu()
  g.scrap-=2;advanceField(30);b.security={condition:3};fieldLog('You established a watch post at Red Pine.');save();if(isCountySandbox())panelTabs['security-shell']=1;securityMenu()
 }:null])
 else{
  rows.push(['Repair perimeter · 1 scrap · 15 min',access&&sec.condition<3&&g.scrap?()=>{
   if(!securityAccess()||sec.condition>=3||!g.scrap)return securityMenu()
   g.scrap--;advanceField(15);sec.condition=Math.min(3,sec.condition+1);fieldLog('You repaired one level of perimeter condition.');save();securityMenu()
  }:null],['Inspect perimeter',access?securityInspect:null],['Next perimeter check',securityForecast])
  if(b.len&&!b.len.arrives)rows.push(['Discuss watch duty',access?dutyConversation:null])
  if(!sec.fence)rows.push(['Fit reinforced fence panel · 2 scrap · 30 min',access&&g.scrap>=2?()=>{
   if(!securityAccess()||sec.fence||g.scrap<2)return securityMenu()
   g.scrap-=2;advanceField(30);sec.fence={condition:2};save();securityMenu()
  }:null])
  else rows.push(['Repair fence · 1 scrap · 15 min · '+sec.fence.condition+'/2',access&&g.scrap&&sec.fence.condition<2?()=>{
   if(!securityAccess()||g.scrap<1||sec.fence.condition>=2)return securityMenu()
   g.scrap--;advanceField(15);sec.fence.condition=Math.min(2,sec.fence.condition+1);save();securityMenu()
  }:null])
  if(isCountySandbox()&&!sec.door)rows.push(['Fit diner door · 2 scrap + 1 fuse · 35 min',access&&g.scrap>=2&&g.parts>0?()=>{
   if(!securityAccess()||sec.door||g.scrap<2||g.parts<1)return securityMenu()
   g.scrap-=2;g.parts--;advanceField(35);sec.door={closed:false,wear:0};fieldLog('Fitted the diner entrance door. It is open.');save();securityMenu()
  }:null])
  else if(isCountySandbox()&&sec.door){const door=redPineDoorState();rows.push(['Diner door · '+(door.broken?'broken':door.closed?'shut':'open')+' · '+(redPineDoorMax-door.wear)+'/'+redPineDoorMax,redPineDoorNear()?redPineDoorMenu:null])}
  if(toolInPack('workHammer'))rows.push(['Work hammer perimeter repair · 1 scrap · 5 min',access&&sec.condition<3&&g.scrap?()=>{
   const tool=toolInPack('workHammer');if(!securityAccess()||!tool||g.scrap<1||sec.condition>=3)return securityMenu()
   g.scrap--;tool.left--;advanceField(5);sec.condition=Math.min(3,sec.condition+1);save();securityMenu()
  }:null])
 }
 const guide='A maintained watch post keeps newly arriving patrols farther from the diner. The post itself does not block entry; a fitted door does. At 22:00 weather and pressure wear it down; a fed resident assigned to the watch counters one level of wear and repairs with spare shared scrap at breakfast.'
 if(isCountySandbox()){
  const bodies=redPineGroundBodies(),door=redPineDoorState(b)
  rows.push(['Grounds · '+bodies.length+' recorded '+(bodies.length===1?'body':'bodies'),redPineGrounds])
  const cards='<div class="base-summary"><div><small>Watch</small><strong>'+(sec?sec.condition+'/3':'—')+'</strong></div><div><small>Fence</small><strong>'+(sec?.fence?sec.fence.condition+'/2':'—')+'</strong></div><div><small>Door</small><strong>'+(door?(redPineDoorMax-door.wear)+'/4':'—')+'</strong></div><div><small>Grounds</small><strong>'+bodies.length+'</strong></div></div>'
  show('rounds','<small>Red Pine · Safety</small><h2>Perimeter watch</h2>'+cards+'<details class="base-context"><summary>Safety status · '+(sec?'Watch established':'Unbuilt')+'</summary><p>'+(sec?.report?sec.report+'<br>':'')+guide+' Recorded fallen infected within '+redPineGroundRadius+' m add one point of night pressure until moved away.</p><p>Pack '+g.scrap+' scrap · Locker '+b.store.scrap+' scrap</p></details>',rows,'',defenseLayout)
 }else show('rounds','<small>Red Pine · Safety</small><h2>Perimeter watch</h2><p>'+securityStatus(b)+(sec?.report?'<br>'+sec.report:'')+'</p><p>'+guide+'</p><p>Pack '+g.scrap+' scrap · Locker '+b.store.scrap+' scrap</p>',rows)
}

function securityInspect(){
 if(!securityAccess()||!g.free.security)return securityMenu()
 const owner=g,sec=g.free.security,token=()=>securityMenu()
 const facts={condition:sec.condition,nearThreat:g.foes.some(f=>f.hp&&dist(f.p,[-8,-8])<14),guardReady:guardReady(g.free),spareScrap:g.free.store.scrap||0}
 show('rounds','<small>Red Pine</small><h2>Checking perimeter</h2><p>Looking for damage, supplies and a resident on duty.</p>',[['Back',token]])
 ABSENTLib.inspectPerimeter(facts).then(lines=>{
  if(g!==owner||g.free.security!==sec||mode!=='rounds'||actions[0]!==token)return
  const report=lines.length?lines:['Perimeter in working order; keep checking for threats.']
  sec.inspected=dayNumber()
  // Report records observations, not invented attacks or new loot.
  fieldLog('Watch inspection · '+report.join(' '));save()
  show('rounds','<small>Red Pine · Inspection</small><h2>Watch report</h2><p>'+report.join('<br>')+'</p>',[['Back',securityMenu]])
 }).catch(()=>{if(g===owner&&mode==='rounds'&&actions[0]===token)show('rounds','<h2>Inspection unavailable</h2><p>Perimeter condition remains unchanged.</p>',[['Back',securityMenu]])})
}

// Illustrative next-breakfast watch choice, separate from the actual
// completed guard-day ledger. Hold today's condition/fence/body records
// constant so the repair budget is a comparison, not a future promise.
// Conditional tray state at the next recorded breakfast, accounting for
// only existing stage cuts and one scheduled rain. No field state is mutated.
function gardenDutyTrayAt(b,at){
 if(!b.bed)return {state:'unbuilt'}
 const r={...b.bed},crop=seeds[r.crop]
 if(!crop)return {state:'empty'}
 if(!Number.isInteger(r.stage)||r.stage<0||r.stage>crop.stages||r.due&&(!Number.isFinite(r.due)||r.due<=b.minutes))return {state:'unknown'}
 let now=b.minutes,rain=Number.isFinite(b.nextRain)&&b.nextRain>now?b.nextRain:Infinity
 for(let i=0;i<6&&now<at;i++){
  const due=r.crop&&r.due>now?r.due:Infinity,cut=Math.min(at,due,rain)
  if(cut===due){if(r.portions){delete r.crop;delete r.portions;delete r.due}else if(++r.stage===crop.stages){r.portions=crop.yield;r.due+=1440}else r.due=null}
  if(cut===rain){if(r.crop&&!r.due)r.due=cut+crop.interval;rain+=1440}
  now=cut
 }
 if(!r.crop)return {state:'empty'}
 return {state:r.portions?'ripe':r.due?'wet':'dry',crop:r.crop,stage:r.stage,due:r.due||null,portions:r.portions||0}
}
function lenGardenDutyQuote(b,at,table){
 const tray=gardenDutyTrayAt(b,at),current=tableForecast(b,at),water=Math.max(0,current.water-current.need),reserve=optionalWorkReserve(b,'water')
 const catchNow=b.gardenWater?.bucket?Math.max(0,Math.min(2,Math.floor(Number(b.gardenWater.caught)||0))):0
 const catches=!!b.gardenWater?.bucket&&b.nextRain>b.minutes&&b.nextRain<=at,catchAfter=Math.min(2,catchNow+Number(catches))
 // Only the projected tray is advanced. Locker food and drinking water
 // stay today's recorded stock, as in the original table preview.
 let gardenMeals=tray.state==='ripe'&&b.gardenTable?Math.floor(tray.portions/2):0
 const taken=Math.min(gardenMeals,Math.max(0,current.need-current.shelf))
 const portions=tray.portions-taken*2
 let state=tray.state;if(state==='ripe'&&portions===0)state='empty'
 let job=state==='unbuilt'?'No tray fitted':state==='unknown'?'Check soil first':state==='empty'?'Plant cress':state==='wet'?'Wait for the growing stage':state==='dry'?catchAfter?'Water from irrigation catch':water>reserve?'Water from spare shared bottle':'Dry tray · No spare water':portions>=2&&spareWorkStock(b,'scrap')?'Seal one tin with spare scrap':'Leave the ripe crop'
 return {state,crop:tray.crop||null,due:tray.due||null,portions:Math.max(0,portions||0),catchNow,catchAfter,water,reserve,job,meal:!!table.rows.find(r=>r.name==='Len')?.food,drank:!!table.rows.find(r=>r.name==='Len')?.water,rota:!!b.len.restRota&&residentWorkStreak(b.len)>=2,juneTend:!!b.helped&&!!b.bed?.tend}
}
function lenWatchDutyQuote(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.security||!b.len||b.len.arrives||b.cellarSession)return null
 const at=nextBreakfast(),day=1+Math.floor(at/1440),night=(day-1)*1440+1320,p=securityNightProjection(b,night),table=tableForecast(b,at)
 if(!p)return null
 const meal=table.rows.find(r=>r.name==='Len'),rota=!!b.len.restRota&&residentWorkStreak(b.len)>=2,watch=b.security.condition
 const scenario=guard=>{
  const pressure=Math.max(0,1+p.rain+(p.bodyPressure||0)-p.tidy-guard),absorbed=pressure>0&&b.security.fence?.condition>0?1:0,loss=pressure-absorbed
  const needed=Math.max(0,loss+1-watch)
  return {guard,pressure,loss,after:Math.max(0,watch-loss),repair:needed<=3-watch?needed:null}
 }
 return {at,night,day,watch,food:!!meal?.food,water:!!meal?.water,rota,assignment:residentAssignment(b.len),without:scenario(0),with:scenario(1),garden:lenGardenDutyQuote(b,at,table),completedToday:guardReady(b)}
}
function lenWatchDutyMarkup(q){
 if(!q)return ''
 const repair=s=>s.repair===null?'Cannot retain one level with watch repair alone':s.repair+' scrap to retain one level'
 return '<section class="base-context"><h3>Next breakfast and watch</h3><p>Current assignment · '+safe(q.assignment)+'<br>'+(q.completedToday?'Today’s completed watch is still recorded. New assignments apply at the next eligible breakfast. <br>':'')+'Day '+q.day+' · '+clockLabel(q.at)+' breakfast · '+(q.food?'meal covered':'meal missing')+' / '+(q.water?'water covered':'water missing')+'. '+(q.rota?'Current two-shift rest rota may require rest instead of work. ':'')+'</p><div class="base-summary"><div><small>Current watch</small><strong>'+q.watch+'/3</strong></div><div><small>Without guard</small><strong>'+q.without.after+'/3</strong></div><div><small>If guard completed</small><strong>'+q.with.after+'/3</strong></div></div><p>Next duty-night, if current wear and recorded conditions were unchanged: without completed guard, '+repair(q.without)+'. With one actual completed guard, '+repair(q.with)+'.</p><p>Len needs a complete breakfast and the actual duty to reduce one point of pressure; choosing watch does not complete it now. A garden shift is forgone. No future meal, repair, spare shared scrap, weather or completed work is assumed.</p></section>'+ (q.garden?'<section class="base-context"><h3>Garden instead</h3><div class="base-summary"><div><small>Tray at breakfast</small><strong>'+safe(q.garden.state)+'</strong></div><div><small>Irrigation catch</small><strong>'+q.garden.catchNow+' → '+q.garden.catchAfter+'</strong></div><div><small>Locker after table</small><strong>'+q.garden.water+' / '+q.garden.reserve+' reserved</strong></div></div><p>If Len completes a garden shift: '+safe(q.garden.job)+'. '+(q.garden.rota?'Rest rota may prevent work. ':'')+(!q.garden.meal||!q.garden.drank?'The current shared table does not cover his full breakfast. ':'')+(q.garden.juneTend?'June’s optional crop preserving may change the tray first. ':'')+'The tray includes only recorded growth and scheduled rain, then the current table’s eligible garden portions. Drinking water and food are current locker/shelf stock only; future clean rain, trips, manual care and other work are not assumed. No planting or watering occurs here.</p></section>':'')
}
// One more existing original assignment in the same duty conversation.
function lenMaintenanceDutyQuote(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.len||b.len.arrives||b.cellarSession)return null
 const at=nextBreakfast(),table=tableForecast(b,at),meal=table.rows.find(r=>r.name==='Len'),rota=specialistRotaDue(b.len),plan=maintenancePlan(b)
 const rate=b.filter?rainCatchRate(b):0,left=b.filter?filterLeft(b):null,rainBefore=!!b.filter&&b.nextRain>b.minutes&&b.nextRain<=at,atLeft=left===null?null:Math.max(0,left-(rainBefore?rate:0))
 const willClean=b.filter&&atLeft<=rate,job=willClean?'Clean rain filter':plan.label
 return {at,kind:willClean?'filter':plan.kind,job,current:plan.label,food:!!meal?.food,water:!!meal?.water,rota,left,atLeft,rainBefore,rate,ifClean:willClean?filterCapacity:null}
}
function lenMaintenanceDutyMarkup(q){
 if(!q)return ''
 return '<section class="base-context"><h3>Maintenance instead</h3><p>Current upkeep check · '+safe(q.current)+'<br>If the recorded conditions hold at next breakfast: '+safe(q.job)+'. '+(q.rota?'Rest rota may require rest instead. ':'')+(!q.food||!q.water?'Current shared breakfast is not fully covered. ':'')+'</p>'+(q.left!==null?'<div class="base-summary"><div><small>Filter now</small><strong>'+q.left+'/'+filterCapacity+'</strong></div><div><small>At breakfast</small><strong>'+q.atLeft+'/'+filterCapacity+'</strong></div><div><small>If cleaned</small><strong>'+(q.ifClean===null?'Not due':q.ifClean+'/'+filterCapacity)+'</strong></div></div><p>'+(q.rainBefore?'Recorded rain falls before that duty. It uses the existing filter first. ':'No recorded rain falls before that duty. ')+(q.ifClean!==null?'A completed clean restores filter capacity for later rain; it does not add a bottle today. ':'Other upkeep follows the existing priority.')+'</p>':'')+'<p>Only one maintenance task after a full breakfast. No garden or guard completion. Future stock, repairs, other work and safety may change this.</p></section>'
}
function setLenMaintenance(b,l,enable){
 if(g.free!==b||b.len!==l||l.arrives||!securityAccess())return false
 delete l.auto;l.work=false;l.guard=false
 if(enable)l.maintenance=true;else delete l.maintenance
 fieldLog(enable?'Len agreed to one morning maintenance task after a full breakfast.':'Len returned to rest.');save();return true
}
function dutyConversation(){
 const b=g.free,l=b.len
 if(!l||l.arrives||!securityAccess())return communityMenu()
 const script=ABSENTLib.dutyStory(ABSENTDuty),line=script.ContinueMaximally()
 show('rounds','<small>Red Pine · Len</small><h2>Share the work</h2><p>'+escapedLine(line)+'</p>'+lenWatchDutyMarkup(lenWatchDutyQuote(b))+lenMaintenanceDutyMarkup(lenMaintenanceDutyQuote(b)),[
 ...script.currentChoices.map((c,i)=>[c.text,(i!==1||b.security)?()=>{
  if(g.free!==b||b.len!==l||l.arrives||!securityAccess()||(i===1&&!b.security))return communityMenu()
  script.ChooseChoiceIndex(i)
  l.work=i===0;l.guard=i===1;delete l.maintenance;delete l.auto
  fieldLog('Len assignment · '+(l.guard?'Perimeter watch':l.work?'Garden':'Rest')+'.');save()
  show('rounds','<small>Red Pine · Len</small><h2>Assignment agreed</h2><p>'+escapedLine(script.ContinueMaximally())+'</p>',[['Back to community',communityMenu]])
 }:null]),...(isCountySandbox()?[[(l.maintenance&&!l.auto?'Maintenance selected':'Assign Len to maintenance'),l.maintenance&&!l.auto?null:()=>{
  if(!setLenMaintenance(b,l,true))return communityMenu()
  show('rounds','<small>Red Pine · Len</small><h2>Assignment agreed</h2><p>Len will handle one eligible upkeep job after a full breakfast, if the rest rota permits. No new guard or garden duty is scheduled for that breakfast. Today’s actually completed work remains recorded.</p>',[['Back to community',communityMenu]])
 }]]:[]),['Back',communityMenu]])
}


// Red Pine community, garden and diner declarations (exactly relocated from the native core).
function gardenAccess(){return (!isCountySandbox()||!g.free.cellarSession)&&nearby()===0&&shelterQuiet()}

function gardenCan(){return kitIds('pack').map(id=>g.free.kit.items[id]).find(o=>o.type==='wateringCan')}

function gardenGloves(){return kitIds('pack').map(id=>g.free.kit.items[id]).find(o=>o.type==='gloves'&&o.left>0)}

function gardenHoseQuote(b){
 const r=b.bed
 if(!isCountySandbox()||g.free!==b||!gardenAccess()||!b.gardenWater?.hose||!r?.crop||r.due||b.store.water<=1)return null
 const q=manualLockerQuote(b,'water',1)
 return q?{...q,crop:r.crop,stage:r.stage,minute:b.minutes}:null
}

function gardenHoseUse(b){
 const owner=g,r=b.bed,q=gardenHoseQuote(b)
 if(!q)return gardenWaterMenu()
 const commit=()=>{
  if(g!==owner||g.free!==b||b.bed!==r||JSON.stringify(gardenHoseQuote(b))!==JSON.stringify(q))return gardenWaterMenu()
  b.store.water--;wetBed(true,'The garden hose watered the ')
  if(q.shortAfter>q.shortBefore)fieldLog('Used protected shared water for the garden after reviewing the breakfast/work shortfall.')
  save();gardenWaterMenu()
 }
 if(q.shortAfter<=q.shortBefore)return commit()
 const when=q.at===null?'Not scheduled':'D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at%1440)
 show('gear','<small>Red Pine · Shared irrigation</small><h2>Water the garden from protected stock?</h2><div class="base-summary"><div><small>Clean bottles now</small><strong>'+q.stock+'</strong></div><div><small>After watering</small><strong>'+q.after+'</strong></div><div><small>Breakfast / work reserve</small><strong>'+q.breakfast+' / '+q.work+'</strong></div><div><small>Projected shortage</small><strong>'+q.shortBefore+' → '+q.shortAfter+'</strong></div></div><p>Next breakfast · '+when+'. Current stock only: rain and returns can change it. Watering starts this actual dry crop stage and consumes one clean shared bottle. The last bottle always stays. Nothing moves until you choose.</p>',[['Back without watering',gardenWaterMenu],['Water garden anyway · 1 locker bottle',commit]])
}

function gardenDirectCatchQuote(b=g.free){
 if(!isCountySandbox()||g.free!==b||!gardenAccess())return null
 const r=b.bed,w=b.gardenWater,c=gardenCan(),id=c&&kitIds('pack').find(i=>b.kit.items[i]===c)
 if(!r?.crop||r.due||r.portions||!w?.bucket||!(w.caught>0)||!id||(c.water||0)!==0)return null
 return {id,crop:r.crop,stage:r.stage,at:b.minutes,caught:w.caught,minutes:5}
}

function gardenDirectCatch(q){
 const b=g.free,r=b.bed,w=b.gardenWater,id=q?.id,c=id&&b.kit.items[id]
 if(!q||JSON.stringify(gardenDirectCatchQuote(b))!==JSON.stringify(q)||!c)return gardenWaterMenu()
 w.caught--;c.water=1;advanceField(q.minutes)
 if(g.free===b&&b.kit.items[id]===c&&c.place==='pack'&&c.water===1&&b.bed===r&&r.crop===q.crop&&!r.due&&!r.portions&&gardenAccess()){
  c.water--;wetBed(true,'You watered with the can: ')
 }else fieldLog('Kept the captured irrigation portion in the can; the tray changed during the fill.')
 save();gardenWaterMenu()
}

function gardenWaterMenu(){
 const b=g.free,owner=g,w=b.gardenWater||{},can=gardenCan(),r=b.bed,ready=gardenAccess()&&!!r,rows=[['Back to kitchen',kitchen]]
 const cropState=JSON.stringify(r||null),openedAt=b.minutes,current=()=>g===owner&&g.free===b&&gardenAccess()&&(!isCountySandbox()||b.minutes===openedAt&&b.bed===r&&JSON.stringify(b.bed||null)===cropState)
 const own=()=>b.gardenWater??={}
 if(!w.bucket)rows.push(['Fit irrigation catch bucket · 1 scrap',ready&&g.scrap?()=>{
  if(!current()||!b.bed||g.scrap<1||b.gardenWater?.bucket)return gardenWaterMenu()
  g.scrap--;advanceField(10);own().bucket=true;own().caught=0;fieldLog('Fitted an irrigation-only catch bucket.');save();gardenWaterMenu()
 }:null])
 if(!w.hose)rows.push(['Fit garden hose · 1 scrap · requires rain filter',ready&&b.filter&&g.scrap?()=>{
  if(!current()||!b.bed||!b.filter||g.scrap<1||b.gardenWater?.hose)return gardenWaterMenu()
  g.scrap--;advanceField(10);own().hose=true;fieldLog('Fitted an optional garden hose to the shared water station.');save();gardenWaterMenu()
 }:null])
 const direct= gardenDirectCatchQuote(b)
 if(direct)rows.push(['Fill one & water tray from catch · 5 min',()=>{if(!current())return gardenWaterMenu();gardenDirectCatch(direct)}])
 if(w.bucket&&can)rows.push(['Fill watering can from catch',ready&&(w.caught||0)>0&&(can.water||0)<2?()=>{
  const c=gardenCan();if(!current()||!c||!b.gardenWater?.bucket)return gardenWaterMenu()
  const n=Math.min(2-(c.water||0),b.gardenWater.caught||0);if(n<=0)return gardenWaterMenu()
  b.gardenWater.caught-=n;c.water=(c.water||0)+n;advanceField(5);save();gardenWaterMenu()
 }:null])
 if(can)rows.push(['Water tray from can · 1 irrigation portion',ready&&r.crop&&!r.due&&(can.water||0)>0?()=>{
  const c=gardenCan(),bed=b.bed;if(!current()||!c||!c.water||!bed?.crop||bed.due)return gardenWaterMenu()
  c.water--;wetBed(true,'You watered with the can: ');save();gardenWaterMenu()
 }:null])
 if(w.hose){
  const q=isCountySandbox()?gardenHoseQuote(b):null,label=q&&q.shortAfter>q.shortBefore?'Review protected hose water · 1 locker bottle':'Water through hose · 1 spare locker water'
  rows.push([label,ready&&r.crop&&!r.due&&b.store.water>1?()=>{
   const bed=b.bed;if(!current()||!bed?.crop||bed.due||!b.gardenWater?.hose||b.store.water<=1)return gardenWaterMenu()
   if(isCountySandbox())return gardenHoseUse(b)
   b.store.water--;wetBed(true,'The garden hose watered the ');save();gardenWaterMenu()
  }:null])
 }
 show('gear','<small>Red Pine · Irrigation</small><h2>Garden water</h2><p>Rain catch: '+(w.bucket?(w.caught||0)+'/2':'Not fitted')+' · Can: '+(can?(can.water||0)+'/2':'Find one at the Orchard')+' · Hose: '+(w.hose?'Fitted':'Not fitted')+'</p><p>Captured rain in this bucket is irrigation only. Len uses one captured portion first when assigned to water a dry tray. A hose uses shared locker water and always keeps the last bottle. '+(isCountySandbox()?'Review any worsened upcoming breakfast or explicit work-reserve shortage before deciding to water. ':'')+'The original tray and bottle watering remain available.</p>',rows)
}

function harvestCarry(place='pack'){
 const b=g.free,r=b.bed;if(!gardenAccess()||!r?.portions)return kitchen()
 const gloves=gardenGloves(),crop=r.crop,until=Math.min(r.due,b.minutes+720),mins=harvestMinutes()
 if(place===freshShelf&&until<=b.minutes+mins)return kitchen()
 if(gloves)gloves.left--
 r.portions--;b.kit.items['produce'+ ++b.kit.serial]={type:'produce',crop,place:place===freshShelf?freshShelf:'pack',left:0,until}
 if(!r.portions)clearBed()
 recalcKit();advanceField(mins);if(isCountySandbox())trainFieldSkill('gardening');fieldLog((place===freshShelf?'Shared one portion of ':'Packed one portion of ')+seeds[crop].name.toLowerCase()+(gloves?' with gardening gloves.':'.'));save();kitchen()
}

function plantGardenCrop(b,r,key){
 if(!r||r!==b.bed||r.crop||!Object.hasOwn(seeds,key))return false
 r.crop=key;r.stage=0;fieldLog('You planted '+seeds[key].name.toLowerCase()+' at Red Pine.');return true
}

function kitchen(){
 const b=g.free,r=b.bed,owner=g,bedStateAtOpen=JSON.stringify(r||null),openedAt=b.minutes
 const current=()=>!isCountySandbox()||g===owner&&g.free===b&&gardenAccess()&&b.minutes===openedAt&&b.bed===r&&JSON.stringify(b.bed||null)===bedStateAtOpen
 const buttons=[['Back to diner',diner]]
 const add=(label,allowed,act)=>buttons.push([label,allowed&&current()?()=>{if(!current())return kitchen();act();save();kitchen()}:null])
 let tip=''
 if(!r){
  tip='Bend a broken shelf into a growing tray. June saved seeds in the pantry. Water by hand or wait for the 18:00 rain.'
  add('Build tray · 1 scrap',g.scrap>=1,()=>{if(!b.bed&&g.scrap>=1){g.scrap--;b.bed={};fieldLog('You fitted a growing tray outside the diner.')}})
 }else if(!r.crop){
  tip='Each watering starts one stage. Dry seeds wait for rain or a bottle. Eat within 24 hours of ripening or seal two portions into a tin.'
  if(isCountySandbox())buttons.push(['Compare crops',()=>gardenCropPlanMenu(kitchen,'Back to kitchen')])
  for(const [k,c] of Object.entries(seeds))add('Plant '+c.name.toLowerCase()+' · '+c.stages+' × '+c.interval/60+'h · '+c.yield+' portions',true,()=>plantGardenCrop(b,r,k))
 }else if(r.portions){
  const c=seeds[r.crop]
  tip='Eat here, harvest directly to the fresh shelf, or put a sealed tin in the shared locker. Two fresh small portions make one breakfast without using scrap. Greens keep their original expiry, capped at twelve hours when harvested.'
  add('Eat fresh · −'+c.meal+' hunger / −12 thirst',g.hunger>=1||g.thirst>=1,()=>{
   if(r!==b.bed||!r.portions||isCountySandbox()&&(r.due<=b.minutes||g.hunger<1&&g.thirst<1))return
   trackIntake(r.crop);g.hunger=Math.max(0,g.hunger-c.meal);g.thirst=Math.max(0,g.thirst-12)
   if(!--r.portions)clearBed()
  })
  add('Seal 1 tin · 2 portions + 1 scrap',r.portions>=2&&g.scrap>=1,()=>preserveCrop())
  buttons.push(['Harvest to pack · '+harvestMinutes()+' min',gardenAccess()&&current()?()=>current()?harvestCarry():kitchen():null],['Harvest to fresh shelf · '+harvestMinutes()+' min',gardenAccess()&&current()&&r.due>b.minutes+harvestMinutes()?()=>current()?harvestCarry(freshShelf):kitchen():null])
 }else{
  tip=r.due?'Soil is damp. Check the timer in your pack.':'The 18:00 rain waters a dry tray, even without a filter.'
  if(!r.due)add('Water tray · 1 bottle',g.water>=1,()=>wetBed())
 }
 buttons.push(['Garden water · '+(b.gardenWater?.caught||0)+' caught',gardenWaterMenu]);if(r)buttons.push(['Garden breakfast · '+(b.gardenTable?'On':'Off'),()=>gardenTableMenu(kitchen,'Back to kitchen')])
 if(r&&b.helped){
  tip+='<br><br>With the locker key and permission, June can seal one tin at 08:00 before leaving. She keeps the last scrap.'
  add(r.tend?'Stop June sealing tins':b.roundsOn?'Let June seal tins':'Give June the key under Morning runs',r.tend||b.roundsOn,()=>{
   r.tend=!r.tend;fieldLog(r.tend?'June may preserve greens at 08:00.':'You took over preserving greens.')
  })
 }
 if(kitIds('pack').some(id=>b.kit.items[id].type==='fishRaw'))buttons.push(['Prepare fish',cookFish])
 show('kitchen','<small>Red Pine · '+time()+'</small><h2>Kitchen garden</h2><p><strong>'+bedState()+'</strong></p><p>'+tip+'</p>'+(isCountySandbox()&&!gardenAccess()?'<p>Return to a quiet Red Pine diner to work the tray.</p>':'')+fieldGardenPortionMarkup(fieldGardenPortionQuote(b))+'<p>Pack · '+g.water+' water · '+g.scrap+' scrap<br>Locker · Meals '+b.store.food+' · '+b.store.scrap+' scrap<br>Hunger '+Math.floor(g.hunger)+'% · Thirst '+Math.floor(g.thirst)+'%</p>',buttons)
}

function dinerStatusHeadline(b,ready){
 if(!isCountySandbox())return b.trip?'Supply run underway':ready?'June available':'June resting'
 if(b.trip&&Number.isFinite(b.trip.back)){
  const t=b.trip.back,day=1+Math.floor(t/1440)
  return 'June away · home '+(day!==dayNumber()?'D'+day+' ':'')+clockLabel(t)+' · '+Math.max(0,Math.ceil(t-b.minutes))+' min'
 }
 const r=b.juneLastReturn,valid=r&&Number.isFinite(r.at)&&Math.floor(r.at/1440)===Math.floor(b.minutes/1440)&&Object.hasOwn(goods,r.item)&&Number.isInteger(r.n)&&r.n>=0
 if(!valid)return ready?'June available':'June home · run complete'
 if(r.mixed===true&&r.water===1&&r.n<=1)return (ready?'June available':'June home')+' · +'+r.n+' meal / +1 bottle'
 const labels={food:['meal','meals'],water:['bottle','bottles'],kits:['dressing','dressings'],scrap:['scrap','scrap'],parts:['fuse','fuses']}
 return (ready?'June available':'June home')+' · '+(r.n?'+'+r.n+' '+labels[r.item][r.n===1?0:1]:'empty run')
}

function dinerRestReadout(b=g.free){
 if(!isCountySandbox()||g.free!==b)return ''
 const vals=[['Fatigue',b.fatigue],['Hunger',g.hunger],['Thirst',g.thirst],['Field tension',fieldTension(b)]]
 const cards='<div class="base-summary">'+vals.map(([label,n])=>'<div><small>'+label+'</small><strong>'+Math.round(strainLevel(n))+'%</strong></div>').join('')+'</div>'
 const record=b.homeSleepLog?.diner,current=validHomeRestRecord(record),next=homeNextEvent(b)
 return (next?'<p class="base-context"><strong>Next scheduled · '+safe(next.title)+'</strong><br>Day '+(1+Math.floor(next.at/1440))+' · '+clockLabel(next.at)+' · '+Math.ceil(next.delta)+' min'+(next.slot?(next.reason?' · '+safe(next.reason):''):' · Beyond four-hour awake choice')+'</p>':'')+cards+'<p class="tab-note">'+(current?'Last sleep · '+Math.round(record.end-record.start)+' min · D'+(1+Math.floor(record.end/1440))+' '+clockLabel(record.end):'No sleep recorded here yet.')+'</p>'
}

function diner(){
 if(mode==='play')panelTabs['base-shell']=0
 const b=g.free,s=b.store
 const line=b.trip?runStatus(b):b.note||'“I can make a supply run if you spare a meal or a bottle. I’ll bring back what we need.”'
 const ready=!b.trip&&b.lastRun!==dayNumber()
 const safeRest=shelterQuiet()
 const canRest=safeRest&&canAffordRest(480)
 const layout=isCountySandbox()?{...baseLayout,groups:baseLayout.groups.map(q=>q.kind==='rest-tab'?{...q,intro:dinerRestReadout(b),lead:s=>s.startsWith('Review next event')}:q)}:baseLayout
 const people=1+Number(!!b.len&&!b.len.arrives)+Number(!!b.dee&&!b.dee.arrives)+Number(!!b.rhea&&!b.rhea.arrives)+(isCountySandbox()?Number(!!b.noel&&!b.noel.arrives)+Number(!!b.inez&&!b.inez.arrives):0),perimeter=b.security?.condition
 const cards='<div class="base-summary"><div><small>Residents</small><strong>'+people+'</strong></div><div><small>Meals</small><strong>'+s.food+'</strong></div><div><small>Water</small><strong>'+s.water+'</strong></div><div><small>Perimeter</small><strong>'+(Number.isFinite(perimeter)?perimeter+'/3':'—')+'</strong></div></div>'
 show('diner','<small>Day '+dayNumber()+' · '+time()+' / Red Pine</small><h2>The diner</h2>'+cards+'<details class="base-context'+(isCountySandbox()?' county-base-status':'')+'"><summary>Diner status · '+dinerStatusHeadline(b,ready)+'</summary><p>'+line+'</p><p>Locker · '+inventory(s)+(b.filter?'<br>Rain filter · '+filterStatus(b)+' · Rain at 18:00.':'')+'</p></details>',[
 ['Step away',play],['Search pantry',()=>rummage(0)],['Shared locker',locker],
 ...(ready?[['Give June a meal',g.food?()=>isCountySandbox()?juneRunQuote('food'):juneRun('food'):null],['Give June water',g.water?()=>isCountySandbox()?juneRunQuote('water'):juneRun('water'):null],...(isCountySandbox()&&(s.food>0||s.water>0)?[['Send June from shared stock',safeRest?sharedJuneRunMenu:null]]:[])]:[]),
 ...(isCountySandbox()&&fieldTension(b)>=1?[['Sit with June · '+(junePauseReason(b)||'15 min'),junePauseReason(b)?null:junePauseQuote]]:[]),
 ...(!b.filter?[['Fit rain filter · 2 scrap + 1 fuse',g.scrap>=2&&g.parts?()=>{
  g.scrap-=2;g.parts--;b.filter=true;b.filterUsed=0;fieldLog('You wired a pump to the rain barrel.');save();diner()
 }:null]]:[]),
 [canRest?'Sleep 8 h · +37 hunger / +50 thirst':safeRest?'Eat and drink before sleeping':'Too dangerous to sleep',canRest?()=>takeRest(480):null],['Open pack',fieldPack],
 ['Porch light · '+(b.porch==null?'Unwired':b.porch?porchOn(b)?'On':'Auto':'Off'),()=>porchMenu(b)],
 ...(b.helped?[['Morning runs · '+(b.roundsOn?'08:00':'Off'),roundPlan],...(isCountySandbox()?[['Supply board',()=>supplyBoard(diner,'Back to diner')]]:[])]:[]),...(isCountySandbox()?[['Cache collection',countyCourierMenu],['Medical support',medicalSupport],['Mechanic support',mechanicSupport],['Pantry support',pantrySupport],['County radio',countyRadioMenu]]:[]),['Kitchen garden · '+bedState(),kitchen],['Set alarm',alarm],...(isCountySandbox()?[...homeNextEventRow(b),['Stay awake and wait',()=>homeWaitMenu()]]:[]),...(isCountySandbox()&&validHomeRestRecord(b.homeSleepLog?.diner)?[['Last sleep summary',()=>homeRestSummary(null,b.homeSleepLog.diner,diner)]]:[]),['Shared table · '+rationStatus(b),rationPlan],['Water station · '+(b.filter&&!filterLeft(b)?'Clogged':rawBottles().length+' untreated'),waterStation],['Community · '+(isCountySandbox()?people:people+Number(!!b.noel&&!b.noel.arrives)+Number(!!b.inez&&!b.inez.arrives))+' resident'+((b.len&&!b.len.arrives)||(b.dee&&!b.dee.arrives)||(b.rhea&&!b.rhea.arrives)||(b.noel&&!b.noel.arrives)||(b.inez&&!b.inez.arrives)?'s':'')+(b.len?.arrives?' · Len en route':'')+(b.dee?.arrives?' · Dee en route':'')+(b.noel?.arrives?' · Noel en route':'')+(b.inez?.arrives?' · Inez en route':''),communityMenu],['Workbench',()=>workbench(0)],['Workshop power · '+(powerLeft(b)?powerLeft(b)+' min':b.mech?.installed?'Off':'Not fitted'),mechMenu],['Perimeter · '+securityStatus(b),securityMenu],['Community noticeboard',bulletinMenu],['Refuse station · '+hygieneStatus(b),hygieneMenu],['Powered kitchen · '+(b.cookPower?'Fitted':'Not fitted'),poweredKitchen],['Community objectives · '+objectiveStatus(),objectiveBoard]],'',layout)
}

function canInviteLen(b){return !b.len&&(!b.lenLeft||dayNumber()>=b.lenLeft.day+2)}

function inviteLen(){
 const b=g.free
 if(!b||!canInviteLen(b)||!g.deals[8]||here().site!==8||!canTalk()||!shelterQuiet())return play()
 const quote=isCountySandbox()?residentInvitationForecast('len',90,b):null
 show('rounds','<small>Coldwater · Len</small><h2>A second bed</h2><p>“If there’s a place to sleep, I can look after the garden.”</p>'+(quote?'<p>A full breakfast lets Len tend the tray. Four incomplete breakfasts cause departure. Your pack stays private.</p>'+invitationForecastMarkup(quote):'<p>Len will walk to Red Pine in 90 minutes. Every day at 08:00 he takes a fresh meal or tin and one bottle from the shared locker (after June’s breakfast, before her run). If both are available he can tend the tray. Your pack is untouched. Four incomplete breakfasts in a row will make him leave; he warns you after the third. You can ask him to leave from the diner.</p>'),[
  ['Invite Len to Red Pine',()=>{
   if(g.free!==b||!canInviteLen(b)||!g.deals[8]||here().site!==8||!canTalk()||!shelterQuiet())return play()
   if(quote&&JSON.stringify(residentInvitationForecast('len',90,b))!==JSON.stringify(quote))return inviteLen()
   b.len={arrives:b.minutes+90,work:true};if(isCountySandbox()&&b.security)delete b.security.guardDay;delete b.lenLeft;if(b.watch?.site===8)delete b.watch
   fieldLog('Len set out for a bed at Red Pine.');save();play()
  }],['Not now',trade]])
}

function lenAtHome(){
 const b=g?.free,l=b?.len
 if(!l||l.arrives||dist(g.p,[-8,-8])>24)return null
 const duty=groundDutyActor(b,'Len');if(duty)return duty
 const h=b.minutes%1440
 // Work takes place near the tray for a short period after breakfast.
 // Follow the clear centre doorway, never walk through the wall.
 const watching=guardReady(b),maint=l.maintenance&&!l.auto&&['Cleaned rain filter','Repaired reinforced fence','Cleared refuse station','Repaired diner door','Restored diner door'].includes(l.done),morning=l.day===dayNumber()&&l.done&&l.done!=='Scheduled rest'&&(watching||(l.work||l.auto)&&b.bed||maint)&&h>=480&&h<570
 // The evening lookout is a visual continuation of an actually completed
 // guard shift, not new work, detection, a promise or offscreen protection.
 const evening=isCountySandbox()&&watching&&l.day===dayNumber()&&l.food&&l.water&&['Checked perimeter','Repaired perimeter'].includes(l.done)&&h>=1200&&h<1335
 const working=morning||evening,start=evening?1200:480,end=evening?1335:570
 const wave=Math.sin(g.t*.35)
 const home=[-7.24,-8.2+wave*.37],garden=watching?[-9,-3.45]:[-5.9,-3.45]
 let p=home,angle=wave>0?0:Math.PI,walk=.2,stride=g.t*.35
 if(working){
  const doorJob=maint&&l.done.includes('diner door'),shut=redPineDoorState()?.closed
  const u=Math.min(1,(h-start)/12,(end-h)/12)
  const route=(!evening&&doorJob)||shut?[home,[-8,-6.07]]:!evening&&maint?(l.done==='Cleared refuse station'?[home,[-8,-5.3],[-8,-3.45],[-4.25,-3.45],[-4.25,-6.65]]:[home,[-8,-5.3],[-8,-3.45],l.done==='Cleaned rain filter'?[-10.15,-3.45]:[-9.7,-3.45]]):[home,[-8,-5.3],[-8,-3.45],garden]
  const steps=route.length-1,segment=Math.min(steps-1,Math.floor(u*steps)),v=u*steps-segment
  const a=route[segment],z=route[segment+1]
  p=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v]
  const dir=h<(start+end)/2?1:-1
  angle=u>=1?0:Math.atan2((a[0]-z[0])*dir,(a[1]-z[1])*dir)
  walk=u>=1?0:1;stride=(h-start)*.65
 }
 // Keep the decorative resident on the safe side of the wall even when
 // the player or infected have displaced nearby scenery or changed lanes.
 if(!clear(...p))p=home
 return {p,walk,angle,stride,onDuty:!!working,animation:evening&&walk===0?'watch-lookout':working&&walk===0&&(!redPineDoorState()?.closed||l.done.includes('diner door'))?(maint?'maintenance':l.done.startsWith('Watered')?'water':null):null}
}

function canInviteDee(b){return !!b.deeCot&&!b.dee&&(!b.deeLeft||dayNumber()>=b.deeLeft.day+2)&&!(b.deeLeft?.arrives>b.minutes)}

function inviteDee(){
 const b=g.free,ready=()=>g.free===b&&canInviteDee(b)&&g.deals[7]&&here().site===7&&canTalk()&&shelterQuiet()
 if(!ready())return play()
 const quote=isCountySandbox()?residentInvitationForecast('dee',120,b):null
 show('rounds','<small>Red Hollow · Dee</small><h2>A place to stay</h2><p>“The radio barely works. I used to maintain the water station. I could keep things running at your place.”</p>'+(quote?'<p>A full breakfast lets Dee maintain the base or rest. Four incomplete breakfasts cause departure. Your old trade and cache remain.</p>'+invitationForecastMarkup(quote):'<p>Dee walks to the fitted cot at Red Pine in 120 minutes. She needs one meal and one bottle at 08:00, according to the shared table order and before optional work. If fed she can perform one maintenance task each morning, or rest. Four incomplete breakfasts in a row will cause her to leave. Your old trade and cache remain.</p>'),[['Invite Dee to Red Pine',()=>{if(!ready())return play();if(quote&&JSON.stringify(residentInvitationForecast('dee',120,b))!==JSON.stringify(quote))return inviteDee();b.dee={arrives:b.minutes+120,maintenance:true};delete b.deeLeft;if(b.watch?.site===7)delete b.watch;fieldLog('Dee set out for Red Pine.');save();play()}],['Not now',trade]])
}

function deeAtHome(){
 const b=g?.free,d=b?.dee;if(!d||d.arrives||dist(g.p,[-8,-8])>24)return null
 const duty=groundDutyActor(b,'Dee');if(duty)return duty
 const h=b.minutes%1440,wave=Math.sin(g.t*.32),home=[-8.55,-8.2+wave*.22]
 const working=d.day===dayNumber()&&['Cleaned rain filter','Repaired reinforced fence','Cleared refuse station','Repaired diner door','Restored diner door'].includes(d.done)&&h>=480&&h<570
 let p=home,walk=.12,angle=wave>0?0:Math.PI,stride=g.t*.3
 if(working){
  const target=d.done==='Cleared refuse station'?[-4.25,-6.65]:d.done==='Cleaned rain filter'?[-10.15,-3.45]:[-9.7,-3.45]
  const route=d.done.includes('diner door')||redPineDoorState()?.closed?[home,[-8,-6.07]]:[home,[-8,-5.3],[-8,-3.45],...(d.done==='Cleared refuse station'?[[-4.25,-3.45]]:[]),target]
  const u=Math.min(1,(h-480)/12,(570-h)/12),n=route.length-1,i=Math.min(n-1,Math.floor(u*n)),v=u*n-i,a=route[i],z=route[i+1],dir=h<525?1:-1
  p=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v];walk=u>=1?0:1;angle=u>=1?Math.PI/2:Math.atan2((a[0]-z[0])*dir,(a[1]-z[1])*dir);stride=(h-480)*.58
 }
 if(!clear(...p))p=home
 return {p,walk,angle,stride,animation:working&&!walk&&(!redPineDoorState()?.closed||d.done.includes('diner door'))?'maintenance':null}
}

function deeStatus(b){
 const d=b.dee
 if(!d)return b.deeLeft?'Dee · Left Red Pine · '+(b.deeLeft.arrives>b.minutes?'On the road to Red Hollow':canInviteDee(b)?'May return after another invitation':'Needs time before returning'):b.deeCot?'Dee · Cot ready. Trade with Dee at Red Hollow, then offer her a place.':'Dee · No spare cot fitted.'
 if(d.arrives)return 'Dee · '+Math.ceil(d.arrives-b.minutes)+' min to Red Pine'
 const warn=d.missed>=3?' · Will leave after another incomplete breakfast':d.missed?' · '+d.missed+' incomplete in a row':''
 return 'Dee · '+(d.day!==dayNumber()?'At Red Pine · Breakfast at 08:00':d.food&&d.water?'Fed and hydrated':!d.food&&!d.water?'Short of food and water':!d.food?'Short of food':'Short of water')+(d.day===dayNumber()&&d.done?' · '+d.done:'')+warn
}

function deeDeparture(b,automatic){
 b.deeLeft={day:dayNumber(),arrives:b.minutes+120};delete b.dee
 if(b.hold?.site===7)b.hold=null
 fieldLog('Dee left Red Pine '+(automatic?'after four incomplete breakfasts. ':'at your request. ')+'She is walking back to Red Hollow.')
}

function deeBreakfast(){
 const b=g.free,d=b.dee,s=b.store
 if(!d||d.arrives||d.day===dayNumber())return false
 const meal=breakfastFood();d.day=dayNumber();d.food=!!meal;d.water=s.water>0;delete d.done;if(d.water)s.water--
 d.missed=ABSENTLib.residentBreakfast(d.missed,d.food&&d.water)
 if(d.food&&d.water)fieldLog('Dee ate '+meal+' and drank clean water from the locker.')
 else{
  fieldLog('Dee missed part of breakfast and rested instead of working.')
  if(d.missed===3)fieldLog('Dee warned that she will leave if another breakfast is incomplete.')
  if(d.missed>=4){recordResidentShift(b,d,s.scrap,s.water+Number(d.water),'Dee');deeDeparture(b,true)}
 }
 return d.water
}

function deeWork(){
 const b=g.free,d=b.dee,s=b.store
 if(!d||d.arrives||d.day!==dayNumber()||d.done)return
 const scrap=s.scrap,water=s.water
 if(d.food&&d.water&&d.maintenance&&specialistRotaDue(d)){d.done='Scheduled rest';fieldLog('Dee · Scheduled rest after two completed shifts.')}
 else if(d.food&&d.water&&d.maintenance){const job=maintenancePlan(b,'Dee').kind
  if(job==='filter'){b.filterUsed=0;d.done='Cleaned rain filter'}
  else if(job==='door'){d.done=repairResidentDoor(b)||'Maintenance checked · no eligible job'}
  else if(job==='reserveWater'){d.done=treatReservePortion(b)?'Treated stored rain water':'Maintenance checked · no eligible job'}
  else if(job==='grounds'){d.done=beginGroundDuty(b,'Dee')?'Started grounds duty':'Maintenance checked · no eligible job'}
  else if(job==='fence'){s.scrap--;b.security.fence.condition++;d.done='Repaired reinforced fence'}
  else if(job==='refuse'){b.hygiene.refuse=0;b.hygiene.cleanedDay=dayNumber();d.done='Cleared refuse station'}
  else d.done='Maintenance checked · no eligible job'
  fieldLog('Dee · '+d.done+'.')
 }else d.done='Rested'
 if(isCountySandbox()&&d.restRota&&d.done==='Started grounds duty')d.rotaPendingDay=d.day
 else specialistRotaFinish(d,['Cleaned rain filter','Repaired diner door','Restored diner door','Treated stored rain water','Repaired reinforced fence','Cleared refuse station'].includes(d.done))
 recordResidentShift(b,d,scrap,water+Number(d.water),'Dee')
}

function deeMenu(){
 const b=g.free,d=b.dee,at=()=>g.free===b&&nearby()===0&&shelterQuiet(),rows=[['Back to community',communityMenu]]
 if(!b.deeCot)rows.push(['Fit a spare cot · 2 pack scrap',at()&&g.scrap>=2?()=>{if(!at()||b.deeCot||g.scrap<2)return deeMenu();g.scrap-=2;b.deeCot=true;fieldLog('You fitted a spare cot at Red Pine.');save();deeMenu()}:null])
 if(d&&!d.arrives)rows.push([d.maintenance?'Let Dee rest':'Assign Dee to maintenance',at()?()=>{if(!at()||b.dee!==d||d.arrives)return deeMenu();d.maintenance=!d.maintenance;fieldLog(d.maintenance?'Dee agreed to one morning maintenance job.':'You gave Dee time off.');save();deeMenu()}:null])
 if(d)rows.push(['Ask Dee to leave',at()?()=>{if(!at()||b.dee!==d)return deeMenu();show('rounds','<small>Red Pine · Dee</small><h2>Say goodbye?</h2><p>Dee will return to Red Hollow. She will no longer take a breakfast. The fitted cot stays.</p>',[['Let Dee stay',deeMenu],['Say goodbye',()=>{if(!at()||b.dee!==d)return deeMenu();deeDeparture(b,false);save();deeMenu()}]])}:null])
 show('rounds','<small>Red Pine · Second resident</small><h2>Spare cot</h2><p>'+deeStatus(b)+'</p><p>Fit the cot with two pack scrap. Dee is a rotating visitor at Red Hollow; complete her original trade before inviting her. She takes one meal and bottle each morning; June’s enabled breakfast is first, and the resident order is configurable once both join. Optional work follows resident breakfasts. A full breakfast lets Dee clean the filter, repair the diner entrance, treat stored rain water, clear one recorded body along a safe path, repair the reinforced fence using surplus scrap, or clear refuse. Four incomplete breakfasts in a row cause her to leave. Rest stops her work, not her meals.</p><p>Locker · '+inventory(b.store)+'</p>',rows)
}

function residentStatus(b){
 const l=b.len
 if(!l)return b.lenLeft?'Len left after repeated shortages. '+(b.lenLeft.arrives>b.minutes?'On the road to Coldwater.':canInviteLen(b)?'You can find him at Coldwater again.':'He needs time before accepting another invitation.'):'Len has not joined.'
 if(l.arrives)return 'Len · '+Math.ceil(l.arrives-b.minutes)+' min to Red Pine'
 const warning=l.missed>=3?' · Will leave after another incomplete breakfast':l.missed?' · '+l.missed+' incomplete in a row':''
 if(l.day!==dayNumber())return 'Len · At Red Pine · Breakfast at 08:00'+warning
 return 'Len · '+(l.food&&l.water?'Fed and hydrated':!l.food&&!l.water?'Short of food and water':!l.food?'Short of food':'Short of water')+(l.done?' · '+l.done:'')+warning
}

function optionalWorkReserve(b,key){const n=b.workReserves?.[key];return Number.isInteger(n)?Math.max(1,Math.min(5,n)):1}

function spareWorkStock(b,key){return (b.store?.[key]||0)>optionalWorkReserve(b,key)}

function irrigationAvailable(b){return !!b.gardenWater?.bucket&&b.gardenWater.caught>0}

function residentWaterAvailable(b){return irrigationAvailable(b)||spareWorkStock(b,'water')}

function workReserveMenu(){
 const b=g.free,at=()=>nearby()===0&&shelterQuiet(),rows=[['Back to community',communityMenu]]
 for(const key of ['water','scrap'])for(const step of [-1,1]){const n=optionalWorkReserve(b,key),next=n+step;rows.push([(step<0?'Lower ':'Raise ')+goods[key].toLowerCase()+' reserve'+(next>=1&&next<=5?' · '+next:''),at()&&next>=1&&next<=5?()=>{if(!at()||g.free!==b)return;const value=Math.max(1,Math.min(5,optionalWorkReserve(b,key)+step));b.workReserves??={};b.workReserves[key]=value;fieldLog('Optional work reserve · '+goods[key].toLowerCase()+' '+value+'.');save();workReserveMenu()}:null])}
 show('rounds','<small>Red Pine · Shared resources</small><h2>Optional work reserves</h2><p>Protect a minimum of one to five locker water bottles and scrap pieces from optional automatic gardening, crop preserving and maintenance repairs. Resident breakfasts, explicit player actions and June’s existing supply trips still follow their own rules.</p><p>Water · '+b.store.water+' stock · reserve '+optionalWorkReserve(b,'water')+'<br>Scrap · '+b.store.scrap+' stock · reserve '+optionalWorkReserve(b,'scrap')+'</p>',rows)
}

function redPineDoorMaintenancePlan(b){
 const door=redPineDoorState(b)
 if(!door||door.wear<2)return null
 const cost=door.broken?2:1
 if((b.store?.scrap||0)-cost<optionalWorkReserve(b,'scrap'))return null
 if(g.free===b&&dist(g.p,redPineDoorPoint)<38&&(redPineDoorOccupied()||redPineDoorOccupied(false)||(g.foes||[]).some(f=>f.hp&&dist(f.p,redPineDoorPoint)<6)))return null
 return {kind:'door',cost,label:(door.broken?'Restore':'Repair')+' diner door · '+cost+' spare scrap'}
}

function repairResidentDoor(b){
 const plan=redPineDoorMaintenancePlan(b),door=redPineDoorState(b)
 if(!plan||!door)return null
 b.store.scrap-=plan.cost;redPineDoorWrite(!door.broken&&door.closed,0)
 return door.broken?'Restored diner door':'Repaired diner door'
}

function maintenancePlan(b,worker='Len'){
 // Retain the established filter priority; urgent entrance repair is the
 // next real job, before the old reinforced fence and sanitation jobs.
 if(b.filter&&filterLeft(b)<=rainCatchRate(b))return {kind:'filter',label:'Clean rain filter'}
 const doorJob=redPineDoorMaintenancePlan(b);if(doorJob)return doorJob
 if(isCountySandbox()&&b.filter&&b.rainReserve&&rainReserveCount(b)>0&&filterLeft(b)>0&&b.store.water<3)return {kind:'reserveWater',label:'Treat one stored rain portion · 1 filter use'}
 const groundsJob=groundDutyPlan(b,worker);if(groundsJob)return groundsJob
 if(typeof ABSENTShiftTools==='object')return ABSENTShiftTools.maintenance({filter:!!b.filter,remaining:filterLeft(b),threshold:rainCatchRate(b),fence:!!b.security?.fence,condition:b.security?.fence?.condition??2,scrap:b.store.scrap,scrapReserve:optionalWorkReserve(b,'scrap'),bin:!!b.hygiene?.bin,refuse:b.hygiene?.refuse||0})
 if(b.filter&&filterLeft(b)<=rainCatchRate(b))return {kind:'filter',label:'Clean rain filter'}
 if(b.security?.fence&&b.security.fence.condition<2&&spareWorkStock(b,'scrap'))return {kind:'fence',label:'Repair reinforced fence · 1 spare scrap'}
 if(b.hygiene?.bin&&b.hygiene.refuse>=2)return {kind:'refuse',label:'Clear refuse station'}
 return {kind:'rest',label:'No eligible upkeep'}
}

function shiftRows(b=g?.free){
 if(typeof ABSENTShiftTools!=='object'||!Array.isArray(b?.shiftNotes))return []
 return b.shiftNotes.filter(ABSENTShiftTools.validRecord).slice(-28)
}

function residentWorkStreak(l){return Number.isInteger(l.workStreak)?Math.max(0,Math.min(2,l.workStreak)):0}

function specialistRotaDue(r){return isCountySandbox()&&!!r.restRota&&residentWorkStreak(r)>=2}

function specialistRotaFinish(r,worked){
 if(!isCountySandbox()||!r.restRota)return
 r.workStreak=worked?Math.min(2,residentWorkStreak(r)+1):0
 delete r.rotaPendingDay
}

function residentRestPlanning(){
 const b=g.free
 if(!isCountySandbox())return communityMenu()
 const at=()=>g.free===b&&nearby()===0&&shelterQuiet(),names={len:'Len',dee:'Dee',rhea:'Rhea',noel:'Noel',inez:'Inez'},rows=[['Back to community',communityMenu]],parts=[]
 for(const [key,name] of Object.entries(names)){
  const r=b[key]
  if(!r||r.arrives)continue
  const streak=residentWorkStreak(r),due=r.restRota&&streak>=2
  parts.push('<p><strong>'+name+'</strong> · '+(r.restRota?streak+'/2 completed shifts'+(r.rotaPendingDay===r.day&&r.done==='Started grounds duty'?' · Grounds duty awaiting completion':'')+(due?' · Next full breakfast followed by rest':''):'Rest rota off')+(r.done?' · '+safe(r.done):'')+'</p>')
  rows.push([(r.restRota?'Disable ':'Enable ')+name+' rest rota',at()?()=>{
   if(!at()||b[key]!==r||r.arrives)return residentRestPlanning()
   if(r.restRota){delete r.restRota;delete r.workStreak;delete r.rotaPendingDay}
   else{r.restRota=true;r.workStreak=0;delete r.rotaPendingDay}
   fieldLog(name+' · '+(r.restRota?'Agreed to rest after two completed work shifts.':'Returned to the normal work schedule.'))
   save();residentRestPlanning()
  }:null])
 }
 show('rounds','<small>Red Pine · Resident duties</small><h2>Rest planning</h2><p>Choose independent optional rest schedules. A fed resident rests after two actual completed morning jobs. Meals and water remain owed; an idle or incomplete breakfast resets the streak. Existing assignments and stock priorities are retained.</p>'+(parts.join('')||'<p>No residents are home yet.</p>'),rows)
}

function residentAssignment(l){return l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest'}

function recordResidentShift(b,l,scrapBefore,waterBefore,name='Len'){
 if(typeof ABSENTShiftTools!=='object')return
 const rows=shiftRows(b);if(rows.some(r=>r.day===l.day&&r.name===name))return
 const outcome=l.missed>=4?'Left after repeated breakfast shortages':!l.food||!l.water?'Rested after incomplete breakfast':l.done||'Rested'
 const facts={day:l.day,minute:Math.floor(b.minutes),name,assignment:residentAssignment(l),food:!!l.food,water:!!l.water,outcome:safe(outcome).slice(0,120),scrapUsed:Math.max(0,scrapBefore-(b.store.scrap||0)),extraWaterUsed:Math.max(0,waterBefore-(b.store.water||0)-(l.water?1:0))}
 const next=ABSENTShiftTools.createRecord(facts,b.worldSeed||'blackwater')
 if(next.isOk())b.shiftNotes=[...rows,next.value].slice(-28)
}

function shiftNotesMenu(back=communityMenu,backLabel='Back to community'){
 const notes=shiftRows().slice().reverse()
 const lines=notes.map(r=>'<p><strong>Day '+r.day+' · '+safe(r.name)+' · '+safe(r.assignment)+'</strong><br>'+safe(r.outcome)+' · '+(r.food?'Fed':'No meal')+' / '+(r.water?'Hydrated':'No bottle')+(r.scrapUsed?' · Scrap used '+r.scrapUsed:'')+(r.extraWaterUsed?' · Extra water '+r.extraWaterUsed:'')+'</p>').join('')
 show('rounds','<small>Red Pine · Recorded mornings</small><h2>Resident shift notes</h2><p>Only actual completed breakfasts, shortages and work are recorded. Up to 28 morning shifts; no invented earlier history.</p>'+(isCountySandbox()&&g.free.groundsReport?'<p><strong>Latest grounds update</strong><br>'+safe(g.free.groundsReport)+'</p>':'')+(lines||'<p>No resident shift has been recorded yet.</p>'),[[backLabel,back]])
}

function residentMorning(){
 const b=g.free,l=b.len,s=b.store,scrapBefore=s.scrap||0
 let ate=false,meal=''
 // Use exactly the same ordered resident roster as the conditional forecast.
 // Every actually eligible breakfast resolves before the first optional job.
 for(const key of residentMealOrder(b,b.minutes)){
  if(key==='len'){
   if(!l||l.arrives||l.day===dayNumber())continue
   l.day=dayNumber();meal=breakfastFood();l.food=!!meal;l.water=s.water>0;delete l.done;if(l.water)s.water--;ate=true
  }else if(key==='dee')deeBreakfast()
  else if(key==='rhea')rheaBreakfast()
  else if(key==='noel')noelBreakfast()
  else if(key==='inez')inezBreakfast()
 }
 if(!ate)return
 // Breakfast can consume the final garden portions and replace b.bed.
 // Resolve the actual current tray after ALL diners have eaten, never a
 // detached pre-breakfast object. Existing one-job and reserve rules stand.
 const r=b.bed
 // Len's shift record measures only his optional use, not other breakfasts.
 const waterBefore=(s.water||0)+(l.water?1:0)
 try{
 if(!l.food||!l.water){
  l.missed=ABSENTLib.residentBreakfast(l.missed,false)
  fieldLog('Len missed part of breakfast and rested instead of working.')
  if(l.missed===3)fieldLog('Len warned that he will leave if another breakfast is incomplete.')
  if(l.missed>=4){
   b.lenLeft={day:dayNumber(),arrives:b.minutes+90}
   delete b.len
   if(isCountySandbox()&&b.security)delete b.security.guardDay
   if(b.hold?.site===8)b.hold=null
   fieldLog('Len left Red Pine after four incomplete breakfasts. He is walking back to Coldwater.')
  }
  return
 }
 l.missed=ABSENTLib.residentBreakfast(l.missed,true)
 fieldLog('Len ate '+meal+' and drank clean water from the locker.')
 if(l.restRota&&residentWorkStreak(l)>=2){l.done='Scheduled rest';fieldLog('Len · Scheduled rest after two completed shifts. No maintenance, watch or garden job today.');return}
 // Self-directed work is opt-in. Plan against today's actual breakfast,
 // tray and locker after food/water deductions, then use the existing ledger.
 // Explicit maintenance shift: exactly one existing upkeep task after breakfast.
 if(l.maintenance&&!l.auto){
  const job=maintenancePlan(b).kind
  if(job==='filter'){b.filterUsed=0;l.done='Cleaned rain filter'}
  else if(job==='door'){l.done=repairResidentDoor(b)||'Maintenance checked · no eligible job'}
  else if(job==='reserveWater'){l.done=treatReservePortion(b)?'Treated stored rain water':'Maintenance checked · no eligible job'}
  else if(job==='grounds'){l.done=beginGroundDuty(b,'Len')?'Started grounds duty':'Maintenance checked · no eligible job'}
  else if(job==='fence'){s.scrap--;b.security.fence.condition++;l.done='Repaired reinforced fence'}
  else if(job==='refuse'){b.hygiene.refuse=0;b.hygiene.cleanedDay=dayNumber();l.done='Cleared refuse station'}
  else l.done='Maintenance checked · no eligible job'
  fieldLog('Len · '+l.done+'.');return
 }
 let job=null
 if(l.auto&&typeof ABSENTCommunity==='object'){
  const facts={fed:true,watchPost:!!b.security,condition:b.security?.condition,
   repairable:!!b.security&&b.security.condition<3&&spareWorkStock(b,'scrap'),
   plantable:!!r&&!r.crop,waterable:!!r?.crop&&!r.due&&residentWaterAvailable(b),
   preservable:!!r?.crop&&r.portions>=2&&spareWorkStock(b,'scrap')}
  try{
   const planned=ABSENTCommunity.planResidentDuty(facts)
   if(planned==='rest'||planned==='watch'&&facts.watchPost||planned==='repair'&&facts.repairable||
    planned==='plant'&&facts.plantable||planned==='water'&&facts.waterable||planned==='preserve'&&facts.preservable)job=planned
  }catch{} // Old manual assignment remains the fallback.
 }
 if(job==='rest')return
 if(job==='repair'||job==='watch'||job===null&&l.guard&&b.security){
  const sec=b.security;sec.guardDay=dayNumber();l.done='Checked perimeter'
  if(sec.condition<3&&spareWorkStock(b,'scrap')){s.scrap--;sec.condition++;l.done='Repaired perimeter'}
  fieldLog('Len · '+l.done+'.');return
 }
 if(!r||job===null&&!l.work)return
 if(job==='plant'||job===null&&!r.crop){
  r.crop='cress';r.stage=0;l.done='Planted cress'
 }else if(job==='water'||job===null&&!r.due&&residentWaterAvailable(b)){
  const fromCatch=irrigationAvailable(b);if(fromCatch)b.gardenWater.caught--;else s.water--;r.due=b.minutes+seeds[r.crop].interval;l.done='Watered '+seeds[r.crop].name.toLowerCase()+(fromCatch?' from rain catch':'')
 }else if(job==='preserve'||job===null&&r.portions>=2&&spareWorkStock(b,'scrap')){
  s.scrap--;r.portions-=2;s.food++;l.done='Sealed one tin'
  if(!r.portions)clearBed()
 }
 if(l.done)fieldLog('Len · '+l.done+'.')
 }finally{if(l.restRota){if(isCountySandbox()&&l.done==='Started grounds duty')l.rotaPendingDay=l.day;else{const worked=l.food&&l.water&&l.done&&l.done!=='Scheduled rest'&&l.done!=='Maintenance checked · no eligible job';l.workStreak=worked?Math.min(2,residentWorkStreak(l)+1):0;delete l.rotaPendingDay}}recordResidentShift(b,l,scrapBefore,waterBefore)}
}

function communityDashFacts(b=g.free){
 const residents=[b.len,b.dee,b.rhea,b.noel,b.inez].filter(Boolean)
 const home=Number(!b.trip)+residents.filter(r=>!r.arrives).length,road=Number(!!b.trip)+residents.filter(r=>!!r.arrives).length
 const f=tableForecast(b)
 return {home,road,need:f.need,shortFood:f.shortFood,shortWater:f.shortWater}
}

function residentCareBoardRows(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(careResidents).filter(([key])=>!!b[key]).map(([key,def])=>{
  const r=b[key],today=!r.arrives&&r.day===dayNumber(),missing=today?Number(!r.food)+Number(!r.water):0
  return {key,name:def[0],place:def[1]===0?'Diner':def[1]===1?'Clinic':'Garage',missing,meal:today?!!r.food:null,water:today?!!r.water:null,missed:Number(r.missed)||0,arrives:!!r.arrives,local:residentCareAccess(key,b)}
 }).sort((a,c)=>Number(c.missing>0)-Number(a.missing>0)||c.missed-a.missed||c.missing-a.missing||a.key.localeCompare(c.key))
}

function residentCarePriority(b=g.free){return residentCareBoardRows(b).find(r=>r.local&&r.missing>0)||null}

function residentCareBoard(back=communityMenu){
 if(!isCountySandbox())return back()
 const b=g.free,rows=residentCareBoardRows(b),priority=residentCarePriority(b),again=()=>residentCareBoard(back),buttons=[['Back',back]]
 if(priority)buttons.push(['Next local resident · '+priority.name,()=>{
  const current=residentCarePriority(b);if(!current||current.key!==priority.key)return again();residentCareMenu(current.key,again)
 }])
 for(const r of rows){
  const state=r.arrives?'Travelling':r.meal==null?'Breakfast not recorded':!r.missing?'Daily care complete':r.missing===2?'Missing meal and bottle':!r.meal?'Missing meal':'Missing bottle'
  buttons.push(['Care for '+r.name+'<small>'+r.place+' · '+state+(r.missed?' · '+r.missed+' missed days':'')+(r.local?' · Within reach':'')+'</small>',()=>residentCareMenu(r.key,again)])
 }
 show('rounds','<small>Red Pine · Actual daily care</small><h2>Resident care board</h2><div class="base-summary"><div><small>Residents needing care</small><strong>'+rows.filter(r=>r.missing).length+'</strong></div><div><small>Shared meals</small><strong>'+b.store.food+' · keep '+optionalWorkReserve(b,'food')+'</strong></div><div><small>Shared bottles</small><strong>'+b.store.water+' · keep '+optionalWorkReserve(b,'water')+'</strong></div></div><p>Actual recorded breakfast and late care, with urgent shortage streaks first. Choose a resident to see their location and available actions. No remote supplies transfer; meet them in person.</p>',buttons)
}

function specialistReadinessRows(b=g.free){
 if(!isCountySandbox())return []
 const f=tableForecast(b),rows=[]
 for(const key of ['rhea','noel','inez']){
  const r=b[key],def=specialistOrders[key];if(!r)continue
  const fed=f.rows.find(q=>q.name===def.name),done=r.day===dayNumber()&&r.done?String(r.done):''
  const current=key==='rhea'?rheaPlan(b).label:key==='noel'?noelPlan(b):inezPlan(b).label
  const next=!fed?'Not expected at the next breakfast':!fed.food||!fed.water?'Projected incomplete breakfast · Work would not start':!r.work?'Assigned rest':specialistRotaDue(r)?'Scheduled rest after two completed shifts':key==='rhea'?rheaPlan(b,Math.max(0,f.water-f.need)).label:'Breakfast currently covered · Recheck resources and danger after breakfast'
  rows.push({key,name:def.name,done,arrives:!!r.arrives,assigned:!!r.work,current,next,meal:fed?.food??null,water:fed?.water??null})
 }
 return rows
}

function specialistReadinessMenu(){
 if(!isCountySandbox())return communityMenu()
 const b=g.free,rows=specialistReadinessRows(b),at=nextBreakfast(),buttons=[['Back to community',communityMenu],['Breakfast forecast',tableForecastMenu],['Optional work reserves',workReserveMenu]]
 const cards=rows.map(r=>'<p><strong>'+safe(r.name)+'</strong> · '+(r.arrives?'Travelling':r.assigned?'Assigned work':'Assigned rest')+'<br>Today: '+safe(r.done||'No recorded work yet')+'<br>Current resource check: '+safe(r.current)+'<br>Next: '+safe(r.next)+(r.meal==null?'':' · '+(r.meal?'Meal':'No meal')+' / '+(r.water?'Bottle':'No bottle'))+'</p>').join('')
 for(const r of rows)buttons.push(['Open '+r.name+' support',r.key==='rhea'?medicalSupport:r.key==='noel'?mechanicSupport:pantrySupport])
 show('rounds','<small>Red Pine · Conditional planning</small><h2>Work readiness</h2><p>Next breakfast · Day '+(1+Math.floor(at/1440))+' '+clockLabel(at%1440)+'.</p>'+(cards||'<p>No specialist residents recruited yet.</p>')+'<p>Current checks use only actual shared resources and saved local conditions. The breakfast projection is a snapshot, not a promise. Medical water after the table is accounted for; the pantry and garage are rechecked after breakfast. Late care cannot redo a work shift.</p>',buttons)
}

function communityMenu(){
 const b=g.free,l=b.len
 const rows=[['Back to diner',diner],[mapText('contacts'),communityNetworkMenu],...(isCountySandbox()?[['Care board',()=>residentCareBoard(communityMenu)],['Work readiness',specialistReadinessMenu]]:[])]
 const atHome=()=>nearby()===0&&shelterQuiet()
 if(l){
  rows.push([l.work?'Let Len rest':'Assign Len to garden',atHome()?()=>{
   if(!atHome()||b.len!==l)return communityMenu()
   l.work=!l.work;l.guard=false;delete l.maintenance;delete l.auto;fieldLog(l.work?'Len agreed to tend the garden.':'You gave Len time off.');save();communityMenu()
  }:null],['Ask Len to leave',atHome()?()=>{
   if(!atHome()||b.len!==l)return communityMenu()
   show('rounds','<small>Red Pine · Community</small><h2>Say goodbye?</h2><p>Len will return to the Coldwater visitor rotation. His original trade and cache remain. No more locker rations will be reserved for him.</p>',[
    ['Let Len stay',communityMenu],['Say goodbye',()=>{
     if(!atHome()||b.len!==l)return communityMenu()
     delete b.len;if(isCountySandbox()&&b.security)delete b.security.guardDay;if(b.hold?.site===8)b.hold=null
     fieldLog('Len left Red Pine for Coldwater.');save();communityMenu()
    }]])
  }:null])
 }
 if(l&&!l.arrives){
  rows.push([l.maintenance&&!l.auto?'End maintenance shift':'Assign Len to maintenance',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   setLenMaintenance(b,l,!(l.maintenance&&!l.auto));communityMenu()
  }:null])
  rows.push([l.restRota?'Disable rest rota':'Enable rest rota',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   if(l.restRota){delete l.restRota;delete l.workStreak;delete l.rotaPendingDay;fieldLog('Len returned to working whenever breakfast and his assignment permit.')}
   else{l.restRota=true;l.workStreak=0;delete l.rotaPendingDay;fieldLog('Len agreed to a rest day after every two completed work shifts.')}
   save();communityMenu()
  }:null])
  rows.push(['Discuss assignments',atHome()?dutyConversation:null])
  rows.push([l.auto?'Disable self-directed work':'Enable self-directed work',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   if(l.auto){delete l.auto;fieldLog('Len returned to his manual assignment.')}
   else{l.auto=true;fieldLog('Len can now choose his daily work from the available jobs.')}
   save();communityMenu()
  }:null])
 }
 if(isCountySandbox()){rows.push(['Medical support',medicalSupport],['Mechanic support',mechanicSupport],['Pantry support',pantrySupport],['Rest planning',residentRestPlanning]);for(const key of ['len','dee'])if(b[key]&&!b[key].arrives)rows.push(['Care for '+careResidents[key][0],()=>residentCareMenu(key)])}
 rows.push(['Breakfast forecast',tableForecastMenu],['Spare cot · '+(b.dee?.arrives?'Dee en route':b.dee?'Dee at home':b.deeCot?'Ready':'Not fitted'),deeMenu],[mapText('history'),resourceHistoryMenu],['Resident shift notes',shiftNotesMenu],['Optional work reserves',workReserveMenu])
 const roster='<div class="resident-overview"><p>'+runStatus(b)+'<br>'+rationStatus(b)+'</p><p>'+residentStatus(b)+(l?'<br>Assignment · '+(l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest')+(l.restRota?'<br>Rest rota · '+residentWorkStreak(l)+'/2 completed shifts'+(residentWorkStreak(l)>=2?' · Next full breakfast is followed by scheduled rest':''):'')+(l.maintenance&&!l.auto&&!(l.restRota&&residentWorkStreak(l)>=2)?'<br>Next maintenance, if breakfast is complete: '+safe(maintenancePlan(b).label):''):'<br>Help Len at Coldwater, then offer him a spare bed.')+'</p><p>'+deeStatus(b)+'</p>'+(isCountySandbox()?'<p>'+rheaStatus(b)+'</p><p>'+noelStatus(b)+'</p><p>'+inezStatus(b)+'</p>':'')+'<p>Locker · '+inventory(b.store)+'<br>Fresh meals at next 08:00 · '+freshMeals(nextBreakfast())+'</p></div>'
 const guide='<details class="resident-guide"><summary>How community routines work</summary><p>'+('One meal and one bottle at 08:00. A full breakfast lets Len plant cress, water dry soil using one captured irrigation portion (or a spare clean bottle), or seal two ripe portions using spare scrap. One job per day; respects the optional work reserve floors. In county survival, changing the next assignment does not cancel today’s recorded completed watch while Len remains at Red Pine. The optional rest rota schedules one rest day after two completed work shifts; breakfast is still owed and no other job occurs that morning. Incomplete breakfast or an idle day resets the streak. Maintenance is optional: clean a nearly clogged filter, repair a damaged diner entrance, treat stored rain water, carry out a safe grounds task, repair the reinforced fence using spare locker scrap, or clear a sufficiently full refuse station, in that order. It never also grants a watch or garden job. Self-directed work is optional: Len chooses among watch, garden and rest, prioritising a damaged perimeter or ripe food. It spends no extra breakfast; disabling it restores his manual assignment. Four incomplete breakfasts in a row cause him to leave, with a warning after the third.')+'</p></details>'
 if(!isCountySandbox())return show('rounds','<small>Red Pine · Community</small><h2>People at Red Pine</h2>'+roster+guide,rows,'',residentLayout)
 const facts=communityDashFacts(b),summary='<div class="base-summary"><div><small>At home</small><strong>'+facts.home+'</strong></div><div><small>On road</small><strong>'+facts.road+'</strong></div><div><small>Next meals</small><strong>'+facts.need+'</strong></div><div><small>Missing meals / water</small><strong>'+facts.shortFood+'/'+facts.shortWater+'</strong></div></div>'
 const duties='<div class="resident-overview">'+(l?'<p><strong>Len</strong> · '+safe(l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest')+(l.maintenance&&!l.auto?'<br>Conditional next task: '+safe(specialistRotaDue(l)?'Scheduled rest after two completed shifts':maintenancePlan(b).label):'')+'</p>':'')+(b.dee?'<p><strong>Dee</strong> · '+(b.dee.maintenance?'Maintenance':'Rest')+'</p>':'')+(b.rhea?'<p><strong>Rhea</strong> · '+(b.rhea.work?'Medical support':'Rest')+'</p>':'')+(b.noel?'<p><strong>Noel</strong> · '+(b.noel.work?'Mechanic support':'Rest')+'<br>Current work check: '+safe(noelPlan(b).label)+'</p>':'')+(b.inez?'<p><strong>Inez</strong> · '+(b.inez.work?'Pantry support':'Rest')+'<br>Current work check: '+safe(inezPlan(b).label)+'</p>':'')+'</div>'
 const records='<p class="tab-note">Actual locker · '+inventory(b.store)+'<br>Next table: '+facts.need+' breakfast'+(facts.need===1?'':'s')+' · '+facts.shortFood+' meal / '+facts.shortWater+' water short at current stock. Future rain and trips can change this.</p>'
 const layout={...residentLayout,groups:residentLayout.groups.map(q=>q.kind==='roster-tab'?{...q,intro:roster}:q.kind==='duties-tab'?{...q,intro:duties+guide}:q.kind==='records-tab'?{...q,intro:records}:q)}
 show('rounds','<small>Red Pine · Community</small><h2>People at Red Pine</h2>'+summary,rows,'',layout)
}

// Shared payment review for all three recorded finite courier sources.
// Preserve the original last-ration floor; a larger protected breakfast or
// optional work reserve requires a plainly labelled explicit choice.
function collectionPaymentFacts(b,cost){
 const q=manualLockerQuote(b,cost,1)
 return q?{...q,spare:q.stock>1,protected:q.shortAfter>q.shortBefore}:null
}
function collectionPaymentRows(b,ready,again,depart){
 const owner=g,started=b.minutes
 return ['food','water'].map(cost=>{
  const q=collectionPaymentFacts(b,cost),name=cost==='food'?'meal':'bottle',label='Send June · '+(q?.spare&&q.protected?'reserved ':'spare ')+name
  const valid=()=>g===owner&&g.free===b&&b.minutes===started&&ready()&&q?.spare&&JSON.stringify(collectionPaymentFacts(b,cost))===JSON.stringify(q)
  return [label,valid()?()=>{
   if(!valid())return again()
   b.store[cost]--;b.lastRun=dayNumber();depart(cost,q.protected)
  }:null]
 })
}
function collectionPaymentReview(b){
 const rows=['food','water'].map(cost=>{
  const q=collectionPaymentFacts(b,cost),label=cost==='food'?'Shared meals':'Shared bottles'
  if(!q)return '<div class="field-report-row"><strong>'+label+'</strong><span>0 · Unavailable</span></div>'
  if(!q.spare)return '<div class="field-report-row"><strong>'+label+'</strong><span>'+q.stock+' · Last stays home</span></div>'
  return '<div class="field-report-row'+(q.protected?' caution':'')+'"><strong>'+label+' · '+q.stock+' → '+q.after+'</strong><span>'+(q.protected?'Reserved payment':'Spare payment')+'</span></div>'+(q.protected?'<p class="field-report-hint caution">Projected breakfast and work reserve shortage '+q.shortBefore+' → '+q.shortAfter+'. Choose the reserved payment only if you accept that shortage.</p>':'')
 }).join('')
 return '<section class="base-context"><h3>Shared ration review</h3>'+rows+'<p class="field-report-hint">Only one actual locker ration is spent. Personal pack and the last shared ration are protected. Forecast uses current recorded supplies and reserves only.</p></section>'
}

// Original finite community logistics, dispatch and courier actor declarations. Exact original bodies.
function routeName(trip){return trip.kind==='mixed-supply'?'Orchard & Coldwater':trip.kind==='county-cache'&&trip.source==='town-fitting'?'GARAGE · Loose fitting':trip.kind==='county-cache'&&trip.source==='town'?townCourierName(trip.town):districts[trip.kind==='county-cache'?trip.site:runs[trip.item]]?.[2]||'County route'}
function runStatus(b){
 const trip=b.trip
 if(!trip)return 'June is at the diner.'
 return 'June · '+routeName(trip)+' · '+(trip.kind==='mixed-supply'?'Two-stop run · ':trip.kind==='county-cache'?(trip.picked?'Returning with '+trip.n+' '+goods[trip.item].toLowerCase()+' · ':trip.source==='wreck'?'Trunk collection · ':trip.source==='town'?'Town collection · ':trip.source==='town-fitting'?'Loaned tool salvage · ':'Cache collection · '):'')+Math.ceil(trip.back-b.minutes)+' min until home.'
}
// A cache collection moves existing player-owned county stock, never the
// generated ordinary-run bonus. Pickup and arrival are separate saved events.
function countyCourierReady(){const b=g.free;return isCountySandbox()&&nearby()===0&&shelterQuiet()&&b.helped&&!b.trip&&b.lastRun!==dayNumber()}
function countyCourierStock(site,fixture){return g.free?.countyInteriors?.[site]?.[fixture]}
function countyCourierLimit(site,fixture,item){
 if(!Object.hasOwn(goods,item))return 0
 return Math.max(0,Math.min(item==='scrap'?2:5,Math.floor(Number(countyCourierStock(site,fixture)?.[item])||0)))
}
function countyCourierMenu(){
 if(!isCountySandbox())return diner()
 const b=g.free,rows=[['Back to diner',diner],['Collection notebook',collectionNotebook]]
 if(b.helped&&!b.trip)for(const [site,r] of Object.entries(countyRooms))for(const [n,entry] of r.fixtures.entries()){
  const stock=countyCourierStock(site,n);if(stock&&lootSnapshot(stock).total)rows.push([r.name+' · '+entry[0],()=>countyCourierItems(Number(site),n)])
 }
 if(b.helped&&!b.trip)for(const [raw,record] of Object.entries(b.wreckTrunks||{})){
  const site=Number(raw),p=wreckPoint(site)
  if(p&&record?.stock&&lootSnapshot(record.stock).total)rows.push([districts[site][2]+' · Abandoned trunk',()=>wreckCourierItems(site)])
 }
 if(b.helped&&!b.trip)for(const i of townCourierSources(b))rows.push([townCourierName(i),()=>townCourierItems(i)])
 if(b.helped&&!b.trip&&townFittingRecord(2,b))rows.push(['GARAGE · Loose fitting',townFittingCourierMenu])
 const returned=courierToolFacts(b)
 if(returned?.state==='returned')rows.push(['Collect returned '+safe(returned.name),()=>{if(restockAccess(b)&&courierToolFacts(b)?.id===returned.id&&courierToolFacts(b)?.state==='returned')rummage(0);else countyCourierMenu()}])
 const text=!b.helped?'First build trust by sharing a normal supply-run meal or bottle.':b.trip?runStatus(b):b.lastRun===dayNumber()?'June has already gone out today.':'Choose a known cache with supplies.'
 show('rounds','<small>Red Pine · Community logistics</small><h2>Cache collection</h2><p>'+text+'</p><p>June can make one daily trip to carry existing supplies from a searched county fixture, inspected abandoned trunk or searched town cupboard to the shared locker. One spare meal or bottle pays for the journey; the last one stays at home. The collection occurs at the site midway through the trip, not instantly. Nothing is created, and player withdrawals before pickup reduce what can be collected. An already emptied garage fitting can instead use an explicitly loaned carried tool.</p>',rows)
}
// Known local ordinary stock uses the same one-run-per-day collection
// event and ownership ledger. No unsearched cupboard is initialized.
function townCourierValid(i){return Number.isInteger(i)&&i>0&&!!points[i]&&!!cupboards[i]}
function townCourierName(i){return townCourierValid(i)?points[i][2]+' · '+cupboards[i][0]:'Town cupboard'}
function townCourierStock(i,b=g.free){return townCourierValid(i)?b.stock?.[i]:null}
function townCourierLimit(i,item,b=g.free){
 if(!Object.hasOwn(goods,item))return 0
 return Math.max(0,Math.min(item==='scrap'?2:5,Math.floor(Number(townCourierStock(i,b)?.[item])||0)))
}
function townCourierSources(b=g.free){
 return Object.keys(b.stock||{}).map(Number).filter(i=>townCourierValid(i)&&Object.keys(goods).some(key=>townCourierLimit(i,key,b))).sort((a,c)=>a-c)
}
function townCourierAccess(i,b=g.free){
 // A manually lowered fitted shutter is an actual blocked entrance.
 return townCourierValid(i)&&!(i===2&&b.garageShutter?.installed&&b.garageShutter.closed)
}
function townCourierTiming(i){
 if(!townCourierValid(i))return null
 const p=points[i],road=15+Math.ceil(dist(sites[0],p)*1.1)
 return {road,pickup:road+10,duration:road*2+20}
}
function townCourierItems(i){
 const b=g.free,stock=townCourierStock(i,b)
 if(!isCountySandbox()||!stock)return countyCourierMenu()
 const rows=[['Back to collection',countyCourierMenu]]
 for(const [item,name] of Object.entries(goods))if(townCourierLimit(i,item,b))rows.push(['Request '+name.toLowerCase()+' · '+townCourierLimit(i,item,b),()=>townCourierQuote(i,item)])
 show('rounds','<small>Four Corners · Searched local stock</small><h2>'+safe(townCourierName(i))+'</h2><p>Actual recorded ordinary stock · '+inventory(stock)+'</p><p>One collection moves existing items after the pickup. Individual gear and unworked fittings are not collected; they need your own visit.</p>'+(!townCourierAccess(i,b)?'<p>The fitted garage shutter is shut. The collection cannot enter.</p>':''),rows)
}
function townCourierQuote(i,item){
 const owner=g,b=g.free,stock=townCourierStock(i,b),amount=townCourierLimit(i,item,b),timing=townCourierTiming(i),started=b.minutes
 if(!stock||!amount||!timing)return townCourierItems(i)
 const {pickup,duration}=timing,ready=()=>g===owner&&g.free===b&&b.minutes===started&&countyCourierReady()&&townCourierAccess(i,b)&&townCourierStock(i,b)===stock&&townCourierLimit(i,item,b)===amount
 const rows=[['Back to town cupboard',()=>townCourierItems(i)],...collectionPaymentRows(b,ready,()=>townCourierQuote(i,item),(cost,reserved)=>{
  b.trip={kind:'county-cache',source:'town',site:0,town:i,item,cost,sent:b.minutes,requested:amount,n:0,picked:false,pickup:b.minutes+pickup,back:b.minutes+duration,duration,place:townCourierName(i),...(reserved?{protectedCost:true}:{})}
  fieldLog('June took one '+(reserved?'reviewed reserved ':'spare ')+goods[cost].toLowerCase()+' for '+townCourierName(i)+'.');save();diner()
 })]
 show('rounds','<small>Red Pine · Town logistics</small><h2>Send a town collection?</h2><p>'+safe(townCourierName(i))+' · Request up to '+amount+' × '+goods[item].toLowerCase()+' · pickup in '+pickup+' min · returns in '+duration+' min.</p><p>'+(townCourierAccess(i,b)?'Existing stock may be reduced before pickup; actual observed danger can prevent collection.':'The garage shutter is shut. Open it in person before sending June.')+' One shared ration pays; the last ration stays home. No extra items or fittings are created.</p>'+collectionPaymentReview(b),rows)
}
// An actual visible courier near the exterior of the known collection
// location during the pickup window; no tracked route or enemy positions
// appear on the map. Use only existing physically clear local points.
function townCourierActor(t,b=g.free){
 if(!townCourierValid(t.town)||t.site!==0||g.free.cellarSession||!Number.isFinite(t.pickup))return null
 const elapsed=b.minutes-(t.pickup-(t.source==='town-fitting'?firFittingsMinutes:8)),left=t.pickup+8-b.minutes
 if(elapsed<0||left<=0)return null
 const [x,z]=points[t.town],base=[x,z+(t.town<4?4.4:0)]
 if(dist(g.p,base)>32)return null
 const candidates=[base,[base[0]-.85,base[1]],[base[0]+.85,base[1]],[base[0],base[1]+.85],[base[0],base[1]-.85],[base[0],base[1]+1.7]]
 const fixed=candidates.find(p=>clear(...p));if(!fixed)return null
 const alert=t.retreat||0,offset=alert>0?1.2*alert:.22*Math.sin(elapsed*.65),moved=[fixed[0],fixed[1]+offset]
 return {p:clear(...moved)?moved:fixed,left,elapsed,alert}
}
// Optional fitting work uses a real inspected empty garage bench,
// one existing carried tool and its exact original one-condition cost.
// Nothing is auto-created or lent; the tool is inaccessible while away.
function fittingCourierTools(b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||!townFittingRecord(2,b))return []
 const types=['workHammer','bar','hammer']
 return kitIds('pack').filter(id=>types.includes(b.kit.items[id]?.type)&&b.kit.items[id].left>0).sort((a,c)=>types.indexOf(b.kit.items[a].type)-types.indexOf(b.kit.items[c].type)||a.localeCompare(c))
}
function townFittingCourierMenu(){
 const b=g.free,owner=g
 if(!isCountySandbox()||!townFittingRecord(2,b))return countyCourierMenu()
 const ids=fittingCourierTools(b),rows=[['Back to collection',countyCourierMenu]]
 for(const id of ids){
  const tool=b.kit.items[id],name=patterns[tool.type][0],equipped=Object.values(b.kit.slots).includes(id)
  rows.push(['Review loan · '+name+' · '+tool.left+'/'+patterns[tool.type][3]+(equipped?' · Equipped':''),()=>g===owner&&g.free===b?townFittingCourierQuote(id):countyCourierMenu()])
 }
 show('rounds','<small>Four Corners · Empty parts bench</small><h2>Recover one fitting with June?</h2><p>Only the one recorded empty, unworked garage fitting. Loan an actual carried crowbar or hammer for the original twenty-minute work and one condition. Your tool leaves your pack and is unclipped until returned to the diner pantry. A failed trip returns the same tool without new scrap or tool wear.</p>'+(!ids.length?'<p>No usable carried fitting tool.</p>':'')+(!townCourierAccess(2,b)?'<p>The fitted garage shutter is shut.</p>':''),rows)
}
function townFittingCourierQuote(id){
 const owner=g,b=g.free,record=townFittingRecord(2,b),tool=b.kit.items[id],timing=townCourierTiming(2),started=b.minutes
 if(!record||!fittingCourierTools(b).includes(id)||!tool||!timing)return townFittingCourierMenu()
 const left=tool.left,equipped=Object.values(b.kit.slots).includes(id),pickup=timing.road+firFittingsMinutes,duration=timing.road*2+firFittingsMinutes
 const ready=()=>g===owner&&g.free===b&&b.minutes===started&&countyCourierReady()&&townCourierAccess(2,b)&&townFittingRecord(2,b)?.stock===record.stock&&b.kit.items[id]===tool&&tool.place==='pack'&&tool.left===left&&fittingCourierTools(b).includes(id)&&Object.values(b.kit.slots).includes(id)===equipped
 const rows=[['Back to tool choice',townFittingCourierMenu],...collectionPaymentRows(b,ready,()=>townFittingCourierQuote(id),(cost,reserved)=>{
  unclip(id);tool.place='june-tool-loan';recalcKit()
  b.trip={kind:'county-cache',source:'town-fitting',site:0,town:2,item:'scrap',cost,sent:b.minutes,requested:1,n:0,picked:false,pickup:b.minutes+pickup,back:b.minutes+duration,duration,place:'Blackwater garage fitting',loan:{id,type:tool.type,before:left},...(reserved?{protectedCost:true}:{})}
  fieldLog('June borrowed the actual '+patterns[tool.type][0].toLowerCase()+' and took one '+(reserved?'reviewed reserved ':'spare ')+goods[cost].toLowerCase()+' for the garage fitting.');save();diner()
 })]
 show('rounds','<small>Red Pine · Tool loan</small><h2>Send fitting collection?</h2><p>'+safe(patterns[tool.type][0])+' · '+left+'/'+patterns[tool.type][3]+' condition'+(equipped?' · Unclips your equipped tool':'')+'. It will be absent from your pack until you retrieve it from the diner pantry. Pickup in '+pickup+' min · return in '+duration+' min. At most one existing scrap, one condition only if work succeeds. A shut shutter, real danger or changed source blocks the work.</p>'+collectionPaymentReview(b),rows)
}
// Exact actual pickup: no unsearched stock, no replacement tools, no
// double salvage or premature wear. The same original fitting flag is
// authoritative for personal and community work.
function townFittingCourierPickup(t,b){
 const loan=t.loan,tool=loan&&b.kit.items[loan.id],record=townFittingRecord(2,b)
 const valid=t.site===0&&t.town===2&&t.item==='scrap'&&t.requested===1&&record&&townCourierAccess(2,b)&&!(t.calm>b.minutes)&&tool&&tool.place==='june-tool-loan'&&['workHammer','bar','hammer'].includes(tool.type)&&tool.type===loan.type&&tool.left===loan.before&&tool.left>0
 t.n=0;t.picked=true
 if(!valid){fieldLog('June could not recover the recorded garage fitting. No additional scrap or tool wear.');return}
 b[record.flag]=true;tool.left--;t.n=1;t.toolUsed=true
 fieldLog('June recovered one actual scrap from the empty garage parts bench; the borrowed tool lost one condition.')
}
function townFittingCourierReturn(t,b){
 const loan=t.loan,tool=loan&&b.kit.items[loan.id]
 if(!loan||!tool||tool.place!=='june-tool-loan')return
 tool.place='t0';unclip(loan.id);recalcKit();t.loan.after=tool.left;t.loan.returned=true
 fieldLog('June returned the actual '+(patterns[tool.type]?.[0]||'borrowed tool').toLowerCase()+' to the diner pantry.')
}
// If an old/interrupted save contains an orphaned physical loan, return
// that item to the existing pantry without inventing a new item or scrap.
function reconcileCourierLoan(b=g.free){
 if(!isCountySandbox()||!b?.kit)return
 const t=b.trip,id=t?.kind==='county-cache'&&t.source==='town-fitting'?t.loan?.id:null
 for(const [key,o] of Object.entries(b.kit.items))if(o.place==='june-tool-loan'&&key!==id){unclip(key);o.place='t0'}
}
function countyCourierItems(site,fixture){
 const r=countyRooms[site],stock=countyCourierStock(site,fixture)
 if(!r||!stock)return countyCourierMenu()
 const rows=[['Back',countyCourierMenu]]
 for(const [item,name] of Object.entries(goods))if(stock[item]>0)rows.push(['Request '+name.toLowerCase()+' · '+countyCourierLimit(site,fixture,item),()=>countyCourierQuote(site,fixture,item)])
 show('rounds','<small>'+r.name+'</small><h2>'+r.fixtures[fixture][0]+'</h2><p>Known supplies · '+inventory(stock)+'</p><p>June can carry up to five load units per journey (two scrap maximum). Only ordinary cache stock can be collected.</p>',rows)
}
function countyCourierQuote(site,fixture,item){
 const b=g.free,stock=countyCourierStock(site,fixture),r=countyRooms[site],amount=countyCourierLimit(site,fixture,item)
 if(!r||!stock||!amount)return countyCourierMenu()
 const road=Math.ceil(Math.hypot(...districts[site].slice(0,2))/90),duration=road*2+20
 const ready=()=>countyCourierReady()&&g.free===b&&countyCourierStock(site,fixture)===stock&&countyCourierLimit(site,fixture,item)>=amount
 const rows=[['Back',()=>countyCourierItems(site,fixture)],...collectionPaymentRows(b,ready,()=>countyCourierQuote(site,fixture,item),(cost,reserved)=>{
  b.trip={kind:'county-cache',site,fixture,item,cost,sent:b.minutes,requested:amount,n:0,picked:false,pickup:b.minutes+road+10,back:b.minutes+duration,duration,place:r.name,...(reserved?{protectedCost:true}:{})}
  fieldLog('June took one '+(reserved?'reviewed reserved ':'spare ')+goods[cost].toLowerCase()+' for '+r.name+'.');save();diner()
 })]
 show('rounds','<small>'+r.name+' · '+r.fixtures[fixture][0]+'</small><h2>Send a collection run?</h2><p>Request up to '+amount+' × '+goods[item].toLowerCase()+' · pickup in '+(road+10)+' min · home around '+Math.ceil(duration)+' min later. The locker must have a spare ration; another trip cannot run today.</p><p>'+(!countyCourierReady()?'June is unavailable or the diner is unsafe.':'Actual pickup may be smaller if you remove supplies beforehand. No extra porch-light or breakfast items are created.')+'</p>'+collectionPaymentReview(b),rows)
}
function wreckCourierLimit(site,item,b=g.free){
 if(!wreckPoint(site)||!Object.hasOwn(goods,item))return 0
 return Math.max(0,Math.min(item==='scrap'?2:5,Math.floor(Number(b.wreckTrunks?.[site]?.stock?.[item])||0)))
}
function wreckCourierItems(site){
 const b=g.free,p=wreckPoint(site),stock=b.wreckTrunks?.[site]?.stock
 if(!isCountySandbox()||!p||!stock)return countyCourierMenu()
 const rows=[['Back to collection',countyCourierMenu]]
 for(const [item,name] of Object.entries(goods))if(wreckCourierLimit(site,item,b))rows.push(['Request '+name.toLowerCase()+' · '+wreckCourierLimit(site,item,b),()=>wreckCourierQuote(site,item)])
 show('rounds','<small>'+districts[site][2]+' · Inspected trunk</small><h2>Abandoned trunk collection</h2><p>Actual recorded stock · '+inventory(stock)+'</p><p>June can transport up to five load units in one daily run, two scrap at most. The sealed fuel can and individual gear are not ordinary supplies and cannot be collected this way.</p>',rows)
}
function wreckCourierQuote(site,item){
 const b=g.free,p=wreckPoint(site),record=b.wreckTrunks?.[site],stock=record?.stock,amount=wreckCourierLimit(site,item,b)
 if(!p||!stock||!amount)return wreckCourierItems(site)
 const road=Math.ceil(Math.hypot(...p)/90),duration=road*2+20,name=districts[site][2]+' abandoned trunk'
 const ready=()=>countyCourierReady()&&g.free===b&&b.wreckTrunks?.[site]===record&&record.stock===stock&&wreckCourierLimit(site,item,b)===amount
 const rows=[['Back to trunk',()=>wreckCourierItems(site)],...collectionPaymentRows(b,ready,()=>wreckCourierQuote(site,item),(cost,reserved)=>{
  b.trip={kind:'county-cache',source:'wreck',site,item,cost,sent:b.minutes,requested:amount,n:0,picked:false,pickup:b.minutes+road+10,back:b.minutes+duration,duration,place:name,...(reserved?{protectedCost:true}:{})}
  fieldLog('June took one '+(reserved?'reviewed reserved ':'spare ')+goods[cost].toLowerCase()+' for '+name+'.');save();diner()
 })]
 show('rounds','<small>'+safe(name)+'</small><h2>Send a trunk collection?</h2><p>Request up to '+amount+' × '+goods[item].toLowerCase()+' · pickup in '+(road+10)+' min · returns around '+duration+' min. The source is the actual inspected trunk, not an unsearched car.</p><p>Actual pickup may be smaller or empty if stock changes or the visible route is unsafe. No extra items are generated; the last meal or bottle stays home.</p>'+collectionPaymentReview(b),rows)
}

function juneRun(item,target=null){
 startOuting(item,false,target)
 save();diner()
}
function sharedJuneRunMenu(){
 const b=g.free,owner=g,at=()=>g===owner&&g.free===b&&nearby()===0&&shelterQuiet()&&!b.trip&&b.lastRun!==dayNumber()
 if(!isCountySandbox()||!at())return diner()
 const rows=[['Back to diner',diner]]
 for(const key of ['food','water'])if(b.store[key]>0)rows.push(['Review shared '+(key==='food'?'meal':'clean bottle')+' · '+b.store[key]+' in locker',()=>{if(!at())return diner();juneRunQuote(key,null,true)}])
 show('rounds','<small>Red Pine · Shared supply dispatch</small><h2>Send June from shared stock</h2><p>Choose one actual locker ration. The next shared table and any selected work reserve will be reviewed before the trip. Your personal pack stays untouched. This is an explicit manual choice, not automatic morning permission.</p>',rows)
}
function juneRunQuote(item,target=null,shared=false){
 if(!isCountySandbox()||!['food','water'].includes(item))return shared?diner():juneRun(item)
 const owner=g,b=g.free,started=b.minutes,plan=ordinaryOutingPlan(item,shared,target,b,false,shared),allocation=shared?manualLockerQuote(b,item,1):null
 const reason=()=>g!==owner||g.free!==b||b.minutes!==started?'Time changed · Try again':nearby()!==0?'Return to Red Pine':!shelterQuiet()?'Clear nearby danger':!plan||JSON.stringify(ordinaryOutingPlan(item,shared,target,b,false,shared))!==JSON.stringify(plan)?'Supply plan changed':shared&&(!allocation||JSON.stringify(manualLockerQuote(b,item,1))!==JSON.stringify(allocation))?'Shared stock changed':plan.medicalRoute&&!plan.n?'Medical route exhausted · choose another objective':plan.foodRoute&&!plan.n?'Food route exhausted · choose another objective':''
 const blocked=reason()
 if(!plan||shared&&!allocation)return diner()
 const label=shared?(item==='food'?'one shared meal':'one shared clean bottle'):item==='food'?'one carried meal':'one clean bottle',expected=plan.kind==='mixed-supply'?plan.n+' meal / 1 bottle':plan.n+' × '+goods[plan.item].toLowerCase(),arrivalDay=1+Math.floor(plan.back/1440),arrival=(arrivalDay!==dayNumber()?'D'+arrivalDay+' ':'')+clockLabel(plan.back)
 const warning=!!allocation&&allocation.shortAfter>allocation.shortBefore,stock=allocation?'<section class="base-context"><h3>Shared ration review</h3><div class="base-summary"><div><small>Locker now</small><strong>'+allocation.stock+'</strong></div><div><small>After payment</small><strong>'+allocation.after+'</strong></div><div><small>Protected now</small><strong>'+allocation.required+'</strong></div></div><p>Current breakfast / work reserve · '+allocation.breakfast+' / '+allocation.work+'. Projected shortage '+allocation.shortBefore+' → '+allocation.shortAfter+'. '+(warning?'This spends protected stock; choose deliberately. ':'')+'A future return may change the table, but nothing has arrived yet.</p></section>':''
 show('rounds','<small>Red Pine · '+(target?'Chosen objective':'Suggested objective')+'</small><h2>Send June on a supply run?</h2><div class="base-summary trip-preview"><div><small>Destination</small><strong>'+safe(routeName(plan))+'</strong></div><div><small>Expected item</small><strong>'+expected+'</strong></div><div><small>Expected home</small><strong>'+arrival+'</strong></div></div><p>Spend '+label+(shared?' from the locker now; your pack is untouched':' from your pack now')+'; the world clock advances only through play or a time-consuming action. '+(plan.kind==='mixed-supply'?'Two stops take 135 game minutes and return one meal plus one clean bottle, if the ordinary food reserve remains. No porch bonus or roadside handoff.':'Normal trip lasts 90 game minutes. The actual delivery is recorded only when she returns; the porch and future conditions can alter it.')+'</p>'+stock+(plan.medicalRoute?'<p class="base-context">Ordinary medical route reserve · '+countyMedicalRouteLeft(b)+' dressings remaining. Actual searched caches have their own stock.</p>':plan.foodRoute?'<p class="base-context">Ordinary food route reserve · '+countyFoodRouteLeft(b)+' sealed meals remaining. Actual crops and searched caches have their own stock; the spring route remains renewable.</p>':''),[[blocked||(shared?(warning?'Use protected '+(item==='food'?'shared meal':'shared clean bottle'):'Use '+label):'Give '+label)+' · Send June',blocked?null:()=>{
  if(reason())return juneRunQuote(item,target,shared)
  if(shared){if(!startOuting(item,true,target,false,true))return juneRunQuote(item,target,true);if(warning)fieldLog('Explicit shared dispatch used protected stock after the reserve review.');save();diner()}
  else juneRun(item,target)
 }],['Choose supply objective',()=>juneRunObjectiveMenu(item,target,shared)],['Back to diner',diner]])
}
function juneRunObjectiveMenu(item,target=null,shared=false){
 if(!isCountySandbox()||!ordinaryOutingPlan(item,shared,null,g.free,false,shared))return diner()
 const owner=g,b=g.free,rows=[['Back to run quote',()=>juneRunQuote(item,target,shared)]]
 for(const key of ['food','water','kits','mixed']){
  const plan=ordinaryOutingPlan(item,shared,key,b,false,shared)
  if(!plan)continue
  const name={food:'Find meals',water:'Find clean water',kits:'Find dressings',mixed:'Find one meal and one bottle'}[key]
  rows.push([name+' · '+routeName(plan)+((plan.medicalRoute||plan.foodRoute)&&!plan.n?' · Exhausted':'')+(target===key?' · Selected':''),target===key?null:()=>{if(g===owner&&g.free===b)juneRunQuote(item,key,shared);else diner()}])
 }
 if(target)rows.push(['Use suggested objective',()=>juneRunQuote(item,null,shared)])
 show('rounds','<small>Red Pine · Ordinary supply run</small><h2>Choose a supply objective</h2><p>The same one '+(shared?'shared':'carried')+' ration pays for any ordinary route. Choose what your community actually needs, or let the original rule suggest an objective. No supplies move until you confirm.</p>',rows)
}

function meetJune(){
 const b=g.free,t=b?.trip
 if(!t)return null
 if(t.kind==='county-cache'&&['town','town-fitting'].includes(t.source))return townCourierActor(t,b)
 const mixed=t.kind==='mixed-supply'&&validMixedSupply(t),first=mixed&&b.minutes<t.switchAt
 const i=mixed?(first?1:8):t.kind==='county-cache'?t.site:runs[t.item],d=districts[i]
 if(!d||Math.abs(g.p[0]-d[0])>32||Math.abs(g.p[1]-d[1])>32)return null
 const target=t.source==='wreck'?wreckPoint(i):null,road=Math.ceil(Math.hypot(...(target||d.slice(0,2)))/90)
 const start=mixed?(first?t.sent:t.switchAt):null,end=mixed?(first?t.switchAt:t.back):t.back
 const elapsed=mixed?b.minutes-start-road:b.minutes-t.back+(t.duration||90)-road,left=end-b.minutes-road
 if(elapsed<0||left<=0)return null
 const [x,z]=target||crate(here(d))
 const phase=elapsed*.53
 const u=clamp01(Math.min(elapsed,left)/6),alert=t.retreat||0
 const lane=-1.42+1.85*Math.sin(phase)
 const depth=-6.9+(lane+6.9)*ease(u)
 const p=[x-1.84,z+depth-(depth+5.8)*alert]
 return {p,left,elapsed,alert}
}
function lookout(dt){
 const t=g.free?.trip
 if(!t)return
 const june=meetJune()
 if(!june){if(t.retreat)delete t.retreat;if(t.lastZ!=null)delete t.lastZ;return}
 const danger=g.foes.some(f=>f.hp&&dist(june.p,f.p)<5.6&&sight(june.p,f.p))
 if(danger)t.calm=g.free.minutes+4
 const movingOut=t.calm>g.free.minutes
 const old=t.lastZ??june.p[1]
 t.retreat=clamp01(june.alert+(movingOut?.37:-.18)*dt)
 const next=meetJune().p
 const dz=Math.max(-dt*3,Math.min(dt*3,next[1]-old))
 t.lastZ=next[1]
 const speed=Math.abs(dz)/dt
 const target=speed>.08?(dz>0?Math.PI:0):Math.atan2(next[0]-g.p[0],next[1]-g.p[1])
 t.turn=(t.turn??target)+angleGap(target,t.turn??target)*(1-Math.exp(-dt*10))
 t.stride=(t.stride||0)+Math.abs(dz)*Math.PI/.64
 t.walk=(t.walk||0)+(Math.min(1,speed)-(t.walk||0))*(1-Math.exp(-dt*12))
}
function juneClose(){
 const j=meetJune()
 if(!j||j.alert>.06||g.free.trip.calm>g.free.minutes||dist(g.p,j.p)>1.87||!sight(g.p,j.p))return null
 if(g.foes.some(f=>f.hp&&dist(f.p,g.p)<4.5&&sight(f.p,g.p)))return null
 return j.p
}
function collectionHandoffReady(t,b=g.free){
 return isCountySandbox()&&g.free===b&&b.trip===t&&t.kind==='county-cache'&&t.picked===true&&!t.taken&&Number.isInteger(t.n)&&t.n>1&&Object.hasOwn(goods,t.item)&&!!juneClose()&&shelterQuiet()
}
function collectionHandoff(t,b){
 if(collectionHandoffReady(t,b)){
  t.n--;t.taken=true;t.handed=1;g[t.item]++;fieldLog('June handed you one actual '+goods[t.item].toLowerCase()+' from the recorded collection. The rest is for Red Pine.');save()
 }
 play()
}
function collectionRecords(b=g.free){
 if(!Array.isArray(b?.collectionNotes))return []
 return b.collectionNotes.filter(r=>r&&['fixture','wreck','town','town-fitting'].includes(r.source)&&districts[r.site]&&(!['town','town-fitting'].includes(r.source)||r.site===0&&townCourierValid(r.town))&&Object.hasOwn(goods,r.item)&&Number.isFinite(r.returned)&&['requested','delivered','handed'].every(k=>Number.isInteger(r[k])&&r[k]>=0)&&r.delivered+r.handed<=r.requested).slice(-12)
}
function recordCollection(b,t,delivered){
 if(!districts[t.site]||!Object.hasOwn(goods,t.item)||!Number.isInteger(t.requested)||!Number.isInteger(delivered)||delivered<0)return
 const handed=t.handed===1?1:0
 if(delivered+handed>t.requested)return
 const row={source:t.source==='wreck'?'wreck':t.source==='town'?'town':t.source==='town-fitting'?'town-fitting':'fixture',site:t.site,item:t.item,requested:t.requested,delivered,handed,returned:t.back}
 if(['town','town-fitting'].includes(row.source)){if(t.site!==0||!townCourierValid(t.town))return;row.town=t.town}
 if(row.source==='town-fitting'&&t.loan&&typeof t.loan.id==='string'&&['workHammer','bar','hammer'].includes(t.loan.type)&&Number.isInteger(t.loan.before)){const l=t.loan;row.loan={id:l.id,type:l.type,before:l.before,returned:l.returned===true};if(row.loan.returned&&Number.isInteger(l.after))row.loan.after=l.after}
 if(Number.isFinite(t.sent))row.sent=t.sent
 if(['food','water'].includes(t.cost)){row.cost=t.cost;if(t.protectedCost===true)row.protectedCost=true}
 b.collectionNotes=[...collectionRecords(b),row].slice(-12)
}
function courierToolFacts(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.kit)return null
 const t=b.trip,l=t?.loan,o=l&&b.kit.items[l.id]
 if(t?.kind==='county-cache'&&t.source==='town-fitting'&&o?.place==='june-tool-loan'&&patterns[o.type]&&o.type===l.type)
  return {state:'away',id:l.id,name:patterns[o.type][0],left:o.left,max:patterns[o.type][3],before:l.before,at:t.back}
 for(const r of collectionRecords(b).slice().reverse()){
  if(r.source!=='town-fitting'||r.loan?.returned!==true)continue
  const item=b.kit.items[r.loan.id]
  if(item?.place==='t0'&&patterns[item.type]&&item.type===r.loan.type)return {state:'returned',id:r.loan.id,name:patterns[item.type][0],left:item.left,max:patterns[item.type][3],before:r.loan.before,at:r.returned}
 }
 return null
}
function courierToolReview(back=fieldPack,backLabel='Back to pack'){
 const owner=g,b=g.free,q=courierToolFacts(b),again=()=>courierToolReview(back,backLabel)
 if(!q)return back()
 const current=()=>g===owner&&g.free===b&&JSON.stringify(courierToolFacts(b))===JSON.stringify(q)
 const when='D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at),local=q.state==='returned'&&restockAccess(b)
 const rows=[[backLabel,back],['Collection notebook',()=>{if(current())collectionNotebook(again,'Back to courier tool');else back()}],...(q.state==='returned'?[['Open local pantry',local?()=>{if(current()&&restockAccess(b))rummage(0);else again()}:null]]:[]),['Resume',play]]
 const card='<section class="field-report-card"><h3>'+safe(q.name)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Before loan',q.before+'/'+q.max)+fieldReportMetric('Current condition',q.left+'/'+q.max)+fieldReportMetric('Location',q.state==='away'?'With June':'Pantry')+'</div><div class="field-report-row"><strong>'+(q.state==='away'?'Scheduled home':'Actual returned')+'</strong><span>'+when+'</span></div><p class="field-report-hint">'+(q.state==='away'?'This exact tool is absent from your pack and cannot be used until it returns. No source or danger location is tracked here.':'The same actual tool is in the diner pantry. '+(local?'Open the pantry and choose to take it.':'Return to a quiet Red Pine diner to retrieve it. No remote gear transfer.'))+'</p></section>'
 show('pack',fieldReportHead('Red Pine · Tool ownership','Courier tool',q.state==='away'?'On loan':'Returned')+'<div class="field-report-body">'+card+'</div>',rows,'',fieldReportLayout)
}
function collectionNotebook(back=countyCourierMenu,backLabel='Back to collection'){
 if(!isCountySandbox())return back()
 const b=g.free,t=b.trip?.kind==='county-cache'?b.trip:null,notes=collectionRecords(b).slice().reverse()
 const active=t?'<p><strong>Current '+(t.source==='wreck'?'trunk':t.source==='town'?'town cupboard':t.source==='town-fitting'?'garage fitting':'fixture')+' run · '+routeName(t)+'</strong><br>'+t.requested+' requested · '+(t.picked?(t.n+(t.handed||0))+' collected · '+t.n+' carried by June · '+(t.handed||0)+' handed to player':'Pickup pending')+'<br>Return '+clockLabel(t.back)+(t.source==='town-fitting'&&t.loan&&patterns[t.loan.type]?'<br>Loaned '+safe(patterns[t.loan.type][0])+' · '+t.loan.before+' condition':'')+'</p>':'<p>No active collection.</p>'
 const history=notes.map(r=>'<p><strong>Day '+(1+Math.floor(r.returned/1440))+' · '+safe(r.source==='town-fitting'?'GARAGE · Loose fitting':r.source==='town'?townCourierName(r.town):districts[r.site][2])+' · '+(r.source==='wreck'?'Trunk':r.source==='town'?'Town cupboard':r.source==='town-fitting'?'Fitting':'Fixture')+'</strong><br>'+r.requested+' requested '+goods[r.item].toLowerCase()+' · '+(r.delivered+r.handed)+' collected · '+r.handed+' handed to you · '+r.delivered+' delivered'+(r.cost?'<br>Spent one '+(r.protectedCost===true?'reviewed reserved ':'spare ')+goods[r.cost].toLowerCase():'')+(r.loan&&patterns[r.loan.type]?'<br>'+safe(patterns[r.loan.type][0])+' · '+r.loan.before+(r.loan.returned?' → '+r.loan.after+' condition · Returned to pantry':' · Return not recorded'):'')+'</p>').join('')
 show('rounds','<small>Red Pine · Actual collection trips</small><h2>Collection notebook</h2>'+active+(history||'<p>No completed collection records.</p>')+'<p>Up to twelve actual completed collections, with the player handoff separately counted. No earlier unrecorded trips or private stock are reconstructed.</p>',[[backLabel,back],['Resume',play]])
}
function talkJune(){
 const t=g.free.trip
 if(!t||!juneClose())return play()
 if(t.kind==='mixed-supply')return talk(routeName(t),'June','“I’m making two stops today. Both portions need to go back to the shared locker.”',[['Leave',play]])
 if(t.kind==='county-cache'){
  const b=g.free,source=t.source==='wreck'?'trunk':t.source==='town'?'town cupboard':t.source==='town-fitting'?'garage fitting':'cache',name=goods[t.item].toLowerCase()
  return talk(routeName(t),'June',t.picked?'“I collected '+(t.n+(t.handed||0))+' from the '+source+'. '+(t.handed?'You have one; ':'')+'I’ll put '+t.n+' in the locker when I get home.”':'“I’m heading to the recorded '+source+'. I’ll only take what is actually there.”',[...(t.picked&&t.n>1&&!t.taken?[['Take one '+name+' · Rest goes home',collectionHandoffReady(t,b)?()=>collectionHandoff(t,b):null]]:[]),['Leave',play]])
 }

 const name=goods[t.item].toLowerCase()
 talk(routeName(t),'June',t.taken?'“That one’s yours. I’ll leave the rest at Red Pine.”':'“Here. You can carry one '+name+' now, or I’ll take the lot home. I’ll be back in '+Math.ceil(t.back-g.free.minutes)+' minutes.”',[
  ...(!t.taken?[['Take one '+name,()=>{
   if(!t.taken&&t.n>1&&g.free.trip===t){
    t.taken=true;t.n--;g[t.item]++
    fieldLog('June handed you a '+name+' at '+routeName(t)+'. One less for the locker.')
    save()
   }
   play()
  }]]:[]),['Leave',play]])
}

const ABSENT_SHELTER_BUILD="4390-1"
//# sourceMappingURL=../tools/toolchain/shelter-runtime-v1.js.map
