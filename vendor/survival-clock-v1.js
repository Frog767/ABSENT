'use strict'
// Original survival clock, need calculations and forecasts. Functions only.
function fatigueAfter(value,minutes,effort=1,resting=false,restRate=1){
 return Math.max(0,Math.min(100,(value||0)+minutes*(resting?-100/480*restRate:100/1440*effort)))
}

function strainLevel(n){return Number.isFinite(n)?Math.max(0,Math.min(100,n)):0}

function strainAfter(value,start,minutes,rate,severe,recover,gain,heal,resting=false){
 const low=rate>0?Math.max(0,Math.min(minutes,(recover-start)/rate)):start<recover?minutes:0
 const high=rate>0?Math.max(0,minutes-Math.max(0,(severe-start)/rate)):start>=severe?minutes:0
 return strainLevel(Math.max(0,strainLevel(value)-low*heal*(resting?2:1))+high*gain)
}

function previewNeedStrain(b,minutes,effort=1,resting=false,hunger=g.hunger,thirst=g.thirst){
 const prior=b.needStrain||{}
 return {water:strainAfter(prior.water,thirst,minutes,thirstRate*effort,90,70,.24,.12,resting),food:strainAfter(prior.food,hunger,minutes,hungerRate*effort,94,70,.13,.08,resting)}
}

function strainHint(b=g.free){
 if(!isCountySandbox())return ''
 const w=Math.round(strainLevel(b?.needStrain?.water)),f=Math.round(strainLevel(b?.needStrain?.food))
 return w||f?'Shortage strain · Fluids '+w+'% / Food '+f+'%':''
}

function wrapLeft(b,i,at=b.minutes){
 const until=b.bleedWrapUntil?.[i]
 return b.bleedOpen?.[i]===true&&Number.isFinite(until)?(until-at<1e-8?0:Math.min(fieldWrapDuration,until-at)):0
}

function openBleeding(b=g?.free,at=b?.minutes){
 if(!isCountySandbox()||!Array.isArray(b?.bleedOpen))return 0
 return b.bleedOpen.slice(0,Math.max(0,3-g.hp)).filter((v,i)=>v===true&&!wrapLeft(b,i,at)).length
}

function wrappedBleeding(b=g.free){
 if(!isCountySandbox()||!Array.isArray(b?.bleedOpen))return 0
 return b.bleedOpen.slice(0,Math.max(0,3-g.hp)).filter((v,i)=>v===true&&wrapLeft(b,i)>0).length
}

function bloodPressureAfter(value,open,minutes,effort=1,resting=false){
 const n=Math.max(0,Math.min(2,Math.floor(Number(open)||0))),m=Math.max(0,Number(minutes)||0)
 const rate=n?n*.22*(resting?.65:Math.max(1,Math.min(1.6,Number(effort)||1))):resting?-.28:-.10
 return strainLevel(strainLevel(value)+rate*m)
}

function bloodForecast(b,minutes,effort=1,resting=false){
 const start=b.minutes,end=start+Math.max(0,minutes),cuts=[end]
 for(let i=0;i<Math.max(0,3-g.hp);i++)if(wrapLeft(b,i)>0&&b.bleedWrapUntil[i]<end)cuts.push(b.bleedWrapUntil[i])
 let at=start,value=b.bloodLoss
 for(const cut of cuts.sort((a,c)=>a-c)){value=bloodPressureAfter(value,openBleeding(b,at),cut-at,effort,resting);at=cut}
 return value
}

function bloodHint(b=g.free){
 if(!isCountySandbox())return ''
 const n=openBleeding(b),wrapped=wrappedBleeding(b),loss=Math.round(strainLevel(b.bloodLoss)),wrap=wrapped?' · '+wrapped+' temporary wrap'+(wrapped===1?'':'s'):''
 return n?'Bleeding · '+n+' untreated wound'+(n===1?'':'s')+' · Blood-loss strain '+loss+'%'+wrap:wrapped?'Temporarily controlled · Blood-loss strain '+loss+'%'+wrap:loss?'Blood-loss recovery · '+loss+'%':''
}

// A per-save opt-in preference changes shortage consequences only. The
// original default is exact; injury, cold, hunger/ thirst rates, timing,
 // resource quantities and action costs retain their original rules.
function shortagePressureProfile(b=g?.free){
 return isCountySandbox()&&['standard','harsh','accessible'].includes(b?.shortagePressure)?b.shortagePressure:'standard'
}
function shortagePressureAdjustment(q,profile){
 if(profile!=='harsh'&&profile!=='accessible')return q
 const harsh={70:[60,.88],45:[35,.74],83:[76,.93],58:[45,.81],36:[25,.68]}
 const accessible={70:[82,.96],45:[60,.87],83:[90,.98],58:[70,.92],36:[50,.84]}
 const values=(profile==='harsh'?harsh:accessible)[q.cap]
 return values?{cap:values[0],pace:values[1],name:q.name}:q
}
function needLimits(hunger=g.hunger,thirst=g.thirst,strain=g.free?.needStrain,blood=g.free?.bloodLoss,cold=g.free?.coldStrain,pressure=shortagePressureProfile()){
 if(!g.free)return {cap:100,pace:1,name:''}
 const ordinaryBase=thirst>=95||hunger>=98?{cap:45,pace:.8,name:'Severely depleted'}:thirst>=85||hunger>=90?{cap:70,pace:.92,name:'Depleted'}:{cap:100,pace:1,name:''}
 if(!isCountySandbox())return ordinaryBase
 const base=shortagePressureAdjustment(ordinaryBase,pressure)
 const water=strainLevel(strain?.water),food=strainLevel(strain?.food),severity=Math.max(water,food)
 const persistent=shortagePressureAdjustment(severity>=80?{cap:36,pace:.76,name:'Severe shortage strain'}:severity>=50?{cap:58,pace:.86,name:water>=food?'Dehydration strain':'Hunger strain'}:severity>=20?{cap:83,pace:.96,name:'Recovering from shortage'}:{cap:100,pace:1,name:''},pressure)
 const loss=strainLevel(blood),wound=loss>=75?{cap:40,pace:.78,name:'Severe blood-loss strain'}:loss>=45?{cap:64,pace:.9,name:'Blood-loss strain'}:loss>=20?{cap:86,pace:.96,name:'Blood-loss recovery'}:{cap:100,pace:1,name:''}
 const chill=strainLevel(cold),thermal=chill>=75?{cap:60,pace:.88,name:'Severe cold strain'}:chill>=45?{cap:78,pace:.94,name:'Cold strain'}:chill>=20?{cap:90,pace:.98,name:'Cold recovery'}:{cap:100,pace:1,name:''}
 const strongest=[base,persistent,wound,thermal].reduce((a,b)=>a.cap<=b.cap?a:b)
 return {cap:strongest.cap,pace:Math.min(base.pace,persistent.pace,wound.pace,thermal.pace),name:strongest.name}
}

function conditionName(){return needLimits().name}

// Fictional acute field tension, not a clinical mental health measure.
// Only actually visible engaged threats or a real hit can raise it.
function fieldTension(b=g?.free){return isCountySandbox()?strainLevel(b?.tension):0}
function visibleFieldThreat(){
 return isCountySandbox()&&(g.foes||[]).some(f=>f.hp&&dist(f.p,g.p)<8&&(f.alert||f.wind||f.charge||f.visiblePlayer)&&sight(g.p,f.p))
}
function tensionAfter(value,minutes,threat=false,sheltered=false,resting=false){
 const rate=threat?1.3:sheltered?(resting?-.42:-.13):-.05
 return strainLevel(strainLevel(value)+Math.max(0,Number(minutes)||0)*rate)
}
function raiseFieldTension(amount){
 if(isCountySandbox())g.free.tension=strainLevel(fieldTension()+Math.max(0,amount||0))
}
function tensionRecoveryFactor(b=g?.free){
 const v=fieldTension(b);return v>=75?.78:v>=50?.90:1
}
function tensionHint(b=g.free){
 const v=fieldTension(b)
 return 'Field tension '+Math.round(v)+'% · '+(v>=75?'Shaken · Slower stamina recovery':v>=50?'On edge · Slower stamina recovery':v>=15?'Alert':'Calm')
}
function staminaRecoveryRate(){
 return (Math.max(g.hunger,g.thirst)>75?5:15)*(hurtPart('ribs')?.6:1)*(fever()?.5:1)*(kitWeather()?.83:1)*fatigueRecovery()*tensionRecoveryFactor()
}

function fatigueRecovery(){
 const value=g?.free?.fatigue||0
 return value>=90?.55:value>=70?.75:1
}

function routeWeatherWindow(start,duration){
 const end=start+Math.max(0,duration);let wetMinutes=0,heavyMinutes=0,lowVisibilityMinutes=0
 for(let t=start;t<end;){
  const slot=Math.floor(t/15),cut=Math.min(end,(slot+1)*15),mid=slot*15+7.5,dt=cut-t
  if(rainfall(mid)>.47)wetMinutes+=dt
  if(rainMaskAt(mid)>.3)heavyMinutes+=dt
  if(isCountySandbox()&&outdoorVisibilityAt(mid)<.82)lowVisibilityMinutes+=dt
  t=cut
 }
 return {wetMinutes,heavyMinutes,lowVisibilityMinutes}
}

