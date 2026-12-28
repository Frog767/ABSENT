'use strict'
// Original local walk, county route, known supply bearings and outing declarations.
function localWalkTarget(id=g?.free?.localWalk){
 if(!isCountySandbox()||typeof id!=='string')return null
 if(id==='service-cover')return {id,p:serviceCover.slice(),label:'Maintenance cover'}
 const m=id.match(/^(house|point)-(\d+)$/);if(!m)return null
 const n=Number(m[2])
 if(m[1]==='house'&&firHomes[n]){const h=firHomes[n];return {id,p:[-20,h.z+4.5*h.dir],label:h.name}}
 if(m[1]==='point'&&points[n]){const [x,z,label]=points[n];return {id,p:[x,z+(n<4?1:0)],label}}
 return null
}

// Identify a genuinely recorded shut home entrance only if a partial
// path ends at the outside of that exact physical threshold.
function localHomeApproachReason(id,end){
 if(!isCountySandbox()||id!=='point-0'||!end||!redPineDoorState()?.closed)return ''
 const [x,z]=redPineDoorPoint
 return Math.abs(end[0]-x)<1.5&&end[1]>=z-.05&&end[1]<z+1.8?'Shut diner entrance':''
}
// Only actors already within the actual local rendered view and direct
// line of sight are eligible. Never inspect hidden patrol records.
function localWalkThreats(){
 if(!isCountySandbox()||g.free.cellarSession)return []
 return (g.foes||[]).filter(f=>f.hp&&dist(f.p,g.p)<=11&&visible(f.p[0],f.p[1],.25)&&sight(g.p,f.p)).map(f=>f.p.slice())
}
function localWalkThreatEdge(x,z,u,v,avoid){
 // This three-metre fictional planning buffer is not a detection radius.
 // A survivor starting within one may leave, but not move closer.
 for(const p of avoid){
  const a=(x-p[0])**2+(z-p[1])**2,b=(u-p[0])**2+(v-p[1])**2
  const midpoint=((x+u)*.5-p[0])**2+((z+v)*.5-p[1])**2
  if(a>=9?(b<9||midpoint<9):(b<a-1e-7||midpoint<a-1e-7))return true
 }
 return false
}
function localWalkPlot(){
 const target=localWalkTarget()
 if(!target||g.free.cellarSession||g.pin!=null||g.free.bearing!=null||g.free.roomBearing!=null||g.free.supplyBearing)return null
 const destination=normalizedTownTarget(...target.p),cautious=g.free.localWalkCautious===true,threats=cautious?localWalkThreats():[],points=townRoute(...destination,true,threats),end=points.at(-1)
 let metres=dist(g.p,points[0]||g.p)
 for(let i=1;i<points.length;i++)metres+=dist(points[i-1],points[i])
 const partial=!end||dist(end,destination)>.8;return {target,points,metres,direct:dist(g.p,destination),partial,cautious,observed:threats.length,blockedReason:partial?localHomeApproachReason(target.id,end)||(cautious&&threats.length?'Visible danger or blocked access':''):''}
}

function pennyWaitingMapPlot(){
 if(!isCountySandbox()||g.free.cellarSession||!validPennyBearing())return null
 const p=g.free.supplyBearing.p.slice(),target={id:'penny:waiting',label:'Penny’s waiting place',p}
 const direct=dist(g.p,p),outside=p[0]<-27.8||p[0]>29.95||p[1]<-15||p[1]>15
 const points=outside?[]:countyLocalPath(p)
 const end=points.at(-1)
 let metres=dist(g.p,points[0]||g.p)
 for(let i=1;i<points.length;i++)metres+=dist(points[i-1],points[i])
 return {target,points,metres,direct,partial:!end||dist(end,p)>.8,penny:true,outside}
}

function normalizedTownTarget(x,z){
 for(const site of sites)if(dist(site,[x,z])<3.6){x=site[0];z=site[1]+1}
 return [x,z]
}

function clearLocalWalk(){
 if(isCountySandbox()){delete g.free.localWalk;delete g.free.localWalkCautious;path=[];localWalkGuide=null}
}

function rebuildLocalWalk(target){
 const destination=normalizedTownTarget(...target.p),cautious=g.free.localWalkCautious===true,threats=cautious?localWalkThreats():[]
 if(cautious&&Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5)townRoute(...destination,false,threats)
 else route(...target.p)
 const end=path.at(-1)
 localWalkGuide={owner:g,id:target.id,at:g.t,position:g.p.slice(),end:end?.slice()||g.p.slice(),cautious,observed:threats.length,
  partial:!end||dist(end,destination)>.8}
}

