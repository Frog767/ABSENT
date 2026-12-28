'use strict'
// Original infected observations, patrol persistence and movement decisions. Function declarations only.
function movementHearingRange(f,minutes=g.free?.minutes){
 let base=bodyDrag?7:g.quiet?1.25:running()?15:4.5
 if(!isCountySandbox()||!Number.isFinite(minutes)||!f?.p)return base
 if(countyDebrisAt(g.p))base*=g.quiet?1.50:running()?1.30:1.45
 else base=Math.max(1.25,base*countyMovementSurfaceFactor(g.p,minutes))
 const mask=rainMaskAt(minutes);if(!mask||rainCoveredPoint(g.p)||rainCoveredPoint(f.p))return base
 // Only actual heavy rain masks movement outdoors; do not mask immediate
 // contact, discrete calls, impacts, searching, generators or line of sight.
 return Math.max(1.25,base*(1-.32*mask))
}

function clearApproach(a,b,stop){
 if(!stop)return true
 const dx=Math.max(0,Math.abs(a-stop.x)-2)
 const dz=Math.max(0,stop.z-6.9-b,b-stop.z-.6)
 return dx*dx+dz*dz>=36
}

function freeSpot(x,z,placed,stop=null){
 const usable=(a,b)=>clear(a,b)&&!firInside([a,b])&&clearApproach(a,b,stop)&&Math.hypot(a-g.p[0],b-g.p[1])>=(stop?8:2)&&
  placed.every(p=>Math.hypot(a-p[0],b-p[1])>=.85)
 x=Math.max(-2499.6,Math.min(2499.6,x));z=Math.max(-2499.6,Math.min(2499.6,z))
 if(usable(x,z))return [x,z]
 for(let r=1;r<=48;r++){
  for(let k=0;k<16;k++){
   const a=x+r*Math.sin(k*Math.PI/8),b=z+r*Math.cos(k*Math.PI/8)
   if(usable(a,b))return [a,b]
  }
 }
 // County roads run along both axes of each cell.
 const lane=Math.round(g.p[0]/64)*64
 for(let j=-24;j<=24;j++)if(usable(lane,g.p[1]+j))return [lane,g.p[1]+j]
 return [x,z]
}

function patrolKey(p=g.p){return Math.round(p[0]/128)+','+Math.round(p[1]/128)}

function recordFoes(){return (g.foes||[]).filter(f=>Number.isInteger(f.id)&&f.id>=0&&f.id<4&&Array.isArray(f.p)&&Array.isArray(f.home)).map(f=>({id:f.id,p:f.p.slice(0,2),home:f.home.slice(0,2),angle:Number.isFinite(f.angle)?f.angle:0,hp:Math.max(0,Math.min(2,Number(f.hp)||0)),...(!f.hp&&safeCorpseRecord(f.corpse)?{corpse:safeCorpseRecord(f.corpse)}:{})}))}

function patrolLedger(b=g.free){if(!b.patrols||typeof b.patrols!=='object'||Array.isArray(b.patrols))b.patrols={};return b.patrols}

function trimPatrols(b){
 const records=patrolLedger(b),keys=Object.keys(records)
 if(keys.length<=patrolLimit)return
 const old=keys.filter(k=>k!==b.patrolKey).sort((a,c)=>(Number(records[a]?.seen)||0)-(Number(records[c]?.seen)||0)||a.localeCompare(c))
 while(Object.keys(records).length>patrolLimit&&old.length)delete records[old.shift()]
}