function routeWeatherLine(start,duration){
 const w=routeWeatherWindow(start,duration)
 return '<br>Outdoor route · '+Math.round(w.wetMinutes)+' min wetting rain · '+Math.round(w.heavyMinutes)+' min heavier rain · '+Math.round(w.lowVisibilityMinutes)+' min lower visibility'
}

function weatherWindowRows(b=g.free){
 const cap=worn('Head')?.type==='hat',oilskin=!!worn('Torso')?.left
 return [30,60,120,180].map(delta=>{
  const end=b.minutes+delta,w=routeWeatherWindow(b.minutes,delta)
  return {delta,end,...w,wet:wetnessAfter(b.wetness,b.minutes,end,false,oilskin),cold:thermalAfter(b.coldStrain,b.wetness,b.minutes,end,false,cap,oilskin),insideWet:wetnessAfter(b.wetness,b.minutes,end,true,oilskin),insideCold:thermalAfter(b.coldStrain,b.wetness,b.minutes,end,true,cap,oilskin)}
 })
}

function weatherOutlookMenu(){
 if(!isCountySandbox())return nutritionMenu()
 const rows=weatherWindowRows(),body=rows.map(r=>'<section class="field-report-card forecast-card"><h3>'+r.delta+' min · '+clockLabel(r.end)+'</h3><div class="field-report-row"><strong>Wetting rain '+Math.round(r.wetMinutes)+' min</strong><span>Heavier rain '+Math.round(r.heavyMinutes)+' min</span></div><p class="field-report-hint">Lower outdoor visibility '+Math.round(r.lowVisibilityMinutes)+' min</p><div class="field-report-compare"><div><strong>Outside · clothes '+Math.round(r.wet)+'% wet</strong><span>Cold strain '+Math.round(r.cold)+'%</span></div><div><strong>Sheltered · clothes '+Math.round(r.insideWet)+'% wet</strong><span>Cold strain '+Math.round(r.insideCold)+'%</span></div></div></section>').join('')
 const layers=(worn('Head')?.type==='hat'?'Wool cap':'No wool cap')+' · '+(worn('Torso')?.left?'Working oilskin':'No working oilskin')
 show('pack',fieldReportHead('Blackwater · Next three hours','Weather window',layers)+'<div class="field-report-body forecast-body">'+body+'<section class="field-report-card"><details><summary>How the forecast works</summary><p>Fictional in-game conditions at existing quarter-hour intervals. Outdoor estimates assume continuous exposure; sheltered estimates assume normal shelter without extra heat. No time or supplies move when reading this. Actual future movement and changed clothing affect conditions.</p></details></section></div>',[['Back to weather',nutritionMenu],['Resume',play]],'',fieldReportLayout)
}

// Fictional companion needs run on the same saved world clock, even
// while the player is away. They never consume supplies automatically.
function countyDogNeeds(b=g?.free){
 return {hunger:strainLevel(b?.penny?.needs?.hunger),thirst:strainLevel(b?.penny?.needs?.thirst)}
}
function countyDogNeedsAfter(b,minutes){
 const n=countyDogNeeds(b),dt=Math.max(0,Number(minutes)||0)
 return {hunger:strainLevel(n.hunger+dt*.045),thirst:strainLevel(n.thirst+dt*.075)}
}
function countyDogPace(b=g.free){
 const n=countyDogNeeds(b),v=Math.max(n.hunger,n.thirst)
 return v>=80?3.4:v>=60?4.1:4.9
}
function timePreview(delta,resting=false,exposedRoute=false,effort=1,roadSheltered=false,restRate=1,dryRate=.45,extraTensionRecovery=0){
 const b=g.free,end=b.minutes+delta,h=end%1440
 const hunger=Math.min(100,Math.floor(g.hunger+delta*hungerRate*effort+1e-8))
 const thirst=Math.min(100,Math.floor(g.thirst+delta*thirstRate*effort+1e-8))
 const morning=Math.floor((b.minutes-480)/1440)<Math.floor((end-480)/1440)
 const risk=(b.dee&&morning?(b.dee.missed>=3?' · Dee may leave if breakfast is short':' · Dee breakfast due'):'')+(b.len&&morning?(b.len.missed>=3?' · Len may leave if breakfast is short':' · Resident breakfast due'):'')+(b.rhea&&morning&&(!b.rhea.arrives||b.rhea.arrives<=end)?' · Rhea breakfast due':'')+(b.noel&&morning&&(!b.noel.arrives||b.noel.arrives<=end)?(b.noel.missed>=3?' · Noel may leave if breakfast is short':' · Noel breakfast due'):'')+(b.inez&&morning&&(!b.inez.arrives||b.inez.arrives<=end)?(b.inez.missed>=3?' · Inez may leave if breakfast is short':' · Inez breakfast due'):'')+(b.bed?.portions&&b.bed.due<=end?' · Greens expire by then':'')+(b.rations?.enabled&&Math.floor((b.minutes-480)/1440)<Math.floor((end-480)/1440)?' · Shared breakfast due':'')
 const watchDue=b.security&&Math.floor((b.minutes-1320)/1440)<Math.floor((end-1320)/1440)
 const sheltered=roadSheltered||!exposedRoute&&weatherSheltered(),oilskin=!!worn('Torso')?.left,cap=worn('Head')?.type==='hat',wetness=wetnessAfter(b.wetness,b.minutes,end,sheltered,oilskin,dryRate)
 const predictedTension=isCountySandbox()?Math.max(0,tensionAfter(b.tension,delta,false,!exposedRoute&&weatherSheltered(),resting)-Math.max(0,Number(extraTensionRecovery)||0)):0
 const dog=isCountySandbox()&&b.penny?.joined?countyDogNeedsAfter(b,delta):null
 const comfort=exposedComfort(end,wetness,cap,oilskin),strain=isCountySandbox()?previewNeedStrain(b,delta,effort,resting):null,blood=isCountySandbox()?bloodForecast(b,delta,effort,resting):0,cold=isCountySandbox()?thermalAfter(b.coldStrain,b.wetness,b.minutes,end,sheltered,cap,oilskin,resting,dryRate,sheltered&&!roadSheltered&&!exposedRoute?shelterHeatUntil(b):0):0,limits=needLimits(hunger,thirst,strain,blood,cold)
 return 'Day '+(1+Math.floor(end/1440))+' · '+clockLabel(end)+(h<360||h>=1110?' · Night':'')+'<br>Hunger '+hunger+'% · Thirst '+thirst+'% · Fatigue '+Math.round(fatigueAfter(b.fatigue,delta,effort,resting,restRate))+'% · Clothing wetness '+Math.round(wetness)+'%'+(!sheltered?' · Air '+Math.round(comfort.temperature)+'°C'+(comfort.wind>.05?' · Wind cooling '+comfort.wind.toFixed(1)+'°':'')+(comfort.cold?' · Cold exposure':''):'')+(isCountySandbox()&&(b.coldStrain>0||cold>0)?'<br>Cold strain '+Math.round(cold)+'%':'')+(limits.name?' · '+limits.name+' · Max stamina '+limits.cap:'')+(isCountySandbox()&&(openBleeding(b)||wrappedBleeding(b)||blood>0)?'<br>Blood-loss strain '+Math.round(blood)+'%'+(openBleeding(b,end)?' · Untreated bleeding continues or resumes':' · Recovering'):'')+(isCountySandbox()&&fieldTension(b)>0?'<br>Field tension '+Math.round(predictedTension)+'% if uninterrupted':'')+(dog?'<br>Penny · Hunger '+Math.round(dog.hunger)+'% · Thirst '+Math.round(dog.thirst)+'% if not offered supplies':'')+risk+(watchDue?' · Perimeter night check due':'')+(isCountySandbox()&&exposedRoute&&!roadSheltered&&delta>=15?routeWeatherLine(b.minutes,delta):'')
}

function advanceField(minutes,effort=1,resting=false,exposedRoute=false,restRate=1,dryRate=.45){
 const b=g.free,end=b.minutes+minutes
 // Resolve the same events at the same times when asleep or travelling.
 // The midnight visitor hold still depends on the original step size.
 if(minutes>=1){b.hold=null;delete b.watch}
 while(b.minutes<end){
  const nextCheck=b.roundsOn||b.rations?.enabled||b.len||b.dee||b.rhea||b.noel||b.inez?(Math.floor((b.minutes-480)/1440)+1)*1440+480:Infinity
  const nextNight=b.security?(Math.floor((b.minutes-1320)/1440)+1)*1440+1320:Infinity
  const cuts=[end,nextCheck,nextNight,b.bed?.due>b.minutes?b.bed.due:Infinity,b.trip?.back>b.minutes?b.trip.back:Infinity,b.trip?.kind==='county-cache'&&!b.trip.picked&&b.trip.pickup>b.minutes?b.trip.pickup:Infinity,b.len?.arrives>b.minutes?b.len.arrives:Infinity,b.dee?.arrives>b.minutes?b.dee.arrives:Infinity,b.rhea?.arrives>b.minutes?b.rhea.arrives:Infinity,b.noel?.arrives>b.minutes?b.noel.arrives:Infinity,b.inez?.arrives>b.minutes?b.inez.arrives:Infinity,b.groundsTask?.finish>b.minutes?b.groundsTask.finish:Infinity,activeFlashlight()?b.minutes+flashlightCharge(activeFlashlight()):Infinity,b.nextRain>b.minutes?b.nextRain:Infinity]
  const cut=minutes>=1?ABSENTLib.fieldCut(cuts):Math.min(...cuts)
  fieldSlice(cut-b.minutes,effort,minutes<1,cut,resting,exposedRoute,restRate,dryRate)
  if(cut===nextCheck){
   if(!b.gardenTable&&b.bed?.tend&&b.helped&&!b.trip&&spareWorkStock(b,'scrap')&&b.bed.portions>=2)preserveCrop(true)
   shareBreakfast()
   residentMorning()
   deeWork()
   rheaWork()
   noelWork()
   inezWork()
   if(b.gardenTable&&b.bed?.tend&&b.helped&&!b.trip&&spareWorkStock(b,'scrap')&&b.bed.portions>=2)preserveCrop(true)
   morningRound()
   recordResourceHistory()
  }
  if(cut===nextNight)securityNight(exposedRoute||vehicleTransit||dist(g.p,[-8,-8])>38)
 }
 if(!minutes)fieldSlice(0,effort,false,end,resting,exposedRoute,restRate,dryRate)
}