function localWalkPartialNotice(guide){
 if(!guide?.partial||path.length||dist(g.p,guide.end)>.72)return false
 if(!guide.approachNoted){guide.approachNoted=true;notice(localHomeApproachReason(guide.id,guide.end)&&redPineDoorNear()?'Shut diner entrance · Open it to continue':(guide.cautious&&guide.observed?'Cautious route stops here · Recheck surroundings':'Route stops here · Access may be blocked'))}
 return true
}

function updateLocalWalk(){
 const target=localWalkTarget()
 if(!target)return
 if(Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))>=51.5){clearLocalWalk();save();return}
 if(localWalkArrival())return
 const guide=localWalkGuide
 if(!guide||guide.owner!==g||guide.id!==target.id){rebuildLocalWalk(target);return}
 if(guide.cautious&&g.t-(guide.recheckAt??-100)>1.5){
  guide.recheckAt=g.t
  const threats=localWalkThreats(),near=threats.some(p=>path.slice(0,14).some(q=>dist(p,q)<3))
  if(near&&!guide.warned)notice('Visible danger across your guide · Recheck the map')
  guide.warned=near
 }
 // Consume missed dots when a real player crosses back onto the nearby route.
 // Keep the check bounded: a loop further along isn't a valid shortcut.
 let nearest=Infinity,passed=-1
 for(let i=0;i<Math.min(path.length,12);i++){
  const d=dist(g.p,path[i]);nearest=Math.min(nearest,d)
  if(d<.65)passed=i
 }
 if(passed>=0){path.splice(0,passed+1);localWalkPartialNotice(guide);return}
 if(localWalkPartialNotice(guide))return
 if(g.t-guide.at<1||dist(g.p,guide.position)<1.25)return
 if(path.length?nearest>1.25:dist(g.p,guide.end)>1.25)rebuildLocalWalk(target)
}

function restoreLocalWalk(){
 if(!isCountySandbox()||!g.free.localWalk)return
 const target=localWalkTarget()
 if(!target||g.free.cellarSession||Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))>=51.5||g.pin!=null||g.free.bearing!=null||g.free.roomBearing!=null||g.free.supplyBearing){clearLocalWalk();return}
 if(dist(g.p,normalizedTownTarget(...target.p))<.8){clearLocalWalk();return}
 rebuildLocalWalk(target)
}

function selectLocalWalk(id,x,z,label){
 if(isCountySandbox()){const target=localWalkTarget(id);if(!target)return map();g.pin=null;delete g.free.bearing;clearCountyBearing();clearSupplyBearing();if(g.free.localWalk!==id)delete g.free.localWalkCautious;g.free.localWalk=id;play();notice(target.label+(localWalkGuide?.partial?' · '+(localHomeApproachReason(target.id,localWalkGuide.end)||'Nearest reachable approach'):' · Follow the dotted line'));return}
 play();route(x,z);notice(label+' · Follow the dotted line')
}

function localWalkArrival(){
 const target=localWalkTarget()
 if(target&&dist(g.p,normalizedTownTarget(...target.p))<.8){clearLocalWalk();notice('Arrived · '+target.label);save();return true}return false
}

function route(x,z){if(dist(g.p,[x,z])>48&&!g.free){g.pin=0;return} [x,z]=normalizedTownTarget(x,z)
if(Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5)return townRoute(x,z)
let point=p=>p.map(n=>Math.round(n*2)/2),id=p=>p.join(),q=[point(g.p)],from=new Map([[id(q[0]),null]]),best=q[0]
for(let i=0;i<q.length;i++){let a=q[i];if(dist(a,[x,z])<dist(best,[x,z]))best=a;if(dist(best,[x,z])<.3)break
for(let [u,w] of [[.5,0],[0,.5],[-.5,0],[0,-.5]]){let b=[a[0]+u,a[1]+w];if(Math.abs(b[0])<52&&Math.abs(b[1])<52&&!from.has(id(b))&&clear(...b)){from.set(id(b),a);q.push(b)}}}
path=[];while(best){path.unshift(best);best=from.get(id(best))}}

function countyRoomEntrance(site){
 const r=countyRoomAt(site);return r?[r.x,r.front-1.2,'ENTRANCE']:null
}

function countyRoomBearing(){return isCountySandbox()&&countyRoomEntrance(g.free.roomBearing)||null}

