'use strict'
// Original carried-item ownership, finite storage, pack/gear and food-clock declarations.
function makeKit(){
 const kit={items:{},slots:{Back:'satchel'},piles:{},serial:0,weight:0}
 // Resolve expiry against world time even if the player never opens a fridge.
 const source={pack:'satchel',t0:'roll',t1:'wash tabs meds',t2:'hammer',t3:'boots',t4:'pear',t5:'daypack',t6:'axe',t7:'coat',f00:'pear',f01:'blade',f02:'hat',f03:'tabs',f04:'club',f10:'roll',f11:'blade wash',f12:'daypack',f14:'bar'}
 for(const [place,types] of Object.entries(source))for(const type of types.split(' ')){
  const def=patterns[type],id=kit.items[type]?place+type:type
  kit.items[id]={type,place,left:def[3],until:def[1]==='Food'?g.free.minutes+def[4]:0}
 }
 // A second expedition is worth the walk. Find the metal frame in the orchard cache.
 kit.items.frame={type:'frame',place:'c1',left:80}
 // This optional finite find belongs to a fresh county run, never an
 // automatic weapon or a retroactive refill of older searched pantries.
 if(isCountySandbox()&&g.free.starterFinds===1)kit.items.dinerChairLeg={type:'club',place:'t0',left:patterns.club[3],until:0}
 return kit
}

function ensureCraftMaterials(){
 const k=g.free.kit
 if(k.craftV>=1)return
 k.craftV=1
 const places=['t0','f04','f12','f12','c5']
 places.forEach((place,i)=>{k.items['cloth-find-'+i]={type:'cloth',place,left:0}})
}

function worn(slot){
 const kit=g?.free?.kit
 return kit?.items[kit.slots[slot]]
}

function strikeCost(){return (toolCost[readyWeapon()?.type]||11)+(g.free&&heavy()?4:0)}

function readyWeapon(){
 const item=worn('Main')
 return item?.left?item:null
}

function kitCapacity(){
 const bag=worn('Back')
 return bag?.left?patterns[bag.type][4]:5
}

function recalcKit(){
 const kit=g.free.kit
 kit.weight=Object.values(kit.items).reduce((n,o)=>n+(o.place==='pack'?patterns[o.type][2]:0),0)
}

function unclip(id){
 const s=g.free.kit.slots
 for(const slot of slots11)if(s[slot]===id)delete s[slot]
}

function fitItem(id,slot){
 const {items,slots}=g.free.kit,o=items[id]
 if(!o||o.place!=='pack'||g.impact)return
 const group=patterns[o.type][1]
 if(!(group===slot||group==='Weapon'&&['Main','Off hand'].includes(slot)||['Care','Food'].includes(group)&&slot==='Belt'))return
 const previous=slots.Main,swap=slot==='Main'&&slots['Off hand']===id
 unclip(id)
 if(swap&&previous)slots['Off hand']=previous
 slots[slot]=id
 save()
}

function wearDown(o){
 if(!o?.left)return
 if(!--o.left)fieldLog(patterns[o.type][0]+' broke. Repair it in Inventory.')
}

function kitHit(){
 const item=g.quiet&&worn('Feet')?.left?worn('Feet'):worn('Torso')
 if(!item?.left)return false
 wearDown(item);g.grace=1.4;g.wound=.3;g.run=false;g.stam=Math.max(0,g.stam-16)
 fieldLog(patterns[item.type][0]+' took the hit.');save()
 return true
}

function fever(){return g?.free?.kit?.risk!=null&&g.free.minutes>=g.free.kit.risk}

function kitStatus(){
 const k=g.free.kit
 return [kitWeather(),strainHint(),bloodHint(),coldStrainHint(),clothingWetness()>=20?'Clothing wetness '+Math.round(clothingWetness())+'%':'',fever()?'Fever · slow recovery':k.risk!=null?'Clean wound · '+Math.ceil(k.risk-g.free.minutes)+' min':'',k.ease>g.free.minutes?'Pain relief · '+Math.ceil(k.ease-g.free.minutes)+' min':''].filter(Boolean).join(' · ')
}

function kitTime(dt){
 const k=g.free.kit
 if(!k)return
 if(k.risk!=null&&k.risk>g.free.minutes-dt&&k.risk<=g.free.minutes)fieldLog('Fever set in. Look for antibiotics at the clinic.')
}

function kitTick(dt){
 const k=g.free.kit
 if(walking&&running()&&heavy()&&worn('Back')?.left){
  k.strain=(k.strain||0)+dt
  if(k.strain>=5){k.strain-=5;wearDown(worn('Back'))}
 }
}

function warmFoodLeft(o,b=g.free){
 return isCountySandbox()&&o&&['stew','fishCooked'].includes(o.type)&&Number.isFinite(o.warmUntil)&&o.until>b.minutes?(o.warmUntil-b.minutes>1e-8?Math.min(warmMealDuration,o.warmUntil-b.minutes):0):0
}

function warmMealEffect(o,b=g.free){
 if(!warmFoodLeft(o,b))return
 const before=strainLevel(b.coldStrain);b.coldStrain=Math.max(0,before-warmMealRelief)
 if(before>b.coldStrain)fieldLog('A freshly cooked warm meal eased fictional cold strain by '+Math.round(before-b.coldStrain)+' points.')
}

function kitUse(id){
 const k=g.free.kit,o=k.items[id]
 if(!o||o.place!=='pack')return false
 const a=o.type
 if(o.until){
  if(o.type==='fishRaw')return false
  if(o.until<=g.free.minutes||!(g.hunger>=1||['pear','apple','banana','berries','produce'].includes(a)&&g.thirst>=1))return false
  if(a==='produce'){
   const crop=Object.hasOwn(seeds,o.crop)?o.crop:'lettuce';trackIntake(crop);g.hunger=Math.max(0,g.hunger-seeds[crop].meal);g.thirst=Math.max(0,g.thirst-12)
  }else{trackIntake(a);const fruit={pear:[24,24],apple:[20,16],banana:[26,8],berries:[16,14]}[a];g.hunger=Math.max(0,g.hunger-(fruit?fruit[0]:42));if(fruit)g.thirst=Math.max(0,g.thirst-fruit[1])}
 }else if(a==='wash'&&k.risk!=null&&!fever())delete k.risk
 else if(a==='meds'&&fever())delete k.risk
 else if(a==='tabs'&&g.hp<3&&!(k.ease>g.free.minutes))k.ease=g.free.minutes+90
 else return false
 if(o.until)warmMealEffect(o)
 if(o.until||!--o.left){unclip(id);delete k.items[id]}
 fieldLog('Used '+patterns[a][0].toLowerCase()+'.');recalcKit();save()
 return true
}