function fieldSlice(minutes,effort,walkingTime,end,resting=false,exposedRoute=false,restRate=1,dryRate=.45){
 const b=g.free,s=b.store,bloodNext=isCountySandbox()&&minutes>0&&(openBleeding(b)||wrappedBleeding(b)||b.bloodLoss>0)?bloodForecast(b,minutes,effort,resting):null
 // A visible encounter stays put through midnight. Walking out of the
 // district, sleeping or taking a county route releases the old shift.
 if(b.hold&&(minutes>=1||here().site!==b.hold.site))b.hold=null
 if(walkingTime&&b.minutes%1440+minutes>=1440){
  const i=here().site
  if(i>=0)b.hold={site:i,present:visiting(i)}
 }
 if(minutes>0){
  const sheltered=!exposedRoute&&weatherSheltered(),oilskin=!!worn('Torso')?.left,cap=worn('Head')?.type==='hat'
  if(isCountySandbox()){
   const threat=walkingTime&&!resting&&!exposedRoute&&visibleFieldThreat()
   if(threat||fieldTension(b)>0)b.tension=tensionAfter(b.tension,minutes,threat,sheltered,resting)
  }
  if(isCountySandbox())b.coldStrain=thermalAfter(b.coldStrain,b.wetness,b.minutes,end,sheltered,cap,oilskin,resting,dryRate,sheltered?shelterHeatUntil(b):0)
  b.wetness=wetnessAfter(b.wetness,b.minutes,end,sheltered,oilskin,dryRate)
  countyMudStep(b,minutes,effort,walkingTime,resting,exposedRoute)
 }
 if(minutes>0&&isCountySandbox()&&b.penny?.joined)b.penny.needs=countyDogNeedsAfter(b,minutes)
 if(minutes>0&&b.coldReserve)coldStorageStep(b,b.minutes,end)
 if(minutes>0&&b.cellarShelf)cellarShelfStep(b,b.minutes,end)
 b.minutes=end;kitTime(minutes);flashlightStep(b,minutes);if(minutes>0&&b.countyContacts)countyPromiseTick(b);if(minutes>0&&b.groundsTask)groundDutyStep(b,end)
 const boots=worn('Feet'),weatherEffort=!resting&&!b.cellarSession&&!firInside(g.p)&&!countyWeatherCovered()&&nearby()<0&&boots?.type==='rubberBoots'&&boots.left>0&&rainfall(b.minutes)>.6?effort*.84:effort
 b.fatigue=fatigueAfter(b.fatigue,minutes,weatherEffort,resting,restRate)
 if(b.len?.arrives&&b.minutes>=b.len.arrives){
  delete b.len.arrives
  fieldLog('Len reached Red Pine and took the spare bed.')
 }
 if(b.dee?.arrives&&b.minutes>=b.dee.arrives){delete b.dee.arrives;fieldLog('Dee reached Red Pine and took the fitted cot.')}
 if(b.rhea?.arrives&&b.minutes>=b.rhea.arrives){delete b.rhea.arrives;fieldLog('Rhea reached the old clinic.')}
 if(b.noel?.arrives&&b.minutes>=b.noel.arrives){delete b.noel.arrives;fieldLog('Noel reached the Blackwater garage.')}
 if(b.inez?.arrives&&b.minutes>=b.inez.arrives){delete b.inez.arrives;fieldLog('Inez reached the Red Pine pantry.')}
 const h=b.minutes%1440
 g.night=h<360||h>=1110
 if(isCountySandbox()&&minutes>0){b.needStrain=previewNeedStrain(b,minutes,effort,resting);if(bloodNext!==null)b.bloodLoss=bloodNext}
 g.thirst=Math.min(100,g.thirst+minutes*thirstRate*effort)
 g.hunger=Math.min(100,g.hunger+minutes*hungerRate*effort)
 g.stam=Math.min(g.stam,needLimits().cap)
 if(b.bed?.due&&b.minutes>=b.bed.due)growBed()
 if(b.minutes>=b.nextRain){
  if(isCountySandbox())for(const h of firHomes){const s=firState(h);if(s?.water&&houseWaterCount(s)<houseWaterCap){s.water.count=houseWaterCount(s)+1;houseWaterChanged(h,s);fieldLog(h.name+' · One untreated rain portion collected.')}}
  if(isCountySandbox())collectCountyRain(b)
  if(b.gardenWater?.bucket)b.gardenWater.caught=Math.min(2,(b.gardenWater.caught||0)+1)
  if(b.bed?.crop&&!b.bed.due)wetBed(true)
  b.nextRain+=1440
  if(b.filter){
   const total=rainCatchRate(b),n=Math.min(total,filterLeft(b));b.filterUsed=(b.filterUsed||0)+n;s.water+=n
   const saved=isCountySandbox()&&b.rainReserve?Math.min(total-n,rainReserveCap-rainReserveCount(b)):0
   if(saved){b.rainReserve.count=rainReserveCount(b)+saved;fieldLog('Rain reserve captured '+saved+' untreated portion'+(saved===1?'':'s')+' that could not pass the filter.')}
   fieldLog(n===3?'Rain filled three bottles at the expanded catchment.':n===2?'Rain filled two bottles at the diner.':n===1?'Rain filled one bottle before the filter clogged.':saved?'The clogged filter produced no clean water.':'Rain ran off the clogged filter. No clean water collected.')
  }
 }
 if(b.trip?.kind==='county-cache'&&!b.trip.picked&&b.minutes>=b.trip.pickup){
  if(b.trip.source==='town-fitting')townFittingCourierPickup(b.trip,b)
  else{
  const t=b.trip,stock=t.source==='wreck'?b.wreckTrunks?.[t.site]?.stock:t.source==='town'&&t.site===0?townCourierStock(t.town,b):b.countyInteriors?.[t.site]?.[t.fixture]
  const blocked=t.source==='town'&&(t.site!==0||!townCourierAccess(t.town,b)),danger=t.calm>b.minutes||blocked
  const amount=danger?0:Math.max(0,Math.min(t.requested,Math.floor(Number(stock?.[t.item])||0)))
  if(amount&&stock){stock[t.item]-=amount;if(t.source!=='wreck'&&t.source!=='town')refreshCountyRoom(t.site)}
  t.n=amount;t.picked=true
  fieldLog(blocked?'June could not enter '+routeName(t)+'.':danger?'June avoided a dangerous collection at '+routeName(t)+'.':'June collected '+amount+' × '+goods[t.item].toLowerCase()+(t.source==='town'?' from the recorded town cupboard.':' from the recorded cache.'))
  }
 }
 if(b.trip?.kind==='mixed-supply'&&b.minutes>=b.trip.back){
  const t=b.trip
  if(isCountySandbox()&&validMixedSupply(t)){
   const available=countyFoodRouteLeft(b),food=Math.min(1,available),water=1
   b.juneFoodReserve=Math.max(0,available-food);s.food+=food;s.water+=water
   b.note='I made both stops. '+food+' meal'+(food===1?'':'s')+' and one clean bottle are in the shared locker.'
   fieldLog('June returned from two stops with '+food+' sealed meal'+(food===1?'':'s')+' and one clean bottle.')
   b.juneLastReturn={at:t.back,item:'food',n:food,mixed:true,water}
  }
  b.trip=null
 }
 if(b.trip&&b.minutes>=b.trip.back){
  const t=b.trip,item=t.source==='town-fitting'?'scrap':t.item
  const cache=t.kind==='county-cache',lit=!cache&&porchOn(b,t.back)
  const medicalLimited=isCountySandbox()&&t.medicalRoute===true&&item==='kits',foodLimited=isCountySandbox()&&t.foodRoute===true&&item==='food'
  const available=medicalLimited?countyMedicalRouteLeft(b):foodLimited?countyFoodRouteLeft(b):Infinity
  const n=t.source==='town-fitting'?(t.picked&&t.n===1&&t.toolUsed===true&&b.garageFittingsSalvaged===true?1:0):Math.min(t.n+(lit?1:0),available)
  if(medicalLimited)b.juneMedicalReserve=Math.max(0,available-n)
  if(foodLimited)b.juneFoodReserve=Math.max(0,available-n)
  if(lit&&n>t.n)fieldLog('The porch light helped June bring back an extra '+goods[item].toLowerCase()+'.')
  s[item]+=n
  b.note=n?'I left '+n+' × '+goods[item].toLowerCase()+' in the locker. Check the bottom shelf.':'I came back empty. The cache was unavailable.'
  fieldLog('June returned with '+n+' × '+goods[item].toLowerCase()+'.')
  if(isCountySandbox())b.juneLastReturn={at:t.back,item,n}
  if(cache&&isCountySandbox()){if(t.source==='town-fitting')townFittingCourierReturn(t,b);recordCollection(b,t,n)}
  b.trip=null
 }
}