// Newly discovered wilderness sectors need not contain the same four
// infected. The saved roster, rather than a new roll on each visit, owns
// their finite population. Named stops and all pre-existing ledgers keep
// the original four slots, including dead bodies and future replacements.
function countyPatrolPopulation(key,prior=null){
 const all=[0,1,2,3]
 if(prior){
  const given=prior.population
  if(!Array.isArray(given)||given.length<2||given.length>4||new Set(given).size!==given.length||given.some(id=>!all.includes(id)))return all
  const preserved=(Array.isArray(prior.foes)?prior.foes:[]).map(f=>f?.id).filter(id=>all.includes(id))
  return [...new Set([...given,...preserved])].sort((a,b)=>a-b)
 }
 const parts=String(key).split(',').map(Number)
 if(parts.length!==2||!parts.every(Number.isInteger))return all
 const [x,z]=parts,center=[x*128,z*128]
 if(Math.hypot(...center)<192||districts.some(q=>dist(center,q)<128))return all
 let h=Math.imul(x^0x23a4c9,0x85ebca6b)^Math.imul(z^0x2195ba,0xc2b2ae35);h^=h>>>16
 const roll=(h>>>0)%5
 return roll===0?all:roll<=2?[0,3]:(h&1)?[0,1,3]:[0,2,3]
}
function rememberPatrol(){
 if(!isCountySandbox()||g.free.cellarSession||!g.free.patrolKey||!Array.isArray(g.foes))return
 const b=g.free,records=patrolLedger(b),key=b.patrolKey,prior=records[key]
 records[key]={seen:b.minutes,refillAt:Number.isFinite(prior?.refillAt)?prior.refillAt:b.minutes+patrolInterval,population:prior?countyPatrolPopulation(key,prior):[0,1,2,3],foes:recordFoes()};trimPatrols(b)
}

function patrolPoint(p){return Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=2500)}

function persistentSpawn(){
 const b=g.free,records=patrolLedger(b),key=patrolKey(),prior=records[key]
 spawn()
 const population=countyPatrolPopulation(key,prior),initial=g.foes.filter(f=>population.includes(f.id)),saved=Array.isArray(prior?.foes)?prior.foes.filter(f=>f&&Number.isInteger(f.id)&&f.id>=0&&f.id<4&&patrolPoint(f.p)&&patrolPoint(f.home)&&Number.isFinite(f.hp)&&f.hp>=0&&f.hp<=2):[]
 let refillAt=Number.isFinite(prior?.refillAt)?prior.refillAt:b.minutes+patrolInterval
 let refill=b.minutes>=refillAt?1+Math.floor((b.minutes-refillAt)/patrolInterval):0
 refillAt+=refill*patrolInterval
 const placed=[],next=[]
 for(const seed of initial){
  const old=saved.find(f=>f.id===seed.id)
  if(!old||old.hp<=0&&refill>0){if(old)refill--;let p=seed.p;if(placed.some(o=>dist(o,p)<.85))p=freeSpot(...p,placed);next.push({...seed,p,home:p.slice()});placed.push(p);continue}
  // Use the remembered home if a previous chase drifted far outside the sector.
  const center=key.split(',').map(v=>Number(v)*128)
  let p=dist(old.p,center)>98?old.home.slice():old.p.slice()
  if(old.hp>0){
   if(!clear(...p)||firInside(p)||dist(p,g.p)<2||placed.some(o=>dist(o,p)<.85))p=freeSpot(...old.home,placed)
   placed.push(p)
  }
  next.push({p,home:old.home.slice(),angle:Number.isFinite(old.angle)?old.angle:seed.angle,hp:old.hp,wait:0,alert:0,seen:null,id:seed.id,...(!old.hp&&safeCorpseRecord(old.corpse)?{corpse:safeCorpseRecord(old.corpse)}:{})})
 }
 g.foes=next;b.patrolKey=key;records[key]={seen:b.minutes,refillAt,population,foes:recordFoes()};trimPatrols(b)
}

function patrolRefresh(){if(!isCountySandbox())return spawn();rememberPatrol();persistentSpawn()}

function spawn(){
 let [x,z]=g.p,local=Math.hypot(x,z)<26
 let spots=local?[[3,-2],[-14,14],[24,-10],[9,17]]:[[x+9,z-6],[x-12,z+8],[x+14,z+12],[x-16,z-15]]
 if(g.free?.security?.condition>0&&dist(g.p,[-8,-8])<4){
  const reach=14+g.free.security.condition
  spots=spots.map(([a,b])=>{const dx=a+8,dz=b+8,d=Math.hypot(dx,dz);return d>0&&d<reach?[-8+dx*reach/d,-8+dz*reach/d]:[a,b]})
 }
 const o=g.free&&!local?here():null,stop=o?.site>0?o:null
 const placed=[]
 g.foes=spots.map(([a,b],i)=>{
 let p=freeSpot(a,b,placed,stop);placed.push(p)
 return {p,home:p.slice(),angle:i*1.7,hp:2,wait:0,alert:0,seen:null,id:i}})
}