function kitHint(o){
 if(o.type==='flashlight')return Math.ceil(flashlightCharge(o))+'/'+flashlightCapacity+' min charge';if(o.type==='lampBattery')return 'One replacement charge'
 if(isCountySandbox()&&['storageCrate','storageBox'].includes(o.type)&&storageLabelText(o))return 'Marked: '+storageLabelText(o)
 const p=patterns[o.type]
 if(o.type==='raw')return 'Untreated'
 if(o.type==='cloth')return 'Workbench material'
 if(o.type==='fuel')return 'One generator run'
 if(o.type==='wateringCan')return (o.water||0)+'/2 irrigation portions'
 if(o.until){
  const t=Math.ceil(o.until-g.free.minutes)
  const freshness=t<=0?'Spoiled':t>=60?Math.floor(t/60)+'h '+t%60+'m left':t+'m left'
  const warmth=warmFoodLeft(o);return freshness+(warmth>1e-8?' · Warm '+Math.ceil(warmth-1e-8)+'m':'')
 }
 return p[3]?o.left?o.left+'/'+p[3]+(p[1]==='Care'?' uses':''):'Broken':''
}

function kitIds(place){
 const list=g.free.kit.items
 return Object.keys(list).filter(id=>list[id].place===place)
}

function kitLoad(place){return kitIds(place).reduce((n,id)=>n+patterns[g.free.kit.items[id].type][2],0)}

function ensurePileIndex(piles){
 if(spatialPileOwner!==piles||spatialPileDirty){
  spatialPileOwner=piles;spatialPileCache=ABSENTPileSpatial.buildPileIndex(piles);spatialPileNearest=null;spatialPileDirty=false
 }
}

function pileIdsNear(x,z,range){
 const piles=g.free.kit.piles
 if(typeof ABSENTPileSpatial==='undefined')return Object.keys(piles)
 ensurePileIndex(piles)
 return ABSENTPileSpatial.nearbyPileIds(spatialPileCache,x,z,range)
}

function pileNear(){
 const piles=g.free.kit.piles
 let best,range=1.55
 // Dense county inventories can grow across days. The actual nearest-neighbor
 // queue tests visibility only until the nearest usable object is found,
 // while retaining native strict range and original tie order. Small saves
 // and the renderer retain the existing KDBush path.
 if(isCountySandbox()&&typeof ABSENTPileSpatial!=='undefined'&&typeof ABSENTNearestPile!=='undefined'){
  ensurePileIndex(piles)
  if(spatialPileCache.ids.length>=64){
   if(!spatialPileNearest)spatialPileNearest=ABSENTNearestPile.buildIndex(ABSENTLib.makeBlockIndex([]),piles)
   return ABSENTNearestPile.nearestVisible(spatialPileNearest,...g.p,range,id=>!!piles[id]&&!!piles[id].cellar===!!g.free.cellarSession&&sight(g.p,piles[id].p))
  }
 }
 for(const id of pileIdsNear(...g.p,range)){
  if(!!piles[id].cellar!==!!g.free.cellarSession)continue
  const p=piles[id].p
  if(Math.abs(p[0]-g.p[0])>=range||Math.abs(p[1]-g.p[1])>=range)continue
  const d=dist(g.p,p)
  if(d<range&&sight(g.p,p)){best=id;range=d}
 }
 return best
}

function groundPile(){
 const k=g.free.kit,near=pileNear()
 if(near)return near
 const id='p'+ ++k.serial
 k.piles[id]={p:g.p.slice(),stock:{},...(g.free.cellarSession?{cellar:true}:{})}
 spatialPileDirty=true
 bundleDrops.set(id,{owner:g,start:g.t,samples:ABSENTLib.bundleDrop()})
 return id
}

function cleanPile(place){
 const k=g.free.kit
 if(k.piles[place]&&!k.piles[place].kind&&!packed(k.piles[place].stock)&&!kitIds(place).length){delete k.piles[place];bundleDrops.delete(place);spatialPileDirty=true}
}

function storageCap(kind){return kind==='storageCrate'?12:kind==='storageBox'?6:Infinity}

function storageLoad(id){
 const p=g.free.kit.piles[id]
 if(!p)return 0
 return Object.keys(goods).reduce((sum,key)=>sum+(p.stock[key]||0)*(key==='scrap'?2:1),kitLoad(id))
}

function canStore(id,weight){const p=g.free.kit.piles[id];return !p?.kind||storageLoad(id)+weight<=storageCap(p.kind)}

function storageLabelText(o){return typeof o?.label==='string'?safe(o.label).replace(/\s+/g,' ').trim().slice(0,28):''}

function storageLabelKind(o){return Object.hasOwn(storageTagColors,o?.labelKind)?o.labelKind:''}

function storageLabelAccess(id,p=g.free.kit.piles[id]){return !!(isCountySandbox()&&p?.kind&&g.free.kit.piles[id]===p&&pileNear()===id&&shelterQuiet())}

function applyStorageLabel(id,label,kind,p=g.free.kit.piles[id]){
 if(!storageLabelAccess(id,p))return false
 const value=storageLabelText({label})
 if(value)p.label=value;else delete p.label
 if(Object.hasOwn(storageTagColors,kind))p.labelKind=kind;else delete p.labelKind
 save();return true
}

function storageLabelMenu(id){
 const p=g.free.kit.piles[id],owner=g
 if(!storageLabelAccess(id,p))return groundView()
 const current=storageLabelKind(p),back=()=>groundView(),set=(kind)=>{if(g!==owner||!storageLabelAccess(id,p))return back();const value=$('storageLabel')?.value||'';if(applyStorageLabel(id,value,kind,p))storageLabelMenu(id);else back()}
 show('gear','<small>Personal storage · Location label</small><h2>Mark container</h2><p>Give this actual placed container a short name. The optional colored label helps distinguish it in the world and ledger; no contents or capacity change.</p><label>Container name<input id="storageLabel" maxlength="28" aria-label="Container name" value="'+storageLabelText(p)+'" placeholder="e.g. Medical supplies"></label>',[
  ['Save label',()=>{if(g===owner&&applyStorageLabel(id,$('storageLabel')?.value||'',current,p))back()}],
  ...Object.entries(storageTagColors).map(([kind,color])=>['<span class="storage-tag-dot" style="background:#'+color.toString(16).padStart(6,'0')+'"></span>'+kind[0].toUpperCase()+kind.slice(1)+(current===kind?' · Selected':''),()=>set(kind)]),
  ['Remove label',()=>{if(g===owner&&applyStorageLabel(id,'','',p))back()}],['Cancel',back]])
}

function putContainer(id){
 const k=g.free.kit,item=k.items[id],near=pileNear(),p=k.piles[near]
 if(!item||item.place!=='pack'||!['storageCrate','storageBox'].includes(item.type)||!shelterQuiet()||p?.kind||storageLoad(near)>storageCap(item.type))return groundView()
 const target=groundPile(),pile=k.piles[target];pile.kind=item.type;pile.containerId=id;if(isCountySandbox()){if(storageLabelText(item))pile.label=storageLabelText(item);if(storageLabelKind(item))pile.labelKind=storageLabelKind(item)}delete k.items[id];bundleDrops.delete(target);recalcKit();fieldLog('Placed a '+patterns[item.type][0].toLowerCase()+'.');save();groundView()
}

function takeContainer(id){
 const k=g.free.kit,p=k.piles[id]
 if(!p?.kind||pileNear()!==id||storageLoad(id)||!shelterQuiet()||!p.containerId||k.items[p.containerId])return groundView()
 k.items[p.containerId]={type:p.kind,place:'pack',left:0,...(isCountySandbox()&&storageLabelText(p)?{label:storageLabelText(p)}:{}),...(isCountySandbox()&&storageLabelKind(p)?{labelKind:storageLabelKind(p)}:{})};delete k.piles[id];spatialPileDirty=true;bundleDrops.delete(id);recalcKit();save();groundView()
}