// Original environmental exposure declarations, consolidated without behavior changes.
function countyWindAt(minutes){
 const t=Number.isFinite(minutes)?Math.max(0,minutes):0
 const angle=.80+t*.00043+1.15*Math.sin(t*.0017)+.42*Math.sin(t*.0059)
 const strength=clamp01(.16+.62*seasonalRain(t)+.14*(1+Math.sin(t*.011))/2)
 return {x:Math.sin(angle),z:-Math.cos(angle),strength}
}

function countyWindText(b=g?.free){
 if(!isCountySandbox()||!b)return ''
 const wind=countyWindAt(b.minutes),dir=['N','NE','E','SE','S','SW','W','NW'][Math.round(Math.atan2(wind.x,-wind.z)*4/Math.PI+8)%8]
 return 'Wind toward '+dir+' · '+(wind.strength>.66?'Strong':wind.strength>.36?'Moderate':'Light')
}

function rainCoveredPoint(p){
 return !!(g.free.cellarSession||firInside(p)||countyWeatherCovered(p)||sites.some(([x,z])=>Math.abs(p[0]-x)<2.84&&Math.abs(p[1]-z)<2.84))
}

function rainMaskAt(minutes){return isCountySandbox()?Math.max(0,Math.min(1,(seasonalRain(minutes)-.48)/.30)):0}

// The original natural-ground verge profile is shared by footing and hearing.
function countyNaturalGround(p=g?.p){
 if(!isCountySandbox()||!p||g.free.cellarSession)return 0
 const i=Math.round(p[0]/64),j=Math.round(p[1]/64),town=i===0&&j===0,edgeX=town?3.8:i%4===0?3:1.45,edgeZ=town?3.8:j%4===0?3:1.45
 const exposed=clamp01(Math.min(Math.abs(p[0]-i*64)-edgeX,Math.abs(p[1]-j*64)-edgeZ)/.9)
 return exposed&&!rainCoveredPoint(p)?exposed:0
}
function softGroundFooting(p=g?.p,minutes=g?.free?.minutes){
 if(!Number.isFinite(minutes))return 0
 const exposed=countyNaturalGround(p)
 if(!exposed)return 0
 const wet=clamp01((groundMoisture(minutes)-.35)/.65)
 if(!wet)return 0
 const boots=worn('Feet'),protectedFooting=boots?.type==='rubberBoots'&&boots.left>0
 return exposed*wet*(protectedFooting?.45:1)
}
function countyMovementSurfaceFactor(p=g?.p,minutes=g?.free?.minutes){
 if(!Number.isFinite(minutes))return 1
 const exposed=countyNaturalGround(p)
 if(!exposed||countyDebrisAt(p))return 1
 const moisture=groundMoisture(minutes),factor=.84+.32*clamp01((moisture-.20)/.65)
 return 1+exposed*(factor-1)
}
function fieldSurfaceSoundHint(){
 const factor=countyMovementSurfaceFactor()
 return factor<.94?'Drier natural ground · quieter footfalls':factor>1.06?'Wet natural ground · louder footfalls':''
}

function footingPaceFactor(sprint=running()){return 1-softGroundFooting()*(sprint?.14:.075)}

function sprintDrainRate(){return (g.free&&heavy()?25:15)*(1+.20*softGroundFooting())}

function footingText(){const n=softGroundFooting();return n>.03?'Soft wet ground · walking '+Math.round(n*7.5)+'% slower · sprint '+Math.round(n*14)+'% slower, +'+Math.round(n*20)+'% stamina'+(worn('Feet')?.type==='rubberBoots'&&worn('Feet').left>0?' · Intact boots help':''):''}

function wetSurfaceStep(p,minutes){
 if(!isCountySandbox())return rainfall(minutes)>.35&&!sites.some(([x,z])=>Math.abs(p[0]-x)<2.84&&Math.abs(p[1]-z)<2.84)
 if(rainCoveredPoint(p))return false
 return groundMoisture(minutes)>.35
}

function weatherSheltered(){return !!(vehicleTransit||g.free?.cellarSession||firInside(g.p)||countyWeatherCovered()||sites.some(([x,z])=>Math.abs(x-g.p[0])<2.84&&Math.abs(z-g.p[1])<2.84))}

function clothingWetness(b=g?.free){return Number.isFinite(b?.wetness)?Math.max(0,Math.min(100,b.wetness)):0}

function outdoorWetRate(at,oilskin){
 const rain=rainfall(at)
 return rain>.47?(oilskin?.08:.42)*(rain-.35)/.65:-.15
}

function wetnessAfter(value,start,end,sheltered,oilskin,dryRate=.45){
 let wet=Number.isFinite(value)?Math.max(0,Math.min(100,value)):0
 if(sheltered)return Math.max(0,wet-(end-start)*dryRate)
 for(let t=start;t<end;){const slot=Math.floor(t/15),cut=Math.min(end,(slot+1)*15)
  const rate=outdoorWetRate(slot*15+7.5,oilskin)
  wet=Math.max(0,Math.min(100,wet+(cut-t)*rate));t=cut
 }
 return wet
}

function countyWindCooling(at,oilskin=false){
 return isCountySandbox()?Math.min(1.8,Math.max(0,(countyWindAt(at).strength-.45)/.35)*1.8)*(oilskin?.45:1):0
}

function exposedComfort(at,wetness,cap,oilskin){
 const temperature=climateProfile(at).temperature,wind=countyWindCooling(Math.floor(at/15)*15+7.5,oilskin)
 const feel=temperature-Math.max(0,Math.min(100,wetness||0))*.045+(cap?3:0)+(oilskin?1:0)-wind
 return {temperature,feel,cold:feel<6,wind}
}

function thermalAfter(value,wet,start,end,sheltered,cap,oilskin,resting=false,dryRate=.45,heatUntil=0){
 let strain=strainLevel(value),w=strainLevel(wet)
 if(sheltered){const ordinary=dryRate>.45?.36:resting?.28:.20,heated=Math.max(0,Math.min(end,heatUntil)-start);return strainLevel(strain-heated*.36-(end-start-heated)*ordinary)}
 const change=(minutes,cold)=>{if(minutes>0)strain=strainLevel(strain+minutes*(cold?.12:-.10))}
 for(let t=start;t<end;){
  const slot=Math.floor(t/15),cut=Math.min(end,(slot+1)*15),dt=cut-t,mid=slot*15+7.5,rate=outdoorWetRate(mid,oilskin)
  const threshold=(climateProfile(mid).temperature+(cap?3:0)+(oilskin?1:0)-countyWindCooling(mid,oilskin)-6)/.045
  if(threshold<0)change(dt,true)
  else if(threshold>=100)change(dt,false)
  else if(rate>0){const warm=Math.max(0,Math.min(dt,(threshold-w)/rate));change(warm,false);change(dt-warm,true)}
  else if(rate<0){const cold=Math.max(0,Math.min(dt,(w-threshold)/(-rate)));change(cold,true);change(dt-cold,false)}
  else change(dt,w>threshold)
  w=strainLevel(w+rate*dt);t=cut
 }
 return strain
}

function shelterHeatUntil(b=g.free,p=g.p){
 if(!isCountySandbox()||b.cellarSession)return 0
 const r=countyRoomInterior(p);if(r&&countyStoveSecure(r,b)&&countyStoveLeft(r,b)>0)return Number(b.countyStoves[r.site].until)
 const h=firInside(p),s=h&&b.fir?.[h.id],until=Number(s?.stove?.until)||0
 return s&&!s.door&&!s.window&&until>b.minutes?until:0
}

function shelterHeatMinutes(b=g.free){return Math.max(0,shelterHeatUntil(b)-b.minutes)}

function coldStrainHint(b=g.free){const n=Math.round(strainLevel(b.coldStrain));return isCountySandbox()&&n?'Cold strain · '+n+'%':''}

function kitWeather(){
 if(!g?.free||!g.free.kit)return ''
 if(clothingWetness()>=60)return 'Soaked'
 if(weatherSheltered())return ''
 if(exposedComfort(g.free.minutes,clothingWetness(),worn('Head')?.type==='hat',!!worn('Torso')?.left).cold)return 'Cold'
 if(rainfall(g.free.minutes)>.47&&!worn('Torso')?.left)return 'Exposed to rain'
 return ''
}

function outdoorVisibilityAt(minutes,lit=false){
 if(!Number.isFinite(minutes))return 1
 const dusk=fieldDusk(minutes),storm=rainMaskAt(minutes)
 return (lit?1:1-.28*dusk)*(1-.20*storm)
}