function sight(a,b){
 let n=Math.ceil(dist(a,b)*3)
 for(let k=1;k<n;k++)if(!clear(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false
 return true
}

// Stable binary heap keeps the original A* local search priority and
// insertion-order tie break without scanning the entire frontier each step.
function detourQueueLess(a,b){return a.cost<b.cost||a.cost===b.cost&&a.order<b.order}
function detourQueuePush(heap,node){
 let i=heap.length;heap.push(node)
 while(i>0){const parent=(i-1)>>1;if(!detourQueueLess(node,heap[parent]))break;heap[i]=heap[parent];i=parent}heap[i]=node
}
function detourQueuePop(heap){
 const top=heap[0],last=heap.pop()
 if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&detourQueueLess(heap[child+1],heap[child]))child++;if(!detourQueueLess(heap[child],last))break;heap[i]=heap[child];i=child}heap[i]=last}
 return top
}
function detour(a,b){
 const open=[{p:a,n:0,cost:0,order:0}],used=new Set()
 let best=open[0],order=1
 for(let i=0;i<230&&open.length;i++){
  const cur=detourQueuePop(open),p=cur.p
  if(dist(p,b)<dist(best.p,b))best=cur
  if(i&&sight(p,b)){best=cur;break}
  for(let [x,z] of [[1,0],[-1,0],[0,-1],[0,1]]){
   let q=[p[0]+x*.5,p[1]+z*.5],id=Math.round(q[0]*2)+','+Math.round(q[1]*2)
   if(used.has(id)||!clear(...q))continue
   used.add(id);detourQueuePush(open,{p:q,prev:cur,n:cur.n+1,cost:cur.n*.5+dist(q,b)*1.16,order:order++})
  }
 }
 while(best.prev&&!sight(a,best.p))best=best.prev
 // Preserve the fast local pursuit and only run a bounded grid search
 // if it could not find a visible step toward the remembered observation.
 if(dist(best.p,a)<.12){
  const alternate=boxedDetour(a,b)
  if(alternate)return alternate
 }
 return best.p.slice()
}

function infectedStride(f,x,z,dt){
 const dx=f.p[0]-x,dz=f.p[1]-z,d=Math.hypot(dx,dz)
 if(d<.00001)return
 f.stepAngle=Math.atan2(-dx,-dz)
 const pace=clamp01((d/dt-1.35)/2.85)
 f.paceBlend+=(pace-f.paceBlend)*(1-Math.exp(-dt*18))
 const before=f.motion||0
 f.motion=before+d*2*Math.PI*(.5-.21*pace)/.64
 // Same half-cycle boundary as the feet in poseRig. Never feed the AI noise queue.
 const phase=Math.floor((f.motion+f.id)/Math.PI)
 if(Math.floor((before+f.id)/Math.PI)!==phase){fx('tread',f);if(isCountySandbox())recordMudTrace(f.p,f.stepAngle,phase,'infected')}
 f.moving=true
}

function countyMuffledFootstep(f,range,d,sees,hears){
 if(!isCountySandbox()||!hears||sees||sight(f.p,g.p))return null
 const radius=Math.max(1.25,range*.62)
 if(d>=radius)return {heard:false,radius}
 return {heard:true,radius,estimate:countyCoarseObservation(g.p)}
}

function countyCoarseObservation(origin){
 const size=1.25,base=origin.map(n=>(Math.floor(n/size)+.5)*size)
 const options=[[0,0],[.55,0],[-.55,0],[0,.55],[0,-.55]]
 for(const [x,z] of options){
  const p=[base[0]+x,base[1]+z]
  if(clear(...p))return p
 }
 return base
}