function kitMove(id,place){
 const k=g.free.kit,item=k.items[id],old=item.place
 if(old!==place&&k.piles[place]&&!canStore(place,patterns[item.type][2]))return false
 if(old==='pack'&&g.impact&&k.slots.Main===id)return false
 if(place!=='pack'&&g.free.flashlightOn===id)delete g.free.flashlightOn;if(isCountySandbox()&&place===coldShelf)delete item.warmUntil;unclip(id);item.place=place;cleanPile(old);recalcKit();save()
 return true
}

function groundBatchInfo(id,key,put){
 const p=g.free.kit.piles[id],unit=key==='scrap'?2:1
 const count=Math.max(0,Math.floor(Number(put?g[key]:p?.stock?.[key])||0))
 const stored=p?storageLoad(id):0,cap=p?.kind?storageCap(p.kind):Infinity
 const max=put&&p?.kind?Math.min(count,Math.max(0,Math.floor((cap-stored)/unit))):count
 return {count,max,unit,stored,cap,pack:loadUnits(),target:Math.max(0,Math.floor(Number(put?p?.stock?.[key]:g[key])||0))}
}

function groundBatchQuote(id,key,put){
 if(!isCountySandbox()||!Object.hasOwn(goods,key))return groundView()
 const owner=g,b=g.free,k=b.kit,p=k.piles[id],origin=g.p.slice(),q=groundBatchInfo(id,key,put)
 const valid=()=>g===owner&&g.free===b&&b.kit===k&&pileNear()===id&&k.piles[id]===p&&dist(g.p,origin)<.01&&shelterQuiet()
 if(!valid()||q.max<2)return groundView()
 const label=put?'Store':'Take',amounts=[...new Set([2,3,5,q.max])].filter(n=>n>=2&&n<=q.max)
 const rows=amounts.map(n=>[label+' '+n+' · Pack load '+(q.pack+(put?-1:1)*n*q.unit)+' / '+kitCapacity()+(Number.isFinite(q.cap)?' · Storage '+(q.stored+(put?1:-1)*n*q.unit)+' / '+q.cap:''),()=>{
  if(!valid())return groundView()
  const live=groundBatchInfo(id,key,put)
  if(Object.keys(q).some(field=>q[field]!==live[field])||n>live.max)return groundView()
  const actualId=put?(id||groundPile()):id,stock=k.piles[actualId]?.stock
  if(!stock)return groundView()
  const from=put?g:stock,to=put?stock:g
  if(from[key]<n)return groundView()
  from[key]-=n;to[key]=(to[key]||0)+n
  if(!put)cleanPile(actualId)
  save();groundView()
 }])
 show('gear','<small>Ground transfer · '+safe(goods[key])+'</small><h2>'+label+' several?</h2><p>'+q.count+' available · '+q.max+' transferable · '+q.unit+' load each.<br>Moving several items uses only the real existing counters. Container capacity and pack weight are recalculated before any transfer.</p>',[['Back to ground',groundView],...rows,['Resume',play]])
}

function groundView(){
 const id=pileNear(),p=g.free.kit.piles[id],rows=[['Back to pack',fieldPack],['Resume',play]]
 if(isCountySandbox()&&mode!=='gear')panelTabs['ground-shell']=p?0:1
 if(p){
  for(const key of Object.keys(goods))if(p.stock[key]){
   rows.push(['Pick up '+goods[key].toLowerCase()+' · '+p.stock[key],()=>{
    transfer(p.stock,g,key,()=>{cleanPile(id);save();groundView()})
   }])
   if(isCountySandbox()&&p.stock[key]>1)rows.push(['Take batch · '+goods[key],shelterQuiet()?()=>groundBatchQuote(id,key,false):null])
  }
  rows.push(...findRows(id,groundView))
 }
 for(const key of Object.keys(goods))if(g[key]){
  rows.push(['Drop '+goods[key].toLowerCase()+' · '+g[key],canStore(id,key==='scrap'?2:1)?()=>{
   const target=groundPile();if(!canStore(target,key==='scrap'?2:1))return groundView();transfer(g,g.free.kit.piles[target].stock,key,groundView)
  }:null])
  if(isCountySandbox()&&groundBatchInfo(id,key,true).max>1)rows.push(['Store batch · '+goods[key],shelterQuiet()?()=>groundBatchQuote(id,key,true):null])
 }
 rows.push(['Drop equipment',()=>gearMenu()])
 for(const kid of kitIds('pack'))if(['storageCrate','storageBox'].includes(g.free.kit.items[kid].type)){
  const o=g.free.kit.items[kid];rows.push(['Place '+patterns[o.type][0].toLowerCase(),!p?.kind&&shelterQuiet()&&storageLoad(id)<=storageCap(o.type)?()=>putContainer(kid):null])
 }
 if(p?.kind&&isCountySandbox())rows.push(['Mark container',storageLabelAccess(id,p)?()=>storageLabelMenu(id):null])
 if(p?.kind)rows.push(['Pack up empty '+patterns[p.kind][0].toLowerCase(),storageLoad(id)===0&&shelterQuiet()?()=>takeContainer(id):null])
 show('gear','<small>'+loadText()+'</small><h2>'+(p?.kind?(isCountySandbox()&&storageLabelText(p)?storageLabelText(p)+' · ':'')+patterns[p.kind][0]:'On the ground')+'</h2><p>'+(p?.kind?'Stored '+storageLoad(id)+'/'+storageCap(p.kind)+' load. Empty containers remain placed.':p?isCountySandbox()?'Within reach · '+lootSnapshot(p.stock).total+' loose supplies.':'Within reach. Pick up one item at a time.':'Leave a bundle at your feet. Come back to the same spot to collect it.')+'</p>',rows,'',isCountySandbox()?groundLayout:null)
}

function findRows(place,back,at=null){
 const owner=g,b=g.free,k=b.kit
 return kitIds(place).map(id=>{
  const o=k.items[id],p=patterns[o.type]
  return ['Take '+p[0].toLowerCase()+'<small>'+p[2]+' load · '+kitHint(o)+'</small>'+itemIcon(o.type),()=>{
   if(at&&(g!==owner||g.free!==b))return play()
   if(at&&(!at()||b.kit!==k||k.items[id]!==o))return back()
   if(o.place===place)kitMove(id,'pack')
   back()
  }]
 })
}

function itemIcon(type){
 const key=kitIcons[type]?type:patterns[type][1],line=kitIcons[key],markup=ABSENTUI.icons[key]||'<path d="'+line+'"/>'
 return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+markup+'</svg>'
}

function loadText(){return 'Load '+loadUnits()+' / '+kitCapacity()+(heavy()?' · Heavy':'')}

function kitLabel(slot){
 const o=worn(slot)
 return o?patterns[o.type][0]+(o.left===0&&patterns[o.type][3]?' · Broken':''):'—'
}

function kitSummary(){
 return '<div class="kitSlots">'+slots11.map(slot=>'<div><small>'+slot+'</small>'+kitLabel(slot)+'</div>').join('')+'</div>'
}