// Read-only resource outlooks share the original world clock and storage.
// Read-only view of the same captured rain quote and scheduled event used
// by the actual world clock. Remote inspection does not purify or transfer.
function countyWaterOutlook(b=g.free){
 const q=rainReserveQuote(b)
 return {...q,at:b.nextRain,remaining:filterLeft(b),locker:Math.max(0,Number(b.store?.water)||0),reserve:b.rainReserve?rainReserveCount(b):null}
}
function waterOutlookMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox()||!g.free?.filter)return back()
 const owner=g,b=g.free,q=countyWaterOutlook(b),at=Number.isFinite(q.at)?'D'+(1+Math.floor(q.at/1440))+' · '+clockLabel(q.at%1440):'Not scheduled'
 const here=()=>g===owner&&g.free===b&&!b.cellarSession&&restockAccess(b)&&b.filter
 show('rounds','<small>Red Pine · Renewable water</small><h2>Water outlook</h2><div class="base-summary"><div><small>Next rain</small><strong>'+at+'</strong></div><div><small>Clean bottles</small><strong>'+q.clean+'</strong></div><div><small>Raw reserve capture</small><strong>'+q.raw+'</strong></div><div><small>Lost to runoff</small><strong>'+q.lost+'</strong></div></div><p>Filter · '+q.remaining+' / '+filterCapacity+' portions before cleaning.<br>Shared locker · '+q.locker+' clean bottles.<br>Untreated rain reserve · '+(q.reserve===null?'Not fitted':q.reserve+' / '+rainReserveCap)+'</p><p>Current stock and capacity only. At the scheduled rain, the real collector uses its remaining capacity; treatment, cleaning, upgrades or other withdrawals can change this result.</p>'+(here()?'<p>At Red Pine · Water work is available.</p>':'<p>Return to a quiet Red Pine diner to work on the collector.</p>'),[[backLabel,back],['Three-breakfast water outlook',()=>countyWaterBudgetMenu(()=>waterOutlookMenu(back,backLabel),'Back to water outlook')],...(fieldRainExpansionFacts(b)?[['Review catchment materials',()=>fieldRainExpansionMenu(()=>waterOutlookMenu(back,backLabel),'Back to water outlook')]]:[]),['Open water station',here()?()=>{if(here())waterStation();else waterOutlookMenu(back,backLabel)}:null]])
}

// Compare three scheduled breakfast cuts using only the existing clean
 // water, rain filter and current/arriving roster. No future work, field
 // trips or departures are assumed. Optional cleaning resolves the real
 // 30-minute action: any rain during that action uses the old capacity.
function countyWaterBudget(b=g.free,clean=false){
 const now=b.minutes
 if(!Number.isFinite(now)||!Number.isFinite(b.nextRain)||b.nextRain<=now)return null
 const first=(Math.floor((now-480)/1440)+1)*1440+480,rate=b.filter?rainCatchRate(b):0
 let water=Math.max(0,Math.floor(Number(b.store?.water)||0)),left=b.filter?filterLeft(b):0,rain=b.nextRain,cleanAt=clean&&b.filter?now+30:Infinity
 const rows=[]
 for(let i=0;i<3;i++){
  const at=first+i*1440
  let collected=0,rains=0
  while(rain<=at){
   if(cleanAt<rain){left=filterCapacity;cleanAt=Infinity}
   const n=Math.min(rate,left);water+=n;left-=n;collected+=n;rains++
   if(cleanAt===rain){left=filterCapacity;cleanAt=Infinity}
   rain+=1440
  }
  if(cleanAt<=at){left=filterCapacity;cleanAt=Infinity}
  const demand=tableOrder(b,at).length,before=water,served=Math.min(water,demand)
  water-=served;rows.push({at,rains,collected,demand,before,after:water,shortage:demand-served,left})
 }
 return {start:Math.max(0,Math.floor(Number(b.store?.water)||0)),rate,rows,clean:!!(clean&&b.filter),firstShort:rows.find(r=>r.shortage)?.at??null}
}
function countyWaterBudgetMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox())return back()
 const owner=g,b=g.free,q=countyWaterBudget(b),compare=b.filter&&filterLeft(b)<filterCapacity?countyWaterBudget(b,true):null
 const when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440),here=()=>g===owner&&g.free===b&&restockAccess(b)&&b.filter
 const cards=q?q.rows.map((r,i)=>{
  const other=compare?.rows[i]
  return '<section class="field-report-card"><h3>'+when(r.at)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Rain collected',r.collected)+fieldReportMetric('Breakfast demand',r.demand)+fieldReportMetric('Before breakfast',r.before)+'</div><div class="field-report-row'+(r.shortage?' caution':'')+'"><strong>After breakfast · '+r.after+' clean</strong><span>'+r.shortage+' missing</span></div><p class="field-report-hint">Filter uses remaining · '+r.left+(other?'<br>If cleaned now · '+other.after+' clean left, '+other.shortage+' missing, '+other.left+' filter uses remaining':'')+'</p></section>'
 }).join(''):'<section class="field-report-card"><p>The stored rain date is not reliable enough for a projection.</p></section>'
 const summary=q?'<section class="field-report-card"><h3>Starting snapshot</h3><div class="field-report-row"><strong>'+q.start+' clean in locker</strong><span>'+q.rate+' possible per rain</span></div><p class="field-report-hint">'+(q.firstShort?'First projected shortage · '+when(q.firstShort):'Current stock and scheduled rain cover these three breakfasts.')+'</p>'+(compare?'<p class="field-report-hint">Comparison: clean once now (30 game minutes). Rain during that time still uses the old filter.</p>':'')+'</section>':''
 const notes='<section class="field-report-card"><h3>What this assumes</h3><p class="field-report-hint">Current residents and already scheduled arrivals stay in the community. Only actual scheduled rain and breakfasts are counted. No personal withdrawals, optional work, new supplies, June returns, raw reserve treatment or future departures are assumed. This is a conditional planning view; nothing is spent or reserved.</p></section>'
 show('pack',fieldReportHead('Red Pine · Shared clean water','Three-breakfast water outlook','Next three scheduled morning tables')+'<div class="field-report-body">'+summary+cards+notes+'</div>',[[backLabel,back],['Open water station',here()?()=>{if(here())waterStation();else countyWaterBudgetMenu(back,backLabel)}:null],['Resume',play]],'',fieldReportLayout)
}

// Consume only the virtual copy of individual shared portions in the same
 // earliest-expiry ordering as breakfastFood. Future heat is not invented:
 // coldUntil uses only the already scheduled current generator duration.
function countyFoodBudget(b=g.free){
 const now=b.minutes,k=b.kit,first=(Math.floor((now-480)/1440)+1)*1440+480
 if(!Number.isFinite(now)||!k?.items)return null
 const ids=Object.keys(k.items),items=ids.filter(id=>k.items[id].place===freshShelf&&shareableFood(k.items[id].type)).concat(b.coldReserve?.shared?ids.filter(id=>k.items[id].place===coldShelf&&shareableFood(k.items[id].type)):[])
 const until=(id,at)=>{const o=k.items[id];return o.place===coldShelf?coldUntil(o,b,now,at):o.until}
 let available=items.slice(),tins=Math.max(0,Math.floor(Number(b.store?.food)||0)),garden=b.gardenTable&&b.bed?.portions>0&&b.bed.due>now?b.bed.portions:0
 const start=tins,startGarden=garden,rows=[]
 for(let j=0;j<3;j++){
  const at=first+j*1440,before=available.length
  available=items.filter(id=>available.includes(id)&&until(id,at)>at).sort((a,c)=>until(a,at)-until(c,at))
  const expired=before-available.length
  if(garden&&b.bed.due<=at)garden=0
  const demand=tableOrder(b,at).length,opened=tins
  let shelfMeals=0,gardenMeals=0,shortage=0
  for(let i=0;i<demand;i++){
   const whole=available.find(id=>wholeMealFoods.includes(k.items[id].type)),small=available.filter(id=>smallMealFoods.includes(k.items[id].type)).slice(0,2)
   const use=whole&&(small.length<2||until(whole,at)<=until(small[0],at))?[whole]:small.length===2?small:[]
   if(use.length){available=available.filter(id=>!use.includes(id));shelfMeals++}
   else if(garden>=2){garden-=2;gardenMeals++}
   else if(tins>0)tins--
   else shortage++
  }
  const remainingFresh=available.filter(id=>wholeMealFoods.includes(k.items[id].type)).length+Math.floor(available.filter(id=>smallMealFoods.includes(k.items[id].type)).length/2)
  rows.push({at,demand,shelfMeals,gardenMeals,tinsUsed:opened-tins,shortage,tins,remainingFresh,garden,expired})
 }
 return {start,startGarden,rows,firstShort:rows.find(r=>r.shortage)?.at??null}
}
function countyFoodBudgetMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox())return back()
 const owner=g,b=g.free,q=countyFoodBudget(b),when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440),here=()=>g===owner&&g.free===b&&restockAccess(b)
 const cards=q?q.rows.map(r=>'<section class="field-report-card"><h3>'+when(r.at)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Shelf meals',r.shelfMeals)+fieldReportMetric('Garden meals',r.gardenMeals)+fieldReportMetric('Tins opened',r.tinsUsed)+'</div><div class="field-report-row'+(r.shortage?' caution':'')+'"><strong>'+r.demand+' expected · '+r.shortage+' missing</strong><span>'+r.tins+' tins left</span></div><p class="field-report-hint">'+r.remainingFresh+' complete shelf meals still edible at this time · '+r.garden+' shared ripe portions left'+(r.expired?' · '+r.expired+' shelf portion'+(r.expired===1?'':'s')+' no longer edible':'')+'</p></section>').join(''):'<section class="field-report-card"><p>The current food record has no reliable projection.</p></section>'
 const start=q?'<section class="field-report-card"><h3>Starting snapshot</h3><div class="field-report-row"><strong>'+q.start+' sealed meals</strong><span>'+q.startGarden+' ripe portions enabled for breakfast</span></div><p class="field-report-hint">'+(q.firstShort?'First projected meal shortage · '+when(q.firstShort):'Currently recorded shared food covers these three breakfasts.')+'</p></section>':''
 const notes='<section class="field-report-card"><h3>What this assumes</h3><p class="field-report-hint">Current/arriving residents remain. Existing shared shelf and shared cold cabinet food is consumed once, in the actual expiry order. Only already ripe portions enabled for breakfast count; no future harvest, new power, preserving, supplies, personal withdrawals or departures are assumed. Private pack and cold food stay excluded. Nothing is transferred.</p></section>'
 show('pack',fieldReportHead('Red Pine · Shared meals','Three-breakfast food outlook','Next three scheduled morning tables')+'<div class="field-report-body">'+start+cards+notes+'</div>',[[backLabel,back],['Open shared locker',here()?()=>{if(here())locker();else countyFoodBudgetMenu(back,backLabel)}:null],['Resume',play]],'',fieldReportLayout)
}