function countyLocalPath(target,avoidKnown=true){
 const start=g.p.slice(),dx=target[0]-start[0],dz=target[1]-start[1]
 if(Math.hypot(dx,dz)>40)return []
 const site=here(start).site,patch=avoidKnown&&countyHazardStatus(site)==='glass'?countyDebrisPoint(site):null
 // Add a small clearance around the real noisy glass ellipse. The survivor
 // can step out of a patch they already occupy, never be trapped by a guide.
 const onGlass=p=>patch&&((p[0]-patch[0])/.95)**2+((p[1]-patch[1])/1.16)**2<=1

 const loX=Math.floor(Math.min(0,dx)*2)-8,hiX=Math.ceil(Math.max(0,dx)*2)+8
 const loZ=Math.floor(Math.min(0,dz)*2)-8,hiZ=Math.ceil(Math.max(0,dz)*2)+8
 const w=hiX-loX+1,h=hiZ-loZ+1,n=w*h,from=new Int32Array(n),queue=new Int32Array(n)
 from.fill(-2);const first=-loZ*w-loX;from[first]=-1;queue[0]=first
 const point=id=>[start[0]+(id%w+loX)*.5,start[1]+(Math.floor(id/w)+loZ)*.5]
 let tail=1,best=-1
 for(let head=0;head<tail;head++){
  const id=queue[head],a=point(id),u=id%w,v=Math.floor(id/w)
  if(dist(a,target)<.43){best=id;break}
  for(const [x,z] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
   if(x<0||x>=w||z<0||z>=h)continue
   const next=z*w+x;if(from[next]!==-2)continue
   const b=point(next)
   if(!clear(...b)||!clear((a[0]+b[0])*.5,(a[1]+b[1])*.5))continue
   if(!onGlass(a)&&(onGlass(b)||onGlass([(a[0]+b[0])*.5,(a[1]+b[1])*.5])))continue
   from[next]=id;queue[tail++]=next
  }
 }
 if(best<0)return []
 const steps=[];for(let id=best;id>=0;id=from[id])steps.unshift(point(id));return steps
}

function clearCountyBearing(){if(g?.free)delete g.free.roomBearing}

function markCountyRoom(site){
 const target=countyRoomEntrance(site);if(!isCountySandbox()||!target)return
 g.pin=null;delete g.free.bearing;clearSupplyBearing();g.free.roomBearing=site;play()
 if(here().site===site)path=countyLocalPath(target)
 notice(here().site===site?(path.length?'Entrance · Follow the dotted walk'+(countyHazardStatus(site)==='glass'?' · Avoids known glass':''):'Entrance · Compass only; access may be blocked'):'Building entrance marked')
}

function countyRoomBrief(site,back=county,backLabel='Back to county',access=()=>true){
 const r=countyRoomAt(site);if(!isCountySandbox()||!r||!access())return back()
 show('county','<small>'+districts[site][2]+' · County exploration</small><h2>'+r.name+'</h2><p>'+countyRoomRecord(site)+'</p><p>Recorded conditions reflect only what you explored. Supplies and danger not yet observed are unknown. The entrance waypoint is optional and does not track infected.</p>',[
  [backLabel,back],['Mark building entrance',()=>{if(access())markCountyRoom(site);else back()}],...(here().site!==site?[['Travel to district',()=>{if(access())travel(site,true);else back()}]]:[])])
}