function orderedPack(){
 const k=g.free.kit,ids=kitIds('pack'),kept=(Array.isArray(k.order)?k.order:[]).filter((id,i,a)=>ids.includes(id)&&a.indexOf(id)===i)
 return [...kept,...ids.filter(id=>!kept.includes(id))]
}

function savePackOrder(ids){
 const k=g.free.kit,actual=kitIds('pack'),valid=ids.filter((id,i)=>actual.includes(id)&&ids.indexOf(id)===i)
 if(valid.length!==actual.length)return false
 k.order=valid;save();return true
}

function loadSorter(){
 if(typeof Sortable!=='undefined')return Promise.resolve(Sortable)
 if(typeof document.createElement!=='function')return Promise.resolve(null)
 if(!sorterLoad)sorterLoad=new Promise(resolve=>{
  const script=document.createElement('script');script.src='vendor/sortable-1.15.7.min.js'
  script.onload=()=>resolve(typeof Sortable==='undefined'?null:Sortable)
  script.onerror=()=>{script.remove();sorterLoad=null;resolve(null)}
  document.head.appendChild(script)
 })
 return sorterLoad
}

function organizePack(){
 const owner=g,ids=orderedPack(),k=g.free.kit
 const list='<div id="packSort" class="packSort">'+ids.map((id,index)=>{
  const o=k.items[id],name=patterns[o.type][0]
  return '<div class="packSortRow" data-id="'+safe(id)+'"><button type="button" class="sortGrip" aria-label="Drag to reorder '+safe(name)+'">☰</button><span>'+safe(name)+'</span><button type="button" data-move="-1" aria-label="Move '+safe(name)+' up" '+(index===0?'disabled':'')+'>↑</button><button type="button" data-move="1" aria-label="Move '+safe(name)+' down" '+(index===ids.length-1?'disabled':'')+'>↓</button></div>'
 }).join('')+'</div>'
 show('gear','<small>Equipment order</small><h2>Organise pack</h2><p>Drag the handle or use the arrows. This changes display order only; equipment, weight and supplies stay where they are.</p>',[['Back to inventory',()=>gearMenu()]],list)
 const listEl=$('packSort')
 if(!listEl?.querySelectorAll)return
 const readOrder=()=>[...listEl.querySelectorAll('.packSortRow')].map(row=>row.dataset.id)
 const move=(id,dir)=>{if(g!==owner||g.free.kit!==k)return;const a=readOrder(),i=a.indexOf(id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];savePackOrder(a);organizePack()}
 for(const button of listEl.querySelectorAll('[data-move]'))button.onclick=()=>move(button.closest('.packSortRow').dataset.id,+button.dataset.move)
 loadSorter().then(S=>{
  if(!S||g!==owner||g.free.kit!==k||$('packSort')!==listEl||!listEl.isConnected)return
  packSorter=S.create(listEl,{handle:'.sortGrip',draggable:'.packSortRow',animation:130,forceFallback:true,fallbackTolerance:3,delayOnTouchOnly:true,delay:60,touchStartThreshold:4,onEnd:()=>{if(g===owner&&g.free.kit===k){savePackOrder(readOrder());setTimeout(()=>{if(g===owner&&listEl.isConnected)organizePack()},0)}}})
 })
}

function itemThumbnail(key){return itemArt[key]?'<img class="item-thumb" alt="" src="vendor/item-art/'+itemArt[key]+'.png">':''}

function stackMenu(key,group){
 if(!Object.hasOwn(goods,key))return gearMenu(group)
 const label=goods[key],unit=key==='scrap'?2:1,rows=[...(group==='Pack'?[]:[['Back to inventory',()=>gearMenu(group)]]),['Back to pack',fieldPack],['Resume',play]]
 if(key==='food'||key==='water'){
  const food=key==='food',need=food?'hunger':'thirst'
  rows.push([food?'Eat one meal':'Drink one bottle',g[key]>0&&g[need]>=1?()=>{
   if(g[key]>0&&g[need]>=1){g[key]--;trackIntake(food?'tin':'water');g[need]=Math.max(0,g[need]-65);save()}stackMenu(key,group)
  }:null])
 }
 if(key==='kits')rows.push(['First aid',firstAid])
 const loc=pileNear()
 rows.push(['Drop one',g[key]>0&&canStore(loc,unit)?()=>{
  if(!g[key]||!canStore(pileNear(),unit))return stackMenu(key,group)
  const id=groundPile();if(!canStore(id,unit))return stackMenu(key,group)
  transfer(g,g.free.kit.piles[id].stock,key,()=>stackMenu(key,group))
 }:null],['Ground · Pick up / drop',groundView])
 show('gear','<small>Carried resource · '+stackGroups[key]+'</small><h2>'+label+'</h2><div class="resource-stack">'+itemThumbnail(key)+'<strong>'+g[key]+'</strong><span>Carried · '+(g[key]*unit)+' load</span></div><p>Each unit is the same saved resource used by the existing survival actions. Drop or use individual units.</p>',rows)
}

function gearSession(){if(g!==gearScrollOwner){gearScrollOwner=g;gearLastGroup='All';gearScrollPositions.clear()}}

function saveGearScroll(group){if(ui.firstElementChild)gearScrollPositions.set(group,ui.firstElementChild.scrollTop||0)}

function openGear(){gearSession();gearMenu(gearLastGroup)}