// Read-only garden ETA from the same stage intervals and daily watering
// event as the actual clock. Automatic tending/harvest may change the result.
function gardenOutlook(b=g.free){
 const r=b.bed,c=seeds[r?.crop],now=b.minutes
 if(!r)return {state:'unbuilt'}
 if(!c)return {state:'empty'}
 if(r.portions>0&&r.due>now)return {state:'ripe',crop:c.name,portions:r.portions,expires:r.due}
 const stage=r.stage,wet=Number.isFinite(r.due)&&r.due>now
 if(!Number.isInteger(stage)||stage<0||stage>=c.stages||!Number.isFinite(b.nextRain))return {state:'unknown'}
 const remaining=c.stages-stage,firstRain=b.nextRain>now?b.nextRain:b.nextRain+(Math.floor((now-b.nextRain)/1440)+1)*1440
 const rainAt=t=>firstRain+Math.max(0,Math.ceil((t-firstRain)/1440))*1440
 let earliest=wet?r.due:now+c.interval,rainOnly=wet?r.due:rainAt(now)+c.interval
 for(let i=1;i<remaining;i++){
  earliest+=c.interval
  rainOnly=rainAt(rainOnly)+c.interval
 }
 return {state:wet?'wet':'dry',crop:c.name,remaining,portions:c.yield,next:wet?r.due:firstRain,earliest,rainOnly}
}
// The stage cut runs before rain at an identical minute. Explain that
// ordering explicitly, particularly when a wet tray misses today's rain
// by only a few minutes. This never schedules watering or changes the ETA.
function gardenWeatherWindow(b=g.free,q=gardenOutlook(b)){
 if(!isCountySandbox()||g.free!==b||b.cellarSession||!['wet','dry'].includes(q.state)||!Number.isFinite(b.nextRain)||b.nextRain<=b.minutes)return null
 const rain=b.nextRain,wet=q.state==='wet',next=q.next,remaining=q.remaining
 if(!Number.isFinite(next)||next<=b.minutes)return null
 const kind=!wet?'dry':remaining===1?'final':rain<next?'rain-too-early':rain===next?'same-cut':'soil-first'
 const delta=Math.max(1,next-b.minutes),local=gardenAccess(),alarm=local&&delta<=480&&!homeRestReason(null,delta)
 return {kind,rain,next,remaining,local,alarm:!!alarm}
}
function gardenWeatherWindowText(q){
 if(!q)return ''
 const when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 if(q.kind==='rain-too-early')return 'Rain at '+when(q.rain)+' arrives while the soil is still wet. It cannot start the next stage. Check soil at '+when(q.next)+' and choose another watering then if needed.'
 if(q.kind==='same-cut')return 'Soil dries at the same minute as rain ('+when(q.next)+'). The original stage check happens first, so scheduled rain can water the next stage if the crop is still there.'
 if(q.kind==='soil-first')return 'Soil dries at '+when(q.next)+', before rain at '+when(q.rain)+'. You can water earlier or let that rain start the next stage.'
 if(q.kind==='final')return 'The final wet stage is due at '+when(q.next)+'. No further watering is needed for this crop if it remains unchanged.'
 return 'Today’s scheduled rain at '+when(q.rain)+' can start the dry stage if the crop remains. You may also choose to water it now.'
}
function gardenOutlookMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox())return back()
 const owner=g,b=g.free,q=gardenOutlook(b),window=gardenWeatherWindow(b,q),when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 const summary=q.state==='unbuilt'?'Build the growing tray at Red Pine with one scrap.':q.state==='empty'?'The tray is ready to plant. Choose a crop at the diner.':q.state==='ripe'?'<div class="base-summary"><div><small>Ready now</small><strong>'+q.portions+' portions</strong></div><div><small>Original expiry</small><strong>'+when(q.expires)+'</strong></div></div><p>Eat, share or preserve before the original deadline. Two portions can serve one shared breakfast when enabled.</p>':q.state==='wet'||q.state==='dry'?'<div class="base-summary"><div><small>'+(q.state==='wet'?'Next stage':'Next rain')+'</small><strong>'+when(q.next)+'</strong></div><div><small>Stages left</small><strong>'+q.remaining+'</strong></div><div><small>Earliest harvest</small><strong>'+when(q.earliest)+'</strong></div><div><small>Rain only</small><strong>'+when(q.rainOnly)+'</strong></div></div><p>'+q.portions+' portions when ripe. '+(q.state==='wet'?'The soil is damp; wait for the next stage.':'Water the dry tray or leave it for the daily rain.')+'</p><p>Earliest assumes watering as soon as each stage dries. Rain only uses the scheduled daily rain; neither forecast creates food. Future tending, harvest or crop changes can alter the result.</p>':'The current garden record has no reliable harvest estimate.'
 const safeNow=()=>g===owner&&g.free===b&&gardenAccess()
 show('rounds','<small>Red Pine · Renewable food</small><h2>Garden outlook</h2><p><strong>'+bedState()+'</strong></p>'+summary+(window?'<p class="base-context">'+safe(gardenWeatherWindowText(window))+'</p>':'')+(safeNow()?'<p>At Red Pine · Garden work is available.</p>':'<p>Return to Red Pine and clear nearby danger before working the tray.</p>'),[[backLabel,back],...(window?.alarm?[[q.state==='dry'?'Review rain alarm':'Review soil check alarm',()=>{if(!safeNow()||JSON.stringify(gardenWeatherWindow(b))!==JSON.stringify(window))return gardenOutlookMenu(back,backLabel);alarm()}]]:[]),...(q.state==='empty'?[['Compare crops',()=>gardenCropPlanMenu(()=>gardenOutlookMenu(back,backLabel),'Back to garden outlook')]]:[]),['Open kitchen garden',safeNow()?()=>{if(safeNow())kitchen();else gardenOutlookMenu(back,backLabel)}:null]])
}

// A read-only comparison for the empty tray. Hypothetical dry seed
 // records use the same authoritative stage/rain outlook as planted crops.
