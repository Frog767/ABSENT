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
 show('house','<small>Red Pine · Entrance</small><h2>Diner door</h2><p>'+status+'</p><p>Opening or closing makes a little noise. A closed door breaks line of sight and blocks bodies, but infected who observed a survivor can damage it. Work from inside when the threshold is clear and the area quiet.</p>'+(block?.self?'<p>You are in the doorway or swing arc. Step clear first.</p>':'')+(block?.other?'<p>Another physical obstruction occupies the doorway or swing arc. The door cannot move until it is clear.</p>':''),rows)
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

const ABSENT_SHELTER_BUILD="4230-1"
//# sourceMappingURL=../tools/toolchain/shelter-runtime-v1.js.map