function gearMenu(group='All'){
 if(group==='Pack')return fieldPack()
 if(group==='Review')return packReviewMenu()
 if(group==='Directory')return itemDirectory()
 gearSession();gearLastGroup=group
 const owner=g,k=g.free.kit,all=orderedPack(),pinned=Object.values(k.slots)
 const groups=['All','Worn','Tools','Clothes','Care','Food','Water','Materials']
 const matches=(o,g)=>g==='Tools'?['Weapon','Back'].includes(o):g==='Clothes'?['Torso','Head','Feet'].includes(o):g===o
 const searching=group==='Search',stocks=Object.keys(stackGroups).filter(key=>g[key]>0).map(key=>'stack:'+key)
 const stockMatch=id=>group==='All'||stackGroups[id.slice(6)]===group
 const items=()=>searching?ABSENTLib.searchItems([...all.map(id=>{const p=patterns[k.items[id].type];return {id,name:p[0],kind:p[1],detail:p[5]}}),...stocks.map(id=>{const key=id.slice(6);return {id,name:goods[key],kind:stackGroups[key],detail:'Carried resource'}})],gearQuery):group==='Worn'?pinned:group==='All'?[...stocks,...all]:[...stocks.filter(stockMatch),...all.filter(id=>matches(patterns[k.items[id].type][1],group))]
 const itemRows=list=>list.map(id=>{
  if(id.startsWith('stack:')){const key=id.slice(6),icon=itemThumbnail(key)||(ABSENTUI.filled[key]?'<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">'+ABSENTUI.filled[key]+'</svg>':'');return [goods[key]+'<small>'+g[key]+' carried · '+g[key]*(key==='scrap'?2:1)+' load</small>'+icon,()=>{saveGearScroll(group);stackMenu(key,group)}]}
  const o=k.items[id],slot=slots11.find(a=>k.slots[a]===id)
  return [patterns[o.type][0]+'<small>'+(slot||'In pack')+' · '+kitHint(o)+'</small>'+(itemThumbnail(o.type)||itemIcon(o.type)),()=>{saveGearScroll(group);itemMenu(id,group)}]
 })
 const hint=list=>list.length?(searching?list.length+' equipment or resource result'+(list.length===1?'':'s')+'. Tap to use, equip or drop.':'Tap an item to use, equip or drop it.'):searching?'No matching equipment.':'No items in this category yet.'
 const rows=[['Back to pack',()=>{saveGearScroll(group);fieldPack()}],['Resume',()=>{saveGearScroll(group);play()}],['Organise pack',()=>{saveGearScroll(group);organizePack()}],['Search equipment',()=>{saveGearScroll(group);if(searching)gearQuery=$('gearSearch').value.trim().slice(0,80);else gearQuery='';gearMenu('Search')}],['Quick item directory',()=>{saveGearScroll(group);dirQuery='';itemDirectory()}]]
 for(const name of groups)rows.push([name+' · '+(name==='Worn'?pinned.length:name==='All'?all.length+stocks.length:all.filter(id=>matches(patterns[k.items[id].type][1],name)).length+stocks.filter(id=>stackGroups[id.slice(6)]===name).length),name===group?null:()=>{saveGearScroll(group);gearMenu(name)}])
 const list=items(),result=itemRows(list)
 show('gear','<small>'+loadText()+'</small><h2>'+group+'</h2>'+(searching?'<label>Find equipment<input id="gearSearch" type="search" maxlength="80" value="'+safe(gearQuery)+'" placeholder="Name, type or use"></label>':group==='Worn'?kitSummary():'')+'<p id="gearResultHint" aria-live="polite">'+hint(list)+'</p>',[...rows,...result],'',gearLayout(groups.length,searching))
 if(ui.firstElementChild)ui.firstElementChild.scrollTop=gearScrollPositions.get(group)||0
 if(searching){
  const input=$('gearSearch')
  const refresh=()=>{if(g!==owner||mode!=='gear'||$('gearSearch')!==input||!ui.querySelector)return;const holder=ui.querySelector('.gear-items .choice-grid');if(!holder)return;gearQuery=input.value.trim().slice(0,80);const matches=items(),next=itemRows(matches);actions=[...rows,...next].map(b=>b[1]);holder.innerHTML=next.map((b,i)=>choiceButton(b,rows.length+i)).join('');$('gearResultHint').textContent=hint(matches)}
  input.oninput=refresh
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();refresh()}}
 }
}

function itemMenu(id,group){
 const k=g.free.kit,o=k.items[id]
 if(!o||o.place!=='pack')return gearMenu(group)
 const p=patterns[o.type],slot=slots11.find(a=>k.slots[a]===id)
 const rows=[[group==='Pack'?'Back to pack':'Back',()=>gearMenu(group)],['Resume',play]]
 if(isCountySandbox()&&o.type==='fishRaw'&&!expired(o))rows.push(['Prepare this fish',()=>fishPackDetail(id,o,()=>itemMenu(id,group))])
 if(isCountySandbox()&&o.type==='flashlight'){rows.push([g.free.flashlightOn===id?'Switch lamp off':'Switch lamp on',flashlightCharge(o)>0||g.free.flashlightOn===id?()=>{toggleFlashlight(id);itemMenu(id,group)}:null],['Fit spare lamp battery · 5 min',flashlightCharge(o)===0&&lampBatteryIds().length?()=>{replaceFlashBattery(id);itemMenu(id,group)}:null])}
 const fit=(title,a)=>rows.push([title,o.left||!p[3]?()=>{fitItem(id,a);gearMenu(group)}:null])
 if(slot)rows.push(['Unequip',!g.impact?()=>{unclip(id);save();itemMenu(id,group)}:null])
 if(p[1]==='Weapon'){
  if(slot!=='Main')fit(slot==='Off hand'?'Swap to main':'Equip main','Main')
  if(!slot)fit('Keep in off hand','Off hand')
 }else if(['Care','Food'].includes(p[1])){
  const use=useReason(o)
  rows.push([use||'Use now',use?null:()=>{kitUse(id);gearMenu(group)}])
  if(!slot&&!expired(o))fit('Clip to belt','Belt')
  if(expired(o))rows.push(['Discard spoiled food',()=>{unclip(id);delete k.items[id];recalcKit();save();gearMenu(group)}])
 }else if(!['Water','Materials'].includes(p[1])&&!slot)fit('Wear',''+p[1])
 if(o.left<p[3]&&p[1]!=='Care')rows.push(['Repair · 1 scrap',g.scrap&&!g.impact?()=>{
  if(g.scrap>0&&o.left<p[3]){g.scrap--;o.left=Math.min(p[3],o.left+Math.ceil(p[3]/2));fieldLog('Repaired '+p[0].toLowerCase()+'.');save()}
  itemMenu(id,group)
 }:null])
 rows.push(['Drop here',!g.impact?()=>{kitMove(id,groundPile());groundView()}:null])
 show('gear','<small>'+p[1]+' · '+p[2]+' load</small><h2>'+(itemThumbnail(o.type)||itemIcon(o.type))+' '+p[0]+'</h2><p>'+kitHint(o)+(slot?' · '+slot:'')+'</p><p>'+p[5]+'</p>'+(p[1]==='Back'?'<p>Capacity '+p[4]+'. Without a working pack you can comfortably carry five.</p>':''),rows)
}

function expired(o){return o.until&&o.until<=g.free.minutes}

function useReason(o){
 const k=g.free.kit
 if(o.until)return expired(o)?'Spoiled':o.type==='fishRaw'?(isCountySandbox()?'Cooking required':'Cook at Red Pine first'):g.hunger>=1||['pear','apple','banana','berries','produce'].includes(o.type)&&g.thirst>=1?'':'Already full'
 if(o.type==='tabs')return g.hp===3?'No injuries':k.ease>g.free.minutes?'Already active':''
 if(o.type==='meds')return fever()?'':'No fever'
 return k.risk==null?'No exposed wound':fever()?'Fever has set in':''
}

function quickRows(){
 const k=g.free.kit,rows=[],spare=worn('Off hand'),belt=worn('Belt')
 if(spare)rows.push(['Swap · '+kitLabel('Off hand'),spare.left&&!g.impact?()=>{fitItem(k.slots['Off hand'],'Main');play()}:null])
 if(belt)rows.push(['Belt · '+kitLabel('Belt'),useReason(belt)?null:()=>{kitUse(k.slots.Belt);play()}])
 return rows
}

function kitCare(){
 const k=g.free.kit
 return kitIds('pack').filter(id=>patterns[k.items[id].type][1]==='Care').map(id=>['Use '+patterns[k.items[id].type][0].toLowerCase(),useReason(k.items[id])?null:()=>{kitUse(id);firstAid()}])
}