// Practical conditional harvest using only a carried irrigation can,
// already caught portions and the recorded future rain. It models the
// original stage-before-rain order and five-minute one-portion fill.
function gardenIrrigationProjection(b,id){
 const c=seeds[id]
 if(!c||!b.bed||b.bed.crop||!Number.isFinite(b.minutes)||!Number.isFinite(b.nextRain)||b.nextRain<=b.minutes)return null
 const can=g.free===b?gardenCan():null,bucket=!!b.gardenWater?.bucket
 let now=b.minutes,rain=b.nextRain,due=null,stage=0,carried=can?Math.max(0,Math.min(2,Math.floor(Number(can.water)||0))):0,caught=bucket?Math.max(0,Math.min(2,Math.floor(Number(b.gardenWater.caught)||0))):0,used=0,rainStages=0,fillMinutes=0
 const onRain=()=>{if(bucket)caught=Math.min(2,caught+1);if(stage<c.stages&&!due){due=rain+c.interval;rainStages++}rain+=1440}
 for(let i=0;i<24;i++){
  if(due){
   const cut=Math.min(due,rain);now=cut
   if(cut===due){stage++;due=null}
   if(cut===rain)onRain()
   if(stage===c.stages)return {at:now,capturedStages:used,rainStages,fillMinutes,carried,caught}
  }else if(can&&carried>0){carried--;used++;due=now+c.interval}
  else if(can&&bucket&&caught>0){
   caught--;carried++;fillMinutes+=5
   const done=now+5
   if(rain<=done){now=rain;onRain()}
   now=done
   if(!due){carried--;used++;due=now+c.interval}
  }else{now=rain;onRain()}
 }
 return null
}
function gardenCropPlan(b=g.free){
 if(!b.bed||b.bed.crop||!Number.isFinite(b.minutes)||!Number.isFinite(b.nextRain)||b.nextRain<=b.minutes)return []
 return Object.entries(seeds).map(([id,c])=>{const q=gardenOutlook({...b,bed:{crop:id,stage:0}});return {id,name:c.name,stages:c.stages,interval:c.interval,portions:c.yield,meal:c.meal,sharedMeals:Math.floor(c.yield/2),earliest:q.earliest,rainOnly:q.rainOnly,irrigation:gardenIrrigationProjection(b,id)}})
}
function gardenCropPlanMenu(back=kitchen,backLabel='Back to kitchen'){
 if(!isCountySandbox())return back()
 const owner=g,b=g.free,r=b.bed,opened=b.minutes,nextRain=b.nextRain,rows=gardenCropPlan(b),again=()=>gardenCropPlanMenu(back,backLabel),when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 const local=()=>g===owner&&g.free===b&&gardenAccess()&&b.bed===r&&!!r&&!r.crop&&b.minutes===opened&&b.nextRain===nextRain
 const cards=rows.map(q=>'<section class="field-report-card"><h3>'+safe(q.name)+'</h3><div class="field-report-grid three">'+fieldReportMetric('Wet stages',q.stages)+fieldReportMetric('Ripe portions',q.portions)+fieldReportMetric('Full shared meals',q.sharedMeals)+'</div><div class="field-report-row"><strong>Earliest harvest</strong><span>'+when(q.earliest)+'</span></div><div class="field-report-row"><strong>Scheduled rain only</strong><span>'+when(q.rainOnly)+'</span></div>'+(q.irrigation?'<div class="field-report-row"><strong>Rain + captured irrigation</strong><span>'+when(q.irrigation.at)+'</span></div><p class="field-report-hint">'+q.irrigation.capturedStages+' irrigation stage'+(q.irrigation.capturedStages===1?'':'s')+' · '+q.irrigation.rainStages+' directly from rain · '+q.irrigation.fillMinutes+' min filling. Uses only the actual carried can and existing/future bucket catch, if fitted; no drinking water or resident work assumed.</p>':'')+'<p class="field-report-hint">'+q.interval/60+' hours growing per wet stage · One fresh portion relieves '+q.meal+' hunger and 12 thirst. Ripe crop expires after 24 hours.</p></section>').join('')
 const can=gardenCan(),intro='<section class="field-report-card"><h3>Current irrigation</h3><p class="field-report-hint">'+g.water+' carried clean bottles · '+(b.gardenWater?.caught||0)+' irrigation-only catch · '+(can?(can.water||0)+'/2 in can':'No watering can')+' · Hose '+(b.gardenWater?.hose?'fitted':'not fitted')+'.</p><p class="field-report-hint">Earliest assumes immediate watering each time the soil dries; rain-only uses the existing 18:00 schedule. Shared meals require two actual ripe portions and the existing sharing option. Future residents, watering or harvesting can change timing. Nothing is planted until you choose.</p></section>'
 show('pack',fieldReportHead('Red Pine · Empty tray','Compare crops','Actual growth and scheduled rain')+'<div class="field-report-body">'+intro+(cards||'<section class="field-report-card"><p>The tray must be empty with a valid stored rain date.</p></section>')+'</div>',[[backLabel,back],...rows.map(q=>['Plant '+q.name.toLowerCase(),local()?()=>{if(!local())return again();if(plantGardenCrop(b,r,q.id))save();kitchen()}:null]),['Resume',play]],'',fieldReportLayout)
}

// Original timed community resources, forecast and garden declarations, consolidated without behavior changes.
function rainCatchRate(b){return b.rainCatchment?3:2}

function filterLeft(b){return Math.max(0,filterCapacity-(b.filterUsed||0))}

function filterStatus(b){return b.filter?(filterLeft(b)?filterLeft(b)+' / '+filterCapacity+' bottles before cleaning':'Clogged · Clean filter'):'Unbuilt'}

function rainReserveCount(b=g?.free){return Math.max(0,Math.min(rainReserveCap,Math.floor(Number(b?.rainReserve?.count)||0)))}

function rainReserveQuote(b=g?.free){
 const clean=b.filter?Math.min(rainCatchRate(b),filterLeft(b)):0
 const raw=b.filter&&b.rainReserve?Math.max(0,Math.min(rainCatchRate(b)-clean,rainReserveCap-rainReserveCount(b))):0
 return {clean,raw,lost:b.filter?rainCatchRate(b)-clean-raw:rainCatchRate(b)}
}

function treatReservePortion(b){
 if(!isCountySandbox()||!b.filter||!b.rainReserve||rainReserveCount(b)<1||!filterLeft(b))return false
 b.rainReserve.count=rainReserveCount(b)-1;b.filterUsed=(b.filterUsed||0)+1;b.store.water++;return true
}

function nextBreakfast(){
 const b=g.free
 return (Math.floor((b.minutes-480)/1440)+1)*1440+480
}

function gardenMealCount(b,at=b.minutes){return b.gardenTable&&b.bed?.portions>=2&&b.bed.due>at?Math.floor(b.bed.portions/2):0}

function tableForecast(b,at=nextBreakfast()){
 const order=tableOrder(b,at),shelf=freshMeals(at),garden=gardenMealCount(b,at),fresh=shelf+garden,tins=Math.max(0,b.store.food||0),water=Math.max(0,b.store.water||0),need=order.length
 const rows=order.map((row,i)=>({...row,food:i<fresh+tins,water:i<water}))
 return {at,need,fresh,shelf,garden,tins,water,shortFood:Math.max(0,need-fresh-tins),shortWater:Math.max(0,need-water),rows}
}

function breakfastFood(){
 const b=g.free,k=b.kit,ids=sharedFresh(),roll=ids.find(id=>wholeMealFoods.includes(k.items[id].type)),pears=ids.filter(id=>smallMealFoods.includes(k.items[id].type)).slice(0,2)
 const meal=roll&&(pears.length<2||k.items[roll].until<=k.items[pears[0]].until)?[roll]:pears.length===2?pears:[]
 if(meal.length){
  for(const id of meal)delete k.items[id]
  return 'fresh food'
 }
 if(gardenMealCount(b)>0){const r=b.bed,crop=r.crop;r.portions-=2;if(!r.portions)clearBed();return 'two fresh portions of '+seeds[crop].name.toLowerCase()}
 if(b.store.food>0){b.store.food--;return 'a tin'}
 return ''
}

function restockReserves(b=g.free){
 const forecast=tableForecast(b),reserves={water:forecast.need+optionalWorkReserve(b,'water'),food:Math.max(0,forecast.need-forecast.fresh),scrap:optionalWorkReserve(b,'scrap'),kits:0,parts:0}
 return {forecast,reserves}
}

function countyMedicalRouteLeft(b=g.free){
 const raw=b?.juneMedicalReserve
 return raw==null?countyMedicalRouteCapacity:Math.max(0,Math.min(countyMedicalRouteCapacity,Math.floor(Number(raw)||0)))
}

function countyFoodRouteLeft(b=g.free){
 const raw=b?.juneFoodReserve
 return raw==null?countyFoodRouteCapacity:Math.max(0,Math.min(countyFoodRouteCapacity,Math.floor(Number(raw)||0)))
}

// A manual two-stop supply choice trades time and total yield for a
// small balanced return. It uses the same finite food pool, renewable
// spring, one carried ration and one trip per day. No porch bonus or
// roadside handoff on a mixed trip; both actual portions go to the locker.
function validMixedSupply(t){
 return !!(t?.kind==='mixed-supply'&&t.item==='food'&&t.n===1&&t.water===1&&t.foodRoute===true&&Number.isFinite(t.sent)&&t.switchAt===t.sent+65&&t.back===t.sent+135)
}
function ordinaryOutingPlan(item,fromLocker=false,target=null,b=g.free,exhaustedFallback=false,manualShared=false){
 // A confirmed direct shared dispatch is economically identical to taking
 // one shared ration into the pack and then giving it to June. Automated
 // morning runs retain their original last-ration floor and objectives.
 if(manualShared&&(!isCountySandbox()||!fromLocker||!['food','water'].includes(item)))return null
 const source=fromLocker?b.store:g,manual=!fromLocker||manualShared,s=manualShared?{...b.store,[item]:b.store[item]-1}:b.store
 if(b.trip||b.lastRun===dayNumber()||!(source[item]>(fromLocker&&!manualShared?1:0)))return null
 if(isCountySandbox()&&manual&&target==='mixed'&&['food','water'].includes(item)){
  const sent=b.minutes
  return {kind:'mixed-supply',item:'food',n:Math.min(1,countyFoodRouteLeft(b)),water:1,foodRoute:true,sent,switchAt:sent+65,back:sent+135,place:'the orchard and the spring'}
 }
 const both=item==='food'&&b.filter||b.helped
 const requested=(manual||exhaustedFallback)&&isCountySandbox()&&Object.hasOwn(runs,target)?target:null
 const need=requested||(g.hp<3&&!s.kits?'kits':!manual&&Object.hasOwn(runs,target)?target:item==='water'||(manual&&(b.filter||s.water>s.food))?'food':'water')
 const place={kits:'the field hospital',food:'the orchard',water:'the spring'}[need]
 const medicalRoute=isCountySandbox()&&need==='kits',foodRoute=isCountySandbox()&&need==='food',normal=(both?3:2)+(wellFed(b)?1:0)
 const available=medicalRoute?countyMedicalRouteLeft(b):foodRoute?countyFoodRouteLeft(b):Infinity
 return {item:need,n:Math.min(normal,available),back:b.minutes+90,place,...(medicalRoute?{medicalRoute:true}:foodRoute?{foodRoute:true}:{})}
}