// A rare, deterministic rural infected subtype. Its actual persisted home
// determines the trait, not player location, frame randomness or a marker.
function countyRareTracker(f){
 if(!isCountySandbox()||g.free.cellarSession||f?.id!==3||!patrolPoint(f.home)||Math.hypot(...f.home)<192)return false
 const x=Math.round(f.home[0]/128),z=Math.round(f.home[1]/128)
 let h=Math.imul(x^0x6b842f,0x85ebca6b)^Math.imul(z^0x1938dc,0xc2b2ae35)
 h^=h>>>16
 return (h>>>0)%11===0
}
function countyScentObservation(f){
 if(!isCountySandbox()||g.free.cellarSession||!openBleeding(g.free)||rainCoveredPoint(g.p)||rainCoveredPoint(f.p))return null
 const w=countyWindAt(g.free.minutes),dx=f.p[0]-g.p[0],dz=f.p[1]-g.p[1],d=Math.hypot(dx,dz),rare=countyRareTracker(f),range=(rare?3.4:2.4)+(rare?5.4:3.8)*w.strength
 if(d<.1||d>=range||(dx*w.x+dz*w.z)/d<.72||!sight(f.p,g.p))return null
 return {estimate:countyCoarseObservation(g.p),range}
}

// County companions hear the first infected's actual vocalization. A solid
// barrier shortens its reach and makes the source approximate, never the
// concealed survivor's coordinates. Legacy group behavior is unchanged.
function countyGroupCall(source,other){
 const d=dist(source.p,other.p)
 if(other===source||!other.hp||other.alert||d>=7)return false
 if(!isCountySandbox()){
  other.seen=source.p.slice();other.alert=3.6;other.react=.48;return true
 }
 const direct=sight(source.p,other.p),radius=direct?7:4.2
 if(d>=radius)return false
 other.seen=direct?source.p.slice():countyCoarseObservation(source.p)
 other.alert=direct?3.6:2.9;other.react=direct?.48:.68
 other.checking=true;other.way=other.search=other.searchSecond=null
 other.approxFootstep=other.scentTracking=false
 return true
}