function rigTool(bones,x,z,angle,floor){
 const item=readyWeapon()
 if(!item)return
 const a=item.type,hand=atBone(bones[12],0,0,-.32)
 const hit=ease(Math.min((.34-g.swing)/.095,g.swing/.245))
 const len={bar:.76,blade:.34,axe:.78,hammer:.46,club:.59}[a]
 const pt=(t,side=0)=>{
  const u=hand[0]+side+.145*t*(1-hit),d=hand[1]-t*(.48+.51*hit)
  return [x+u*Math.cos(angle)+d*Math.sin(angle),z-u*Math.sin(angle)+d*Math.cos(angle),floor+hand[2]+t*(.87-.93*hit)]
 }
 const steel=0x92958e
 beam(pt(-.105),pt(len),a==='club'?.05:.029,a==='bar'?0x993c27:0x825638)
 if(a==='blade')beam(pt(.075),pt(len),.046,steel)
 if(a==='bar')beam(pt(len),pt(len-.09,.13),.034,steel)
 if(a==='axe'||a==='hammer'){
  beam(pt(len,-.09),pt(len,.20),.069,steel)
  if(a==='axe')beam(pt(len-.165,.205),pt(len+.09,.205),.058,0x555955)
 }
}

function resetPackFilter(){packFilterOwner=g;packFilterQuery='';packFilterKind='All'}

function packKind(type){const kind=patterns[type][1];return kind==='Weapon'?'Tools':kind==='Back'?'Packs':['Head','Torso','Feet'].includes(kind)?'Clothes':kind}

function packStackArt(key){
 return itemThumbnail(key)||(ABSENTUI.filled[key]?'<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">'+ABSENTUI.filled[key]+'</svg>':key==='parts'?'<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="11" y="12" width="22" height="20" rx="3" fill="#c69d59"/><rect x="17" y="4" width="4" height="10" fill="#cbd2ca"/><rect x="25" y="4" width="4" height="10" fill="#cbd2ca"/><path d="M16 22h12M19 17l7 10" stroke="#5d4730" stroke-width="2"/></svg>':'<span class="empty-slot" aria-hidden="true">•</span>')
}

function packWeightRows(b=g.free){
 const k=b.kit,rows=[]
 for(const key of Object.keys(goods)){const amount=g[key]||0;if(amount>0)rows.push({id:'stack:'+key,key,name:goods[key],weight:amount*(key==='scrap'?2:1),amount,slot:null,goal:packGoalValue(key,b)})}
 for(const id of orderedPack()){
  const o=k.items[id],p=patterns[o.type]
  if(o.place==='pack'&&p[2]>0)rows.push({id,name:p[0],weight:p[2],slot:slots11.find(a=>k.slots[a]===id)||null,amount:1,goal:0,type:o.type})
 }
 return rows.sort((a,c)=>c.weight-a.weight||a.name.localeCompare(c.name)||a.id.localeCompare(c.id))
}

function packMaintenanceRows(b=g.free){
 const k=b.kit
 return orderedPack().map(id=>{const o=k.items[id],p=patterns[o.type];if(!p[3]||p[1]==='Care'||o.left>=p[3])return null
  const slot=slots11.find(a=>k.slots[a]===id)||null,ratio=Math.max(0,o.left)/p[3]
  return {id,name:p[0],left:o.left,max:p[3],slot,ratio,critical:!!slot&&ratio<=.25}
 }).filter(Boolean).sort((a,c)=>Number(c.critical)-Number(a.critical)||Number(!!c.slot)-Number(!!a.slot)||a.ratio-c.ratio||a.name.localeCompare(c.name))
}

function packCapacityOptions(b=g.free){
 const k=b.kit,load=loadUnits()
 return orderedPack().filter(id=>patterns[k.items[id].type][1]==='Back').map(id=>{
  const o=k.items[id],p=patterns[o.type],capacity=o.left>0?p[4]:5
  return {id,name:p[0],capacity,excess:Math.max(0,load-capacity),current:k.slots.Back===id,usable:o.left>0,left:o.left,max:p[3]}
 }).sort((a,c)=>Number(c.current)-Number(a.current)||c.capacity-a.capacity||c.left-a.left)
}

function packReviewCapacityQuote(row){
 const b=g.free,k=b.kit,o=k.items[row.id],owner=g,again=packReviewMenu
 if(!o||!slotEligible(o,'Back'))return again()
 const capacity=packCapacityOptions(b).find(q=>q.id===row.id),quotedLoad=loadUnits(),quotedOld=kitCapacity()
 if(!capacity||capacity.current)return again()
 show('gear','<small>Pack · Actual carrying capacity</small><h2>Equip '+safe(capacity.name)+'?</h2><p>Load stays '+loadUnits()+'. Capacity '+kitCapacity()+' → '+capacity.capacity+' · '+(capacity.excess?'Heavy by '+capacity.excess:'Within capacity')+'.</p><p>The current pack stays in your inventory. A worn-out bag falls back to five capacity. This action does not discard or create supplies.</p>',[['Back to pack review',again],['Equip this backpack',()=>{
  if(g!==owner||g.free!==b||k.items[row.id]!==o||!slotEligible(o,'Back'))return again()
  if(loadUnits()!==quotedLoad||kitCapacity()!==quotedOld||JSON.stringify(packCapacityOptions(b).find(q=>q.id===row.id))!==JSON.stringify(capacity))return packReviewCapacityQuote(row)
  fitItem(row.id,'Back');again()
 }]])
}

function packReviewMenu(){
 if(!isCountySandbox())return fieldPack()
 const b=g.free,load=loadUnits(),capacity=kitCapacity(),weight=packWeightRows(b),maintenance=packMaintenanceRows(b),bags=packCapacityOptions(b),owner=g
 const rows=[['Back to pack',fieldPack],['Resume',play]],valid=()=>g===owner&&g.free===b
 for(const q of weight)rows.push(['Load · '+safe(q.name)+'<small>'+q.weight+' load'+(q.amount>1?' · '+q.amount+' units':'')+(q.slot?' · Equipped '+safe(q.slot):q.goal?' · Goal '+q.goal:'')+'</small>',()=>{if(!valid())return fieldPack();if(q.key)return stackMenu(q.key,'Review');return itemMenu(q.id,'Review')}])
 for(const q of maintenance)rows.push(['Condition · '+safe(q.name)+'<small>'+q.left+'/'+q.max+(q.slot?' · '+safe(q.slot):' · In pack')+(q.critical?' · Critical wear':'')+'</small>',()=>valid()?itemMenu(q.id,'Review'):fieldPack()])
 for(const q of bags)rows.push(['Backpack · '+safe(q.name)+'<small>'+q.capacity+' capacity · '+(q.excess?'Heavy by '+q.excess:'Within capacity')+(q.current?' · Worn':'')+(q.usable?'':' · Broken')+'</small>',valid()&&q.usable&&!q.current?()=>packReviewCapacityQuote(q):null])
 const cards='<div class="base-summary"><div><small>Load</small><strong>'+load+'</strong></div><div><small>Capacity</small><strong>'+capacity+'</strong></div><div><small>Over capacity</small><strong>'+Math.max(0,load-capacity)+'</strong></div></div>'
 show('pack','<small>Survivor · Actual carried gear</small><h2>Pack review</h2>'+cards,rows,'',{shell:'pack-review-shell',tabs:true,groups:[
  {title:'Weight',kind:'cold-take',match:s=>s.startsWith('Load ·'),intro:'<p>Heaviest actual carried items and stacks first. Equipped pieces and selected resource goals are marked; nothing is dropped automatically.</p>'},
  {title:'Condition',kind:'cold-store',match:s=>s.startsWith('Condition ·'),intro:maintenance.length?'<p>Damaged gear, most critical equipped items first. Select an item to use its existing repair actions.</p>':'<p>No damaged durable equipment carried.</p>'},
  {title:'Backpacks',kind:'cold-settings',match:s=>s.startsWith('Backpack ·'),intro:bags.length?'<p>Compare actual carrying capacity at the current load. Broken bags fall back to five capacity; old bags remain carried when you equip another.</p>':'<p>No backpack carried. Base capacity is five.</p>'},{dock:true,match:()=>true}]})
}