// Current district amber crate is a visible world landmark, not a stock
// record. The district road arrival is distinct from the actual crate.
function currentCountyCrate(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const o=here();if(o.site<=0)return null
 return {site:o.site,key:o.key,p:crate(o),checked:!!g.found[o.key]}
}
function countyCrateBearing(){
 // Keep the unrequested discovery bearing off the active action space;
 // explicit compass, building and supply marks use their original paths.
 const q=currentCountyCrate();return q&&!atBox()&&!countyRoomInterior()&&!countyDoorFocus()&&!countyHatchFocus()&&!underPressure()?[...q.p,q.checked?'CRATE ✓':'CRATE']:null
}
function validCountyCrateBearing(w=g.free?.supplyBearing){
 const q=currentCountyCrate()
 return !!(w?.kind==='crate'&&q&&w.site===q.site&&w.key===q.key&&Array.isArray(w.p)&&w.p.length===2&&w.p.every(Number.isFinite)&&dist(w.p,q.p)>=1.1&&dist(w.p,q.p)<2.35)
}
function countyCrateSide(side){return ['East','South-east','South','South-west','West','North-west','North','North-east'][side]}
function countyCrateApproaches(q=currentCountyCrate()){
 if(!q||dist(g.p,q.p)>40)return []
 const routes=[]
 // A roadside contact shares the crate's vicinity. Prefer the free side,
 // otherwise the existing Talk action can mask Crate even inside its radius.
 // This is local interaction clearance, not a visitor or stock marker.
 const visitor=traveler(),june=meetJune()?.p,people=[visitor,june].filter(Boolean)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,p=[q.p[0]+1.65*Math.cos(a),q.p[1]+1.65*Math.sin(a)]
  if(!clear(...p)||dist(g.p,p)>40||people.some(person=>dist(person,p)<1.85))continue
  const steps=countyLocalPath(p)
  const sidePenalty=(visitor&&p[0]>q.p[0]+.05?1000:0)+(june&&p[0]<q.p[0]-.05?1000:0),score=steps.length+sidePenalty
  if(steps.length)routes.push({side:i,p,steps,score,distance:(steps.length-1)*.5})
 }
 return routes.sort((a,b)=>a.score-b.score||a.side-b.side)
}
function countyCrateApproach(q=currentCountyCrate()){
 const best=countyCrateApproaches(q)[0]
 return best?{p:best.p,steps:best.steps,score:best.score}:null
}
function countyCrateApproachMenu(site,key,back=county,backLabel='Back to county'){
 const owner=g,b=g.free,q=currentCountyCrate()
 if(!q||q.site!==site||q.key!==key||underPressure()||atBox())return back()
 const origin=g.p.slice(),started=b.minutes,routes=countyCrateApproaches(q)
 const same=()=>g===owner&&g.free===b&&b.minutes===started&&dist(g.p,origin)<.01&&!underPressure()&&!atBox()&&currentCountyCrate()?.site===site&&currentCountyCrate()?.key===key
 const rows=[[backLabel,back]]
 if(!routes.length)rows.push(['Mark local amber crate',()=>{if(same())markCountyCrate(site,key);else back()}])
 // Choose an actual geometric approach rather than a supposed safe one.
 // The original path search accounts for physical obstacles and known glass,
 // not infected positions. Every option keeps the same physical interaction.
 for(const route of routes)rows.push(['Mark '+countyCrateSide(route.side)+' approach · '+Math.ceil(route.distance)+' m'+(route===routes[0]?' · Default':''),()=>{
  if(!same())return back()
  const live=countyCrateApproaches(currentCountyCrate()).find(r=>r.side===route.side)
  if(!live||JSON.stringify(live)!==JSON.stringify(route))return countyCrateApproachMenu(site,key,back,backLabel)
  markCountyCrate(site,key,route.side)
 }])
 show('county','<small>'+safe(districts[site][2])+' · Local amber crate</small><h2>Choose crate approach</h2><p>'+(routes.length?'Choose a side around the actual crate. Distances use the original grid path, including known glass avoidance. The default is the original interaction approach.':'No local grid approach could be plotted from here. Approach within 40 m or use the compass.')+'</p><p>These are physical route estimates, not a danger map. Another approach may still contain infected or become blocked. No stock, remote collection, automatic movement or safe access is promised.</p>',rows)
}
function restoreCountyCrateBearing(){
 const w=g.free?.supplyBearing;if(w?.kind!=='crate')return
 if(!validCountyCrateBearing(w)||atBox()){clearSupplyBearing();return}
 if(dist(g.p,w.p)<40)path=countyLocalPath(w.p)
}
function markCountyCrate(site,key,side=null){
 const q=currentCountyCrate();if(!q||q.site!==site||q.key!==key||side!==null&&underPressure())return county()
 const route=side===null?countyCrateApproach(q):countyCrateApproaches(q).find(r=>r.side===side)
 if(side!==null&&!route)return countyCrateApproachMenu(site,key)
 g.pin=null;delete g.free.bearing;clearCountyBearing();clearSupplyBearing();clearLocalWalk()
 if(route)g.free.supplyBearing={id:'crate:'+site,kind:'crate',site,key,p:route.p.slice()}
 play();notice(route&&path.length?'Amber crate · Follow the dotted walk':'Amber crate · Compass only; safety unknown')
}
function supplyWaypoint(){
 const w=g.free?.supplyBearing
 if(w?.kind==='crate')return validCountyCrateBearing(w)?[...w.p,'CRATE']:null
 const p=w?.id==='vehicle'&&g.free.vehicle?.roadReady?vehiclePosition():w?.p
 return isCountySandbox()&&(!w||w.kind!=='penny'||validPennyBearing(w))&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)?[p[0],p[1],w?.kind==='shelter'?'SHELTER':w?.kind==='penny'?'PENNY':'SUPPLY']:null
}