function startOuting(item,fromLocker=false,target=null,exhaustedFallback=false,manualShared=false){
 const b=g.free,source=fromLocker?b.store:g,plan=ordinaryOutingPlan(item,fromLocker,target,b,exhaustedFallback,manualShared)
 if(!plan||(plan.medicalRoute||plan.foodRoute)&&!plan.n)return false
 if(plan.medicalRoute)b.juneMedicalReserve=countyMedicalRouteLeft(b)
 if(plan.foodRoute)b.juneFoodReserve=countyFoodRouteLeft(b)
 source[item]--;b.lastRun=dayNumber();b.trip=plan
 if(!fromLocker||manualShared){g.trust++;b.helped=true}
 fieldLog((manualShared?'You assigned one shared '+goods[item].toLowerCase()+' after reviewing the locker. ':fromLocker?'June took a spare '+goods[item].toLowerCase()+' from the locker. ':'You shared '+goods[item].toLowerCase()+'. ')+'June set out for '+routeName(b.trip)+'.')
 return true
}

function wellFed(b){
 const r=b.rations
 return !!(r?.enabled&&r.day===dayNumber()&&r.food&&r.water)
}

function shareBreakfast(){
 const b=g.free,r=b.rations,s=b.store
 if(!r?.enabled||r.day===dayNumber())return
 r.day=dayNumber()
 const meal=breakfastFood()
 r.food=!!meal;r.water=s.water>0
 if(r.food)refuseAfterMeal(b)
 if(r.water)s.water--
 r.missed=r.food&&r.water?0:(r.missed||0)+1
 fieldLog(r.food&&r.water?'June ate '+meal+' and drank clean water from the locker.':'Red Pine breakfast was short of '+(!r.food&&!r.water?'food and water':!r.food?'food':'water')+'.')
}

// Opt-in table-aware ordinary morning route. Existing priorities keep
 // their exact behavior. Only pay from actual surplus above the next
 // table, explicit water work reserve and original last-ration floor.
function communityTableRunPlan(b=g.free){
 const f=tableForecast(b),s=b.store,protectedStock={food:Math.max(1,f.need-f.fresh),water:Math.max(1,f.need+(Number.isInteger(b.workReserves?.water)?optionalWorkReserve(b,'water'):0))}
 const spare={food:Math.max(0,s.food-protectedStock.food),water:Math.max(0,s.water-protectedStock.water)}
 const result={at:f.at,need:f.need,shortFood:f.shortFood,shortWater:f.shortWater,protectedStock,spare,target:null,source:null,plan:null,reason:''}
 if(b.trip||b.lastRun===dayNumber())return {...result,reason:'Today’s run is active or already used.'}
 const urgent=g.hp<3&&!s.kits,targets=[...(urgent&&countyMedicalRouteLeft(b)>0?['kits']:[]),...['water','food'].filter(k=>k==='water'?f.shortWater>0:f.shortFood>0).sort((a,c)=>(c==='water'?f.shortWater:f.shortFood)-(a==='water'?f.shortWater:f.shortFood))]
 if(!targets.length)return {...result,reason:urgent?'The ordinary medical route is exhausted and the next table is covered.':'No current shortage at the next scheduled table.'}
 const sources=['food','water'].filter(k=>spare[k]>0).sort((a,c)=>spare[c]-spare[a])
 for(const target of targets)for(const source of sources){
  if(target===source)continue
  const plan=ordinaryOutingPlan(source,true,target,b,true)
  if(plan?.n>0)return {...result,target,source,plan,reason:'A genuine shortage and an available spare ration.'}
 }
 return {...result,reason:sources.length?'No viable ordinary route for the current shortage.':'No spare ration above the next table and selected reserve.'}
}
function morningRound(){
 const b=g.free,s=b.store
 if(!b.roundsOn||!b.helped||b.trip||b.lastRun===dayNumber())return
 if(isCountySandbox()&&b.order==='table'){
  const q=communityTableRunPlan(b)
  if(q.plan&&startOuting(q.source,true,q.target,true))fieldLog('June chose '+routeName(q.plan)+' for the next table using a spare '+goods[q.source].toLowerCase()+'.')
  return
 }
 // Only trade a surplus for a shortage. Leave the last ration untouched.
 const order=supplyOrder(b),target=order[1]&&s[b.order]<order[1]?b.order:null
 if(!target&&s.food>=2&&s.water>=2&&!(g.hp<3&&!s.kits))return
 if(Math.max(s.food,s.water)>=2){
  const item=s.food>s.water?'food':'water',plan=ordinaryOutingPlan(item,true,target,b)
  if((plan?.medicalRoute||plan?.foodRoute)&&!plan.n){
   // An exhausted dangerous route is never paid for. When another genuine
   // shortage exists, choose that available objective before keeping the ration.
   const alternatives=[target,...(s.water<2?['water']:[]),...(s.food<2?['food']:[])]
     .filter((key,i,list)=>key&&key!==plan.item&&list.indexOf(key)===i)
   for(const key of alternatives){
    const alternate=ordinaryOutingPlan(item,true,key,b,true)
    if(alternate?.n>0&&startOuting(item,true,key,true)){
     fieldLog('June’s ordinary '+(plan.medicalRoute?'medical':'food')+' route is exhausted; she chose '+routeName(alternate)+' for another shortage.');return
    }
   }
   fieldLog('June’s ordinary '+(plan.medicalRoute?'medical':'food')+' route is exhausted; she kept the spare ration.');return
  }
  startOuting(item,true,target)
 }
}

function wetBed(rain=false,label=null){
 const b=g.free,r=b.bed
 if(!r?.crop||r.due||(!rain&&g.water<1))return
 if(!rain)g.water--
 r.due=b.minutes+seeds[r.crop].interval
 fieldLog((label|| (rain?'Rain watered the ':'You watered the '))+seeds[r.crop].name.toLowerCase()+'.')
}

function clearBed(){
 const b=g.free
 b.bed={tend:b.bed.tend}
}

function growBed(){
 const r=g.free.bed,c=seeds[r.crop]
 if(r.portions){
  fieldLog(c.name+' spoiled at Red Pine. The tray is ready to replant.')
  clearBed()
 }else if(++r.stage===c.stages){
  r.portions=c.yield;r.due+=1440
  fieldLog(c.name+' ready at Red Pine. Eat or preserve within a day.')
 }else{
  r.due=null
  fieldLog(c.name+' needs water again.')
 }
}

function preserveCrop(auto=false){
 const b=g.free,r=b.bed,source=auto?b.store:g
 if(!(r?.portions>=2&&source.scrap>(auto?optionalWorkReserve(b,'scrap'):0)))return
 source.scrap--;r.portions-=2;b.store.food++
 fieldLog((auto?'June used spare locker scrap':'You used scrap from your pack')+' to seal two portions of '+seeds[r.crop].name.toLowerCase()+'. One tin went into the locker.')
 if(!r.portions)clearBed()
}

function resourceHistoryRows(b){
 return (Array.isArray(b.resourceHistory)?b.resourceHistory:[]).filter(r=>r&&Number.isInteger(r.day)&&r.day>=1&&['food','water','scrap'].every(k=>Number.isFinite(r[k])&&r[k]>=0)).slice(-14)
}

function recordResourceHistory(){
 const b=g.free,day=dayNumber(),last=resourceHistoryRows(b).filter(r=>r.day<day)
 const n=k=>Math.max(0,Number(b.store?.[k])||0)
 b.resourceHistory=[...last,{day,food:n('food'),water:n('water'),scrap:n('scrap')}].slice(-14)
}

function shortagePressureName(profile){return profile==='harsh'?'Harsh':profile==='accessible'?'Accessible':'Standard'}
function shortagePressureMenu(){
 if(!isCountySandbox())return settings()
 const owner=g,b=g.free,current=shortagePressureProfile(b)
 const safe=()=>g===owner&&g.free===b&&isCountySandbox()&&shelterQuiet()&&weatherSheltered()
 const rows=[['Back to settings',settings]]
 const descriptions={standard:'Original shortage stamina and movement effects.',harsh:'Stronger sustained shortage limits; no extra resource loss or injury damage.',accessible:'Less restrictive shortage effects; the actual hunger, thirst and survival economy are unchanged.'}
 const cards=['standard','harsh','accessible'].map(key=>{
  const q=needLimits(g.hunger,g.thirst,b.needStrain,b.bloodLoss,b.coldStrain,key),chosen=current===key
  rows.push([shortagePressureName(key)+(chosen?' · Selected':''),!chosen&&safe()?()=>{
   if(!safe()||shortagePressureProfile(b)!==current)return shortagePressureMenu()
   if(key==='standard')delete b.shortagePressure;else b.shortagePressure=key
   g.stam=Math.min(g.stam,needLimits().cap);save();shortagePressureMenu()
  }:null])
  return '<section class="field-report-card"><h3>'+shortagePressureName(key)+(chosen?' · Current':'')+'</h3><p class="field-report-hint">'+descriptions[key]+'</p><div class="field-report-grid two">'+fieldReportMetric('Current maximum',q.cap,'%')+fieldReportMetric('Current movement factor',Math.round(q.pace*100),'%')+'</div></section>'
 }).join('')
 show('settings',fieldReportHead('Blackwater County · Per-save survival','Shortage pressure','Original Standard remains default')+'<div class="field-report-body">'+cards+'<section class="field-report-card"><p class="field-report-hint">'+(safe()?'Choose only from this quiet covered place. A higher maximum does not refill stamina.':'Find a quiet covered place before changing pressure.')+' Hunger and thirst rates, wound/cold rules, inventory, action costs and time are unchanged. The estimate includes the actual current wound and cold limits.</p></section></div>',rows,'',fieldReportLayout)
}

const ABSENT_SURVIVAL_BUILD="4380-1"
//# sourceMappingURL=../tools/toolchain/survival-clock-v1.js.map