function packItemRows(){
 const k=g.free.kit
 const card=(id,kind,name,detail,art)=>'<span class="pack-item" data-pack-key="'+safe(id)+'" data-kind="'+safe(kind)+'" data-name="'+safe(name)+'" data-detail="'+safe(detail)+'">'+art+'<strong>'+safe(name)+'</strong><small>'+safe(detail)+'</small></span>'
 const stacks=Object.keys(stackGroups).filter(key=>g[key]>0).map(key=>[card('stack:'+key,stackGroups[key],goods[key],g[key]+' carried',packStackArt(key)),()=>stackMenu(key,'Pack')])
 const gear=orderedPack().map(id=>{const o=k.items[id],p=patterns[o.type],slot=slots11.find(a=>k.slots[a]===id);return [card(id,packKind(o.type),p[0],(slot||'In pack')+' · '+kitHint(o),itemThumbnail(o.type)||itemIcon(o.type)),()=>itemMenu(id,'Pack')]})
 return [...stacks,...gear]
}

function packFilterMarkup(){
 return '<div class="pack-filter"><label>Find item<input id="packFind" aria-label="Find item" type="search" maxlength="80" placeholder="Search carried items" value="'+safe(packFilterQuery)+'"></label><label>Category<select id="packKind" aria-label="Category">'+packKinds.map(kind=>'<option'+(kind===packFilterKind?' selected':'')+'>'+kind+'</option>').join('')+'</select></label><div class="pack-filter-status"><p class="pack-result" id="packResult" aria-live="polite"></p><button type="button" id="packClear" hidden>Clear filters</button></div></div>'
}

function attachPackFilter(){
 const search=$('packFind'),kind=$('packKind'),result=$('packResult'),clear=$('packClear')
 if(!search||!kind||!result||!ui.querySelectorAll)return
 const cards=[...ui.querySelectorAll('.pack-item')],owner=g
 const update=()=>{
  if(g!==owner||$('packFind')!==search)return
  packFilterQuery=search.value.trim().slice(0,80);packFilterKind=packKinds.includes(kind.value)?kind.value:'All'
  const pool=cards.filter(card=>packFilterKind==='All'||card.dataset.kind===packFilterKind)
  const matches=packFilterQuery?new Set(ABSENTLib.searchItems(pool.map(card=>({id:card.dataset.packKey,name:card.dataset.name,kind:card.dataset.kind,detail:card.dataset.detail})),packFilterQuery)):new Set(pool.map(card=>card.dataset.packKey))
  for(const card of cards)card.closest('button').hidden=!matches.has(card.dataset.packKey)
  result.textContent=matches.size+' of '+cards.length+' carried item'+(cards.length===1?'':'s')+(matches.size?'':'. No matching items.');if(clear)clear.hidden=!packFilterQuery&&packFilterKind==='All'
 }
 const changed=()=>{update();const body=ui.querySelector?.('.pack-shell .tab-body');if(body)body.scrollTop=0;packScrollByTab.set(0,0)}
 search.oninput=changed;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();changed()}}
 kind.onchange=changed;if(clear)clear.onclick=()=>{if(g!==owner||$('packFind')!==search)return;search.value='';kind.value='All';changed()}
 update()
}

function slotEligible(o,slot){
 if(!o||o.place!=='pack'||g.impact)return false
 const p=patterns[o.type],group=p[1]
 return (!p[3]||o.left>0)&&!expired(o)&&(group===slot||group==='Weapon'&&['Main','Off hand'].includes(slot)||['Care','Food'].includes(group)&&slot==='Belt')
}

function slotPicker(slot,returnTo=null,backLabel='Back to equipment',guard=null){
 const back=returnTo||(()=>{panelTabs['pack-shell']=1;fieldPack()})
 if(!slots11.includes(slot)||guard&&!guard())return back()
 const k=g.free.kit,ids=orderedPack().filter(id=>slotEligible(k.items[id],slot))
 const rows=[[backLabel,back],['Resume',play],...ids.map(id=>{const o=k.items[id],p=patterns[o.type];return ['Equip '+p[0],()=>{if(guard&&!guard())return back();if(k.items[id]!==o||!slotEligible(k.items[id],slot))return slotPicker(slot,returnTo,backLabel,guard);fitItem(id,slot);back()}]})]
 show('gear','<small>Equipment · '+safe(slot)+'</small><h2>Choose equipment</h2><p>'+(ids.length?'Choose an item already in your pack. The item remains your property.':'No usable carried item fits this slot yet.')+'</p>',rows)
}

function packSlotRows(){
 const k=g.free.kit
 return slots11.map(slot=>{const id=k.slots[slot],o=k.items[id];return ['<span class="pack-slot">'+(o?itemThumbnail(o.type)||itemIcon(o.type):'<span class="empty-slot" aria-hidden="true">+</span>')+'<small>'+slot+'</small><strong>'+(o?kitLabel(slot):'Choose item')+'</strong></span>',o?()=>itemMenu(id,'Pack'):()=>slotPicker(slot)]})
}

function foodClockRows(b=g.free){
 if(!isCountySandbox()||!b?.kit)return []
 return Object.entries(b.kit.items).filter(([_,o])=>o?.place==='pack'&&patterns[o.type]?.[1]==='Food'&&Number.isFinite(o.until)&&o.until>0)
 .map(([id,o])=>({id,o,name:patterns[o.type][0],left:o.until-b.minutes,raw:o.type==='fishRaw',belt:b.kit.slots.Belt===id})).sort((a,c)=>a.left-c.left||a.id.localeCompare(c.id))
}

function foodClockReady(row,b){
 return g.free===b&&b.kit.items[row.id]===row.o&&row.o.place==='pack'&&!expired(row.o)&&!row.raw&&!useReason(row.o)
}

function foodClockEat(row,b){
 if(foodClockReady(row,b))kitUse(row.id)
 foodClockMenu()
}

function foodClockDiscard(b,records){
 if(g.free!==b||!records.length||records.some(row=>b.kit.items[row.id]!==row.o||row.o.place!=='pack'||!expired(row.o)))return foodClockMenu()
 for(const row of records){unclip(row.id);delete b.kit.items[row.id]}
 recalcKit();fieldLog('Discarded '+records.length+' spoiled carried food portion'+(records.length===1?'':'s')+'.');save();foodClockMenu()
}

function foodClockDiscardQuote(b,records){
 if(g.free!==b)return foodClockMenu()
 show('gear','<small>Pack · Spoiled food</small><h2>Discard '+records.length+' spoiled portion'+(records.length===1?'':'s')+'?</h2><p>'+records.map(row=>safe(row.name)).join(' · ')+'</p><p>Only these exact expired carried records will be removed. Fresh or stored food stays in place. This does not provide any resources.</p>',[['Back to food clock',foodClockMenu],['Discard '+records.length+' spoiled portions',()=>foodClockDiscard(b,records)]])
}