function clearSupplyBearing(){if(g?.free)delete g.free.supplyBearing}

function markSupplyLocation(row){
 if(!isCountySandbox()||!row?.p)return
 const current=supplyLedgerRows().find(q=>q.id===row.id)
 if(!current?.p)return notice('Recorded supplies changed.')
 const p=current.p.slice();g.pin=null;delete g.free.bearing;clearCountyBearing();g.free.supplyBearing={id:current.id,p}
 play()
 if(dist(g.p,p)<40)path=countyLocalPath(p)
 notice(path.length?'Supply location marked · Follow dotted walk':'Supply location marked · Compass')
}

function countyWalkPlan(i,pace='normal',b=g.free){
 const def=countyWalkPaces[pace]||countyWalkPaces.normal,p=districts[i].slice(0,2),distance=dist(g.p,p),minutes=Math.ceil(distance/def.speed)
 const staminaCost=pace==='hurry'&&minutes>0?Math.min(35,Math.ceil(8+minutes*.55)):0
 const reason=underPressure()?'Break sight and get clear of pursuit':pace==='hurry'&&((g.stam||0)-staminaCost<10||(b.fatigue||0)>=85)?'Too exhausted to hurry':''
 return {i,pace:countyWalkPaces[pace]?pace:'normal',name:def.name,minutes,effort:def.effort,staminaCost,distance,reason,dogStatus:countyDogJourneyStatus()}
}

function countyWalkCommit(plan,room,owner,started,origin){
 if(g!==owner||!isCountySandbox()||g.free.cellarSession||g.free.minutes!==started||dist(g.p,origin)>.01)return travel(plan.i,room)
 const live=countyWalkPlan(plan.i,plan.pace)
 if(live.reason||live.minutes!==plan.minutes||live.effort!==plan.effort||live.staminaCost!==plan.staminaCost||live.dogStatus!==plan.dogStatus)return countyWalkMenu(plan.i,room,plan.pace)
 const [x,z,n]=districts[plan.i],dogComes=countyDogTravelReady()
 rememberPatrol();resetMotion();g.free.hold=null;advanceField(live.minutes,live.effort,false,true)
 if(live.staminaCost)g.stam=Math.max(0,g.stam-live.staminaCost)
 g.p=[x,z];cx=x;cz=z;stream();g.pin=null;delete g.free.bearing;clearCountyBearing();clearLocalWalk();g.grace=7;g.foes=null;g.noise=0
 countyDogArrive(x,z,dogComes);yaw=gaitAngle=facing=Math.PI
 if(live.pace!=='normal')fieldLog('Reached '+n+' after '+live.minutes+' min · '+live.name.toLowerCase()+'.')
 play();if(room)markCountyRoom(plan.i);else notice(n+' · Find the amber crate')
}

function countyWalkPaceMenu(i,room,pace){
 const rows=Object.keys(countyWalkPaces).map(key=>{
  const q=countyWalkPlan(i,key)
  return [q.name+' · '+q.minutes+' min'+(key===pace?' · Selected':'')+(q.reason?' · '+q.reason:''),key!==pace?()=>countyWalkMenu(i,room,key):null]
 })
 show('county','<small>County routes · On foot</small><h2>Choose walking pace</h2><p>Careful walking uses less effort but takes longer in the weather. Hurrying shortens travel and consumes more needs, fatigue and stamina. Normal preserves the original route pace. No vehicle moves.</p>',[['Back to route',()=>countyWalkMenu(i,room,pace)],...rows])
}

function countyWalkPrep(i,room,pace){
 if(!isCountySandbox()||g.free.cellarSession||underPressure())return travel(i,room)
 const b=g.free,owner=g,back=()=>countyWalkPrep(i,room,pace),valid=()=>g===owner&&g.free===b&&!underPressure()&&!b.cellarSession
 show('county','<small>County routes · Carried provisions</small><h2>Prepare to walk</h2><p>Actual hunger '+Math.round(g.hunger)+'% · thirst '+Math.round(g.thirst)+'%<br>Carried '+g.food+' tinned meals · '+g.water+' clean bottles</p><p>Use the same carried meal and drink actions as your pack, without starting travel. The route forecast recalculates when you return.</p>',[
  ['Back to route',()=>countyWalkMenu(i,room,pace)],['Eat one carried meal',g.food&&g.hunger>=1?()=>{
   if(!valid()||!g.food||g.hunger<1)return back();g.food--;trackIntake('tin');g.hunger=Math.max(0,g.hunger-65);save();back()
  }:null],['Drink one clean bottle',g.water&&g.thirst>=1?()=>{
   if(!valid()||!g.water||g.thirst<1)return back();g.water--;g.thirst=Math.max(0,g.thirst-65);save();back()
  }:null]])
}