function infected(f,dt){
 f.paceBlend??=0
 f.uncoil=Math.max(0,(f.uncoil||0)-dt*8)
 f.follow=Math.max(0,(f.follow||0)-dt*3.2)
 f.moving=false;f.visiblePlayer=false;f.wait=Math.max(0,f.wait-dt)
 if(f.recoil>0){
  // Integrate the triangular recoil envelope through its last partial frame.
  const next=Math.max(0,f.recoil-dt)
  const travel=(f.force||18)*.54*(f.recoil*f.recoil-next*next)
  if(f.hp)moveBody(f,f.push[0]*travel,f.push[1]*travel)
  else step(f.p,f.push[0]*travel,f.push[1]*travel)
  f.recoil=next
 }
 if(!f.hp){f.fall=Math.max(0,(f.fall||0)-dt);return}
 if(f.wait)return
 let d=dist(f.p,g.p),dx=g.p[0]-f.p[0],dz=g.p[1]-f.p[1]
 let front=-(dx*Math.sin(f.angle)+dz*Math.cos(f.angle))>d*(f.alert?-.08:.32)
 let sees=d<infectedSightRange(f)&&(front||d<1.5)&&sight(f.p,g.p)
 const hearingRange=walking?movementHearingRange(f):0
 let hears=walking&&d<hearingRange
 const muffled=countyMuffledFootstep(f,hearingRange,d,sees,hears)
 if(muffled&&!muffled.heard)hears=false
 const sound=f.sound||(!sees&&!hears&&investigatePorch(f))
 const scent=!sees&&!hears&&!sound&&(!f.alert||f.alert<2.2||f.scentTracking)?countyScentObservation(f):null
 f.sound=null
 if(g.infiltrate&&sees)g.spotted=true
 if(!sees)f.flankSide=0
 f.visiblePlayer=sees
 let prior=f.alert
 if(sees||hears&&!muffled){
  if(sees&&!prior)for(const other of g.foes)countyGroupCall(f,other)
  if(f.checking)f.way=null
  f.checking=false;f.seen=g.p.slice();f.alert=5.5;f.search=null;f.searchSecond=null;f.approxFootstep=false;f.scentTracking=false
 }
 else if(hears&&muffled?.heard){
  // Replan only when the actually heard coarse location changes. Repeated
  // footsteps cannot repeatedly restart the reaction delay or reveal an
  // exact hidden position. The next clear sight supersedes this observation.
  if(!f.approxFootstep||!f.seen||dist(f.seen,muffled.estimate)>.5){
   f.seen=muffled.estimate;f.search=f.searchSecond=f.way=null
  }
  f.approxFootstep=true;f.scentTracking=false;f.checking=true;f.alert=Math.max(f.alert,4.6)
 }
 else if(sound){
  f.seen=sound;f.alert=7;f.search=f.searchSecond=f.way=null;f.checking=true;f.approxFootstep=false;f.scentTracking=false
  f.react=.18+f.id*.04
 }
 else if(g.noise>0&&g.lure&&dist(f.p,g.lure)<(g.swing?12:18)){f.seen=g.lure.slice();f.alert=6;f.search=f.searchSecond=null;f.checking=false;f.approxFootstep=false;f.scentTracking=false}
 else if(scent){
  if(!f.scentTracking||!f.seen||dist(f.seen,scent.estimate)>.5){f.seen=scent.estimate;f.search=f.searchSecond=f.way=null}
  f.scentTracking=true;f.approxFootstep=false;f.checking=true;f.alert=Math.max(f.alert,3.2)
 }else f.alert=Math.max(0,f.alert-dt)
 if(!prior&&f.alert){fx('snarl',f);f.react=.25}
 if(!f.alert){
  // A search can finish a metre from home with a solid wall in between.
  // Use the doorway route before switching back to a wandering patrol.
  if(prior&&(dist(f.p,f.home)>3.2||!sight(f.p,f.home))){f.returning=true;f.way=null}
  f.checking=false;f.search=f.searchSecond=null;f.approxFootstep=false;f.scentTracking=false
 }else f.returning=false
 if(f.react>0){
  if(f.checking){
   const goal=Math.atan2(f.p[0]-f.seen[0],f.p[1]-f.seen[1])
   f.angle+=angleGap(goal,f.angle)*(1-Math.exp(-dt*10))
  }
  f.react-=dt;return
 }
 if(!f.wind&&!f.charge&&(firBreach(f,dt)||countyDoorBreach(f,dt)||countyHatchBreach(f,dt)||redPineDoorBreach(f,dt)))return
 if(f.wind>0){
  f.wind=Math.max(0,f.wind-dt)
  if(!f.wind){f.charge=.19;if(isCountySandbox())fx('lunge',f)}
  return
 }
 if(f.charge>0){
  const lunge=Math.min(dt,f.charge)*4.6
  f.charge=Math.max(0,f.charge-dt)
  const sx=-Math.sin(f.angle),sz=-Math.cos(f.angle)
  const ox=f.p[0],oz=f.p[1]
  moveBody(f,sx*lunge,sz*lunge)
  infectedStride(f,ox,oz,dt)
  f.follow=ease((.19-f.charge)/.09)
  f.uncoil=1-f.follow
  const x=g.p[0]-f.p[0],z=g.p[1]-f.p[1]
  const along=x*sx+z*sz,across=Math.abs(x*sz-z*sx)
  if(f.slip>g.t&&f.from&&across>.72&&dist(g.p,f.from)>.7&&reachClear(f)){
   if(g.blindside)f.missed=true
   f.exposed=g.t+.59;f.slip=0;g.focusId=f.id;g.guardUntil=g.t+.76
  }
  if(along>.25&&across<.57&&x*x+z*z<1.15**2&&g.grace<=0&&!g.evade&&reachClear(f)){
   f.exposed=f.slip=f.charge=0;f.wait=.94;hurt(f);return
  }
  if(!f.charge)f.wait=.68
  return
 }
 if(d<1.57&&sees&&g.grace<=0&&!g.evade&&reachClear(f)){
  f.lead=Math.cos((f.motion||0)+f.id)>=0?1:-1
  f.angle=Math.atan2(-dx,-dz);f.wind=[.44,.34,.57,.48][f.id];fx('snarl',f);return
 }
 if(f.returning&&dist(f.p,f.home)<.75)f.returning=false
 let a=g.t*.29+f.id*2.2,target=f.alert?f.seen:f.returning?f.home:[f.home[0]+3*Math.cos(a),f.home[1]+3*Math.sin(a)]
 // Runners peel away from the pack while they have visual contact.
 if(sees&&f.id%2&&d>2.3&&d<9){
  const width=Math.min(1.95,(d-2.3)*.8)/d
  const preferred=f.flankSide||(f.id===1?1:-1)
  for(const side of [preferred,-preferred]){
   const flank=[target[0]+dz*width*side,target[1]-dx*width*side]
   if(clear(...flank)&&sight(f.p,flank)&&sight(flank,target)){
    f.flankSide=side;target=flank;break
   }
  }
 }else f.flankSide=0
 if(f.alert&&!sees&&!hears){
  if(!f.search&&dist(f.p,f.seen)<.55){
   // Check the opposite shoulder if the first sweep runs into a wall.
   // Use only the last observation, never the hidden player's position.
   f.search=f.seen.slice();f.searchSecond=null
   const bias=f.id%2?1:-1
   for(const offset of [.97*bias,-.97*bias,0]){
    const side=f.angle+offset
    const probe=[f.seen[0]-Math.sin(side)*2.3,f.seen[1]-Math.cos(side)*2.3]
    if(clear(...probe)&&sight(f.p,probe)){
     if(dist(f.search,f.seen)<.01){f.search=probe;if(!isCountySandbox())break}
     else if(!f.searchSecond&&dist(f.search,probe)>.6&&sight(f.search,probe))f.searchSecond=probe
    }
   }
   f.bearing=f.angle
  }
  if(f.search)target=f.search
 }
 if(dist(f.p,target)<(sees?.92:.44)){
  if(isCountySandbox()&&f.search&&f.searchSecond&&f.alert>1.05){
   const next=f.searchSecond;f.searchSecond=null
   if(dist(f.p,next)>.6&&clear(...next)&&sight(f.p,next)){f.search=next;f.bearing=f.angle;f.way=null;return}
  }
  if(f.search)f.angle+=angleGap(f.bearing+1.1*Math.sin(f.alert*2),f.angle)*(1-Math.exp(-dt*4))
  return
 }
 if((f.alert||f.returning)&&!sight(f.p,target)){
  if(!f.way||g.t>=f.replan||dist(f.p,f.way)<.28){
   f.way=detour(f.p,target);f.replan=g.t+.6
  }
  target=f.way
 }else f.way=null
 let heading=Math.atan2(f.p[0]-target[0],f.p[1]-target[1])
 f.angle+=angleGap(heading,f.angle)*Math.min(1,dt*(f.alert?12:4))
 let speed=dt*(f.alert?(f.search&&!sees?1.26:f.checking?2.45:[2.65,4.18,2.66,3.32][f.id]):.63)
 if(f.scentTracking&&countyRareTracker(f))speed*=.86
 if(f.checking||f.returning){
  const turn=angleGap(heading,f.angle)
  speed*=Math.max(0,Math.cos(turn))
  heading=f.angle+turn*.65
 }
 let ox=f.p[0],oz=f.p[1]
 let vx=-Math.sin(heading),vz=-Math.cos(heading)
 // Step to an open shoulder when an ally is already taking the direct line.
 if((sees&&d>1.25)||f.returning){
  for(const h of g.foes){
   if(h===f||!h.hp)continue
   const a=h.p[0]-f.p[0],b=h.p[1]-f.p[1]
   const ahead=vx*a+vz*b,cross=vz*a-vx*b
   if(ahead<=0||ahead>1.24||Math.abs(cross)>.64)continue
   // A shared local side sends two head-on patrols to opposite sides of the door.
   const side=Math.abs(cross)<.025?(f.returning?1:f.id%2?1:-1):-Math.sign(cross)
   const slip=side*(.64-Math.abs(cross))*1.9,mag=Math.hypot(1,slip)
   const ax=(vx+vz*slip)/mag,az=(vz-vx*slip)/mag
   if(clear(f.p[0]+ax*.26,f.p[1]+az*.26)){vx=ax;vz=az}
   break
  }
 }
 moveBody(f,vx*speed,vz*speed)
 infectedStride(f,ox,oz,dt)
}

function infectedSightRange(f){
 const base=g.quiet?5.3:12.8
 const lamp=isCountySandbox()&&activeFlashlight()&&(g.night||g.free.cellarSession)
 const range=lamp?(g.quiet?8.4:15.2):base
 if(!isCountySandbox()||!f?.p||g.free.cellarSession||rainCoveredPoint(g.p)||rainCoveredPoint(f.p))return range
 return Math.max(1.5,range*outdoorVisibilityAt(g.free.minutes,!!lamp))
}

const ABSENT_INFECTED_BUILD="4020-1"
//# sourceMappingURL=../tools/toolchain/infected-ai-v1.js.map