function localFishStation(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const b=g.free,h=firInside(g.p),r=countyRoomInterior(),minutes=skillMinutes('cooking',20)
 if(r){
  const powered=m=>countyStovePowered(r,m,b)
  const reason=!r.roofed?'Roof is not sheltered':!countyStoveNear(r)?'Approach the right-wall stove':!countyStoveSecure(r,b)?'Secure the door and hatch':!shelterQuiet()?'Clear nearby danger':!b.countyStoves?.[r.site]?'Fit the road stove first':!powered(minutes)?'Not enough active stove heat':''
  return {key:'road:'+r.site,name:r.name,room:r,house:null,powered,reason}
 }
 if(h){
  const powered=m=>g.free===b&&houseCookAccess(h)&&houseStovePowered(h,m)
  const reason=!houseCookNear(h)?'Approach the cooking counter':!shelterQuiet()?'Clear nearby danger':!firState(h)?.stove?'Fit the portable stove first':!powered(minutes)?'Not enough active stove heat':''
  return {key:'home:'+h.name,name:h.name,room:null,house:h,powered,reason}
 }
 if(nearby()===0){const powered=()=>g.free===b&&nearby()===0&&shelterQuiet();return {key:'diner',name:'Red Pine',room:null,house:null,powered,reason:powered()?'':'Clear nearby danger'}}
 return null
}

function fishPackDetail(id,o,back,backLabel='Back to item'){
 const owner=g,b=g.free,k=b.kit,station=localFishStation(),minutes=skillMinutes('cooking',20)
 const current=()=>g===owner&&g.free===b&&k.items[id]===o&&o.place==='pack'&&o.type==='fishRaw'&&!expired(o)
 if(!current())return back()
 const readiness=()=>{
  const now=localFishStation()
  if(!current()||!station||!now||now.key!==station.key)return 'No local cooking station'
  return now.reason||(!now.powered(minutes)?'Not enough active stove heat':g.water<1?'Need one clean water':o.until<=b.minutes+minutes?'Fish will spoil before cooking finishes':!canAffordRest(minutes)?'Eat or drink first':'')
 }
 const reason=readiness(),open=()=>{const now=localFishStation();return !!(current()&&station&&now?.key===station.key&&!now.reason&&now.powered(skillMinutes('cooking',20)))}
 show('gear','<small>Pack · Cooking required</small><h2>'+safe(patterns[o.type][0])+'</h2><p>'+kitHint(o)+' · Not ready to eat.</p><p>Local station · '+(station?safe(station.name):'None')+'<br>'+'Clean water '+g.water+' · Cooking '+minutes+' min</p>'+(reason?'<p>'+safe(reason)+'</p>':'<p>One carried bottle · '+timePreview(minutes)+'</p>'),[
  [backLabel,back],['Cook this fish · '+minutes+' min',reason?null:()=>{if(readiness()||skillMinutes('cooking',20)!==minutes)return fishPackDetail(id,o,back,backLabel);fishCookingStep(b,id,o,minutes);fieldLog('Cooked the fish at '+station.name+'.');save();back()}],
  ['Open local cooking station',open()?()=>{if(!open())return fishPackDetail(id,o,back,backLabel);cookFish(station.house,station.room,back)}:null],['Resume',play]])
}

function foodClockRawInfo(b,row){
 if(g.free!==b||b.kit.items[row.id]!==row.o||row.o.place!=='pack'||expired(row.o))return foodClockMenu()
 fishPackDetail(row.id,row.o,foodClockMenu,'Back to food clock')
}

function foodClockMenu(){
 if(!isCountySandbox())return fieldPack()
 const b=g.free,records=foodClockRows(b),spoiled=records.filter(row=>row.left<=0),raw=records.filter(row=>row.left>0&&row.raw),fresh=records.filter(row=>row.left>0&&!row.raw),next=fresh.find(row=>!row.belt&&foodClockReady(row,b)),rows=[['Back to pack',fieldPack],['Resume',play]]
 const desc=row=>row.name.toLowerCase()+' · '+kitHint(row.o)+(row.belt?' · Belt':'')
 if(next)rows.push(['Eat next · '+desc(next),()=>{if(foodClockRows(b).find(row=>row.left>0&&!row.raw&&!row.belt&&foodClockReady(row,b))?.id===next.id)foodClockEat(next,b);else foodClockMenu()}])
 for(const row of fresh)rows.push(['Eat '+desc(row),foodClockReady(row,b)?()=>foodClockEat(row,b):null])
 for(const row of raw)rows.push(['Needs cooking · '+desc(row),()=>foodClockRawInfo(b,row)])
 for(const row of spoiled)rows.push(['Discard spoiled '+desc(row),()=>foodClockDiscardQuote(b,[row])])
 if(spoiled.length>1)rows.push(['Discard all '+spoiled.length+' spoiled portions',()=>foodClockDiscardQuote(b,spoiled)])
 const cards='<div class="base-summary"><div><small>Ready to eat</small><strong>'+fresh.length+'</strong></div><div><small>Needs cooking</small><strong>'+raw.length+'</strong></div><div><small>Spoiled</small><strong>'+spoiled.length+'</strong></div><div><small>Sealed meals</small><strong>'+g.food+'</strong></div></div>'
 show('gear','<small>Pack · Perishable food</small><h2>Food clock</h2>'+cards+'<details class="base-context"><summary>Use the shortest freshness first</summary><p>Only actual carried food with a freshness deadline is listed, earliest expiry first. Eat next skips the emergency belt item, raw fish, spoiled food and items you cannot use. Select the individual item if you want to eat it instead. Stored food and sealed meals remain separate.</p></details>',rows,'',{shell:'food-clock-shell',tabs:true,groups:[{title:'Eat',kind:'cold-take',match:s=>s.startsWith('Eat '),intro:fresh.length?'':'<p>No fresh ready-to-eat food carried.</p>'},{title:'Cook',kind:'cold-store',match:s=>s.startsWith('Needs cooking'),intro:raw.length?'':'<p>No fresh raw food carried.</p>'},{title:'Spoiled',kind:'cold-settings',match:s=>s.startsWith('Discard '),intro:spoiled.length?'':'<p>No spoiled food carried.</p>'},{dock:true,match:()=>true}]})
}

function packConsume(owner,key,back=fieldPack){
 if(g!==owner||!g.free||!['food','water'].includes(key))return
 const need=key==='food'?'hunger':'thirst'
 if(g[key]<1||g[need]<1)return back()
 const before=g[need]
 g[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,before-65)
 if(!isCountySandbox())return play()
 packUseFeedback={owner,text:(key==='food'?'Ate one meal':'Drank one bottle')+' · '+(need==='hunger'?'Hunger ':'Thirst ')+Math.floor(g[need])+'% · '+g[key]+' left'}
 save();back()
}

const ABSENT_INVENTORY_BUILD="4300-1"
//# sourceMappingURL=../tools/toolchain/inventory-runtime-v1.js.map