function countyOutingQuote(i,pace='normal',stop=30){
 if(!isCountySandbox()||g.free.cellarSession||!Number.isInteger(i)||i<=0||i>=districts.length||!countyOutingStops.includes(stop))return null
 const b=g.free,out=countyWalkPlan(i,pace,b),normal=countyWalkPaces.normal,back=Math.ceil(dist(districts[i],districts[0])/normal.speed),minutes=out.minutes+stop+back,effortMinutes=out.minutes*out.effort+stop+back
 const need=(value,rate,t)=>Math.min(100,Math.max(0,value+t*rate))
 const outbound={hunger:need(g.hunger,hungerRate,out.minutes*out.effort),thirst:need(g.thirst,thirstRate,out.minutes*out.effort)}
 const final={hunger:need(g.hunger,hungerRate,effortMinutes),thirst:need(g.thirst,thirstRate,effortMinutes),fatigue:fatigueAfter(b.fatigue,effortMinutes)}
 return {i,pace:out.pace,name:out.name,out:out.minutes,stop,back,minutes,end:b.minutes+minutes,outbound,final,food:g.food,water:g.water,reason:out.reason,departure:fieldDepartureFacts(b)}
}

// Coldwater's original daily spring stock is untreated. The standard
// road-return estimate ends at Four Corners, before a local shelter walk
// and the original filter work. Show a conditional minimum after-road bound.
function countySpringReturnQuote(q,b=g.free){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||q?.i!==8)return null
 const day=1+Math.floor((b.minutes+q.out)/1440),taken=b.spring?.day===day?Math.max(0,Math.floor(Number(b.spring.taken)||0)):0
 const available=Math.max(0,3-taken),capacity=b.filter?filterLeft(b):0,raw=rawBottles().length
 const cleaning=b.filter&&capacity===0?30:0,treatment=b.filter?15+cleaning:null
 const rainDue=b.filter&&b.nextRain>b.minutes&&b.nextRain<=q.end+treatment
 const effort=countyWalkPaces[q.pace].effort*q.out+q.stop+q.back
 const after=treatment===null?null:{hunger:g.hunger+(effort+treatment)*hungerRate,thirst:g.thirst+(effort+treatment)*thirstRate}
 return {day,available,raw,filter:!!b.filter,capacity,rainDue,cleaning,treatment,after,minute:treatment===null?null:q.end+treatment}
}
function countySpringReturnMarkup(q){
 if(!q)return ''
 const hours=q.minute===null?'':'D'+(1+Math.floor(q.minute/1440))+' · '+clockLabel(q.minute),pct=n=>Math.min(100,Math.floor(n))+'%'
 return '<section class="field-report-card"><h3>Coldwater · Untreated spring</h3><div class="field-report-grid three">'+fieldReportMetric('Daily spring stock',q.available+'/3')+fieldReportMetric('Raw carried',q.raw)+fieldReportMetric('Filter now',q.filter?q.capacity+'/12':'Unbuilt')+'</div><p class="field-report-hint">Stock is conditional for projected arrival day '+q.day+'. These are untreated bottles, not clean water. Collection requires physical quiet access to the spring crate.</p>'+(!q.filter?'<p class="field-report-hint caution">No fitted Red Pine filter: this trip alone cannot make the raw bottles drinkable.</p>':'<p class="field-report-hint">If you collect a bottle and return to the actual diner, the original treatment takes 15 min'+(q.cleaning?' after the currently required 30 min clean':'')+'. Minimum road-plus-work time ends '+hours+'; the real local walks, combat and any additional cleaning are extra.</p><div class="field-report-row'+(q.after.thirst>=90||q.after.hunger>=94?' caution':'')+'"><strong>Before drinking · minimum estimate</strong><span>Hunger '+pct(q.after.hunger)+' · Thirst '+pct(q.after.thirst)+'</span></div><p class="field-report-hint'+(q.after.thirst>=90||q.after.hunger>=94?' caution':'')+'">'+(q.after.thirst>=100||q.after.hunger>=100?'A need reaches its maximum even before additional local walking. ':q.after.thirst>=90||q.after.hunger>=94?'Severe need is projected before treatment finishes. ':'')+(q.rainDue?'Scheduled rain may use filter capacity during this outing; reassess at the water station. ':'')+'No future bottle, safe return or clean water is assumed.</p>')+'</section>'
}
function countyOutingMenu(i,room,pace,stop=30){
 const q=countyOutingQuote(i,pace,stop)
 if(!q||underPressure())return travel(i,room)
 const pct=v=>Math.floor(v+1e-8)+'%',when='D'+(1+Math.floor(q.end/1440))+' · '+clockLabel(q.end),warn=q.final.thirst>=90||q.final.hunger>=94||q.final.fatigue>=85
 const owner=g,b=g.free,d=q.departure,kit=d?'<section class="field-report-card"><h3>Current condition and kit</h3><div class="field-report-grid three">'+fieldReportMetric('Health',d.health+'/3','',d.health<3)+fieldReportMetric('Dressings',d.dressings,'',!d.dressings)+fieldReportMetric('Pack',d.load+'/'+d.capacity,'',d.excess>0)+'</div><div class="field-report-row"><strong>Held tool</strong><span>'+safe(d.held?d.held.name+' · '+d.held.left+'/'+d.held.max:'None equipped')+'</span></div><p class="field-report-hint'+(d.bleeding||d.health<3||!d.dressings||d.excess?' caution':'')+'">'+safe(fieldDepartureHint(d))+'</p></section>':''
 const body='<div class="field-report-body"><section class="field-report-card"><h3>Time budget</h3><div class="field-report-grid three">'+fieldReportMetric('Outward',q.out,' min')+fieldReportMetric('On site',q.stop,' min')+fieldReportMetric('Return',q.back,' min')+'</div><div class="field-report-row"><strong>'+safe(when)+'</strong><span>'+q.minutes+' min total</span></div><p class="field-report-hint">Outward · '+safe(q.name)+'; return · Normal walk to Four Corners road arrival. The onward local walk to your shelter is additional.</p></section><section class="field-report-card"><h3>Body needs · No use of supplies</h3><div class="field-report-row"><strong>On arrival</strong><span>Hunger '+pct(q.outbound.hunger)+' · Thirst '+pct(q.outbound.thirst)+'</span></div><div class="field-report-grid three">'+fieldReportMetric('Return hunger',pct(q.final.hunger),'',q.final.hunger>=94)+fieldReportMetric('Return thirst',pct(q.final.thirst),'',q.final.thirst>=90)+fieldReportMetric('Return fatigue',pct(q.final.fatigue),'',q.final.fatigue>=85)+'</div><p class="field-report-hint'+(warn?' caution':'')+'">'+(warn?'Severe need or fatigue projected. Prepare provisions or shorten the outing.':'No severe hunger, thirst or fatigue projected in this estimate.')+' Carried: '+q.food+' meals · '+q.water+' clean bottles.</p></section>'+kit+countySpringReturnMarkup(countySpringReturnQuote(q,b))+'<section class="field-report-card"><p class="field-report-hint">Planning only. On-site time uses ordinary effort, not combat or sleep. No food or water is used, no loot is assumed, and no safety, weather, wound, stamina or return capability is promised. Nothing moves until you separately choose travel.</p></section></div>'
 show('pack',fieldReportHead('County routes · Leave a way back','Out and back',districts[i][2]+' → Four Corners')+body,[['Back to route',()=>countyWalkMenu(i,room,pace)],...countyOutingStops.map(n=>[(n===0?'No stop':n+' min on site')+(n===stop?' · Selected':''),n===stop?null:()=>countyOutingMenu(i,room,pace,n)]),['Prepare carried provisions',()=>countyWalkPrep(i,room,pace)],...(d&&!d.dressings?[['Review known dressings',()=>{if(g!==owner||g.free!==b||!isCountySandbox()||underPressure()||JSON.stringify(fieldDepartureFacts(b))!==JSON.stringify(d))return countyOutingMenu(i,room,pace,stop);panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('kits',()=>countyOutingMenu(i,room,pace,stop))}]]:[])],'',fieldReportLayout)
}

function countyWalkMenu(i,room=false,pace='normal'){
 if(!isCountySandbox()||g.free.cellarSession||underPressure())return travel(i,room)
 const owner=g,started=g.free.minutes,origin=g.p.slice(),q=countyWalkPlan(i,pace),n=districts[i][2]
 const body='Travel now · '+q.minutes+' min · '+q.name+'<br>'+timePreview(q.minutes,false,true,q.effort)+(q.staminaCost?'<br>Additional stamina cost '+q.staminaCost:'')+(q.reason?'<br>'+q.reason:'')+(q.dogStatus!=='none'?'<br><strong>'+countyDogJourneyLine(q.dogStatus)+'</strong>':'')+(countyHazardStatus(i)?'<br>Recorded local hazard'+countyHazardSummary(i)+'. Applies when walking in the actual district, not a new travel cost.':'')+'<br><br>Mark the route instead to walk it yourself.'
 talk('County routes',n,body,[[room?'Mark building entrance':'Mark on compass',()=>{if(room)return markCountyRoom(i);delete g.free.bearing;clearCountyBearing();clearSupplyBearing();g.pin=i;play()}],[countyDogJourneySeparated(q.dogStatus)?'Travel without Penny':'Travel now',!q.reason?()=>countyWalkCommit(q,room,owner,started,origin):null],['Choose walking pace · '+q.name,()=>countyWalkPaceMenu(i,room,pace)],['Prepare carried provisions',()=>countyWalkPrep(i,room,pace)],...(i>0?[['Review out-and-back budget',()=>countyOutingMenu(i,room,pace)]]:[]),['Cancel',county]])
}

// When real pursuit blocks long-distance travel, keep the normal guard.
 // An optional compass bearing uses only the already mapped district road
 // arrival point. It gives no enemy positions, safe corridor or free movement.
function countyBlockedRoad(){
 if(!isCountySandbox()||g.free.cellarSession||!underPressure())return null
 const site=here().site,point=districts[site]
 if(site<=0||!point)return null
 const distance=dist(g.p,point.slice(0,2))
 return distance>=4?{site,point:point.slice(0,2),name:point[2],distance:Math.ceil(distance)}:null
}
function countyBlockedTravel(i,room=false){
 const owner=g,b=g.free,f=countyBlockedRoad(),rows=[['Return',play],['Back to county map',county]]
 if(f)rows.splice(1,0,['Mark local road · '+f.distance+' m',()=>{
  if(g!==owner||g.free!==b)return
  const live=countyBlockedRoad()
  if(!live||live.site!==f.site||live.distance!==f.distance)return travel(i,room)
  clearLocalWalk();delete b.bearing;clearCountyBearing();clearSupplyBearing();g.pin=f.site;save();play()
  notice(f.name+' road marked · Compass only; route safety unknown')
 }])
 const state=countyPressureReadout(),reason=state?.kind==='pursuit'?'Break sight and get clear of pursuit before taking the road.'+(g.cool||g.evade?' Finish your current action first.':''):'Finish your current action and break contact if needed.'
 talk('County routes','No time to leave',reason+(f?'<br><br>The mapped '+safe(f.name)+' road is '+f.distance+' m away. You can mark it on the compass and move yourself. It does not guarantee safety or permit travel during pursuit.':'<br><br>Return to movement; a marked road is not safe while pursued.'),rows)
}

function travel(i,room=false){
 if(g.free?.cellarSession)return cellarMenu()
 if(g.free&&underPressure())
  return isCountySandbox()?countyBlockedTravel(i,room):talk('County routes','No time to leave','Break sight and get clear of pursuit before taking the road.',[['Return',play]])
 if(isCountySandbox())return countyWalkMenu(i,room)
 let [x,z,n]=districts[i],p=[x,z],d=dist(g.p,p)
 talk('County routes',n,g.free?'Travel now · '+Math.ceil(d/90)+' min<br>'+timePreview(Math.ceil(d/90),false,true)+'<br><br>Mark the route instead to walk it yourself.':'Mark a walking destination or skip '+Math.ceil(d/90)+' minutes of travel. You can return to Four Corners at any time.',[[room?'Mark building entrance':'Mark on compass',()=>{if(room)return markCountyRoom(i);if(g.free)delete g.free.bearing;clearCountyBearing();clearSupplyBearing();g.pin=i;play()}],['Travel now',()=>{
 if(isCountySandbox())rememberPatrol()
 resetMotion()
 if(g.free){g.free.hold=null;advanceField(Math.ceil(d/90),1,false,true)}
 else{g.t+=Math.ceil(d/90)*6;g.thirst=Math.min(100,g.thirst+d*.008)}
 g.p=p;cx=x;cz=z;stream();g.pin=null;if(g.free)delete g.free.bearing;clearCountyBearing();clearLocalWalk();g.grace=7;g.foes=null;g.noise=0
 if(g.dog)g.dog=[x+1,z];yaw=gaitAngle=facing=Math.PI;play();if(room)markCountyRoom(i);else notice(n+' · Find the amber crate')
 }],['Cancel',county]])
}

const ABSENT_ROUTE_BUILD="4370-1"
//# sourceMappingURL=../tools/toolchain/route-runtime-v1.js.map
