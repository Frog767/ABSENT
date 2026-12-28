// Keep the cache inside ABSENT. Other projects can share this Pages origin.
const prefix='absent-blackwater-',version=prefix+'4360-1'
const local=path=>new URL(path,self.registration.scope).href
const root=local('./'),shell=local('index.html'),core=local('vendor/game-core-v1.js'),shaders=local('vendor/world-shaders-v1.js'),actors=local('vendor/actor-render-v1.js'),motion=local('vendor/motion-math-v1.js'),nearest=local('vendor/nearest-pile-v1.js'),survival=local('vendor/survival-clock-v1.js'),infected=local('vendor/infected-ai-v1.js'),audioRuntime=local('vendor/audio-runtime-v1.js'),fieldPlanning=local('vendor/field-planning-v1.js'),inventoryRuntime=local('vendor/inventory-runtime-v1.js'),shelterRuntime=local('vendor/shelter-runtime-v1.js'),routeRuntime=local('vendor/route-runtime-v1.js'),build=version.slice(prefix.length)
const htmlBuild=text=>text.match(/<meta name="absent-build" content="([^"]+)">/)?.[1]
const coreBuild=text=>text.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)?.[1]
const actorBuild=text=>text.match(/const ABSENT_ACTOR_BUILD=['"]([^'"]+)['"]/)?.[1]
const shaderBuild=text=>text.match(/const ABSENT_SHADER_BUILD=['"]([^'"]+)['"]/)?.[1]
const motionBuild=text=>text.match(/const ABSENT_MOTION_MATH_VERSION=['"]([^'"]+)['"]/)?.[1]
const nearestBuild=text=>text.match(/const ABSENT_NEAREST_PILE_VERSION=['"]([^'"]+)['"]/)?.[1]
const survivalBuild=text=>text.match(/const ABSENT_SURVIVAL_BUILD=['"]([^'"]+)['"]/)?.[1]
const infectedBuild=text=>text.match(/const ABSENT_INFECTED_BUILD=['"]([^'"]+)['"]/)?.[1]
const audioBuild=text=>text.match(/const ABSENT_AUDIO_BUILD=['"]([^'"]+)['"]/)?.[1]
const fieldPlanningBuild=text=>text.match(/const ABSENT_FIELD_PLANNING_BUILD=['"]([^'"]+)['"]/)?.[1]
const inventoryBuild=text=>text.match(/const ABSENT_INVENTORY_BUILD=['"]([^'"]+)['"]/)?.[1]
const shelterBuild=text=>text.match(/const ABSENT_SHELTER_BUILD=['"]([^'"]+)['"]/)?.[1]
const routeBuild=text=>text.match(/const ABSENT_ROUTE_BUILD=['"]([^'"]+)['"]/)?.[1]
const clips=Array.from({length:29},(_,i)=>local('voices/'+i+'.mp3'))
const files=['vendor/startup-panel-v1.js','vendor/rain-collector-v1.js','vendor/RAIN_COLLECTOR_NOTICES.txt','vendor/item-art/cloth.png','vendor/item-art/hammer.png','vendor/item-art/toolPliers.png','vendor/item-art/toolSaw.png','vendor/item-art/workHammer.png','vendor/item-art/tirePump.png','vendor/item-art/safetyCanister.png','vendor/item-art/storageBox.png','vendor/item-art/gloves.png','vendor/item-art/wateringCan.png','vendor/item-art/produce.png','vendor/item-art/fuel.png','vendor/item-art/kits.png','vendor/item-art/raw.png','vendor/item-art/rubberBoots.png','vendor/item-art/stew.png','vendor/item-art/pear.png','vendor/item-art/apple.png','vendor/item-art/banana.png','vendor/item-art/roll.png','vendor/fifth-items-v1.js','vendor/item-art/can_rusted.png','vendor/item-art/metal_jerrycan_green.png','vendor/item-art/plastic_crate_02.png','vendor/item-art/russian_food_cans_01.png','vendor/fifth-interiors-v1.js','vendor/fifth-street-v1.js','vendor/FIFTH_MODEL_NOTICES.txt','vendor/fifth-world-surfaces-v1.png','vendor/FIFTH_WORLD_NOTICES.txt','vendor/absent-title-art-v1.jpg','vendor/interface-materials/black_painted_planks.png','vendor/interface-materials/brown_leather.png','vendor/interface-materials/denim_fabric_03.png','vendor/interface-materials/fabric_leather_01.png','vendor/interface-materials/metal_plate_02.png','vendor/INTERFACE_MATERIAL_NOTICES.txt','manifest.webmanifest','app-180.png','app-192.png','app-512.png','vendor/game-libs-v8.js','vendor/THIRD_PARTY_NOTICES.txt','vendor/field-assets-v1.js','vendor/FIELD_ASSET_NOTICES.txt','vendor/props-v2.js','vendor/PROP_ASSET_NOTICES.txt','vendor/surface-atlas-v2.js','vendor/SURFACE_ASSET_NOTICES.txt','vendor/MATERIALIZE_ASSET_NOTICES.txt','vendor/trees-v1.js','vendor/TREE_ASSET_NOTICES.txt','vendor/kayforest-v1.js','vendor/KAYFOREST_ASSET_NOTICES.txt','vendor/scan-props-v1.js','vendor/SCAN_NOTICES.txt','vendor/ground-compressed-v1.js','vendor/BASIS_GROUND_NOTICES.txt','vendor/makehuman-head-v1.js','vendor/MAKEHUMAN_NOTICES.txt','vendor/modular-men-v1.js','vendor/MODULAR_MEN_NOTICES.txt','vendor/ui-assets-v1.js','vendor/annex-layout-v1.js','vendor/mechanics-v1.js','vendor/workshop-rules-v1.js','vendor/MECHANICS_NOTICES.txt','vendor/poly-surfaces-v1.png','vendor/fourth-surfaces-v1.png','vendor/POLY_SURFACE_NOTICES.txt','vendor/garden-props-v1.js','vendor/GARDEN_PROP_NOTICES.txt','vendor/hdri-samples-v1.js','vendor/HDRI_LIGHT_NOTICES.txt','vendor/storage-models-v1.js','vendor/STORAGE_MODEL_NOTICES.txt','vendor/pile-index-v1.js','vendor/PILE_INDEX_NOTICES.txt','vendor/comfort-props-v1.js','vendor/COMFORT_NOTICES.txt','vendor/garage-props-v1.js','vendor/GARAGE_PROP_NOTICES.txt','vendor/fence-wire-mask.png','vendor/annex-guide-v1.js','vendor/ROUTE_PROOF_NOTICES.txt','vendor/notebook-v1.js','vendor/field-guide-v1.js','vendor/atkinson-hyperlegible-latin-400-normal.woff2','vendor/NOTEBOOK_NOTICES.txt','vendor/game-core-v1.js','vendor/world-shaders-v1.js','vendor/actor-render-v1.js','vendor/motion-math-v1.js','vendor/MOTION_MATH_NOTICES.txt','vendor/nearest-pile-v1.js','vendor/NEAREST_PILE_NOTICES.txt','vendor/survival-clock-v1.js','vendor/infected-ai-v1.js','vendor/audio-runtime-v1.js','vendor/field-planning-v1.js','vendor/inventory-runtime-v1.js','vendor/shelter-runtime-v1.js','vendor/route-runtime-v1.js','vendor/map-ui-v1.js','vendor/recovery-v1.js','vendor/field-salvage-v1.js','vendor/shift-tools-v1.js','vendor/community-csv-v1.js','vendor/mobile-tools-v1.js','vendor/garden-tray-v1.js','vendor/third-interior-v1.js','vendor/third-works-v1.js','vendor/third-town-v1.js','vendor/THIRD_EXPANSION_NOTICES.txt','vendor/fourth-supplies-v1.js','vendor/fourth-workshop-v1.js','vendor/fourth-town-v1.js','vendor/FOURTH_EXPANSION_NOTICES.txt','vendor/annex-draft-loop.wav','vendor/FIELD_RESILIENCE_NOTICES.txt','vendor/annex-labels-v1.js','vendor/MAP_ROOM_NOTICES.txt','vendor/field-objectives-v1.js','vendor/objective-engine-v1.js','vendor/objective-board.css','vendor/ANNEX_GENERATION_NOTICES.txt','vendor/annex-geometry-v1.js','vendor/ANNEX_GEOMETRY_NOTICES.txt','vendor/annex-nav-v1.js','vendor/RECAST_ANNEX_NOTICES.txt','vendor/community-ai-v1.js','vendor/COMMUNITY_AI_NOTICES.txt','vendor/local-ai-v1.js','vendor/LOCAL_AI_NOTICES.txt','vendor/particle-ecs-v1.js','vendor/wildlife-client-v1.js','vendor/wildlife-worker-v1.js','vendor/PARTICLES_WORKER_NOTICES.txt','vendor/sortable-1.15.7.min.js','vendor/SORTABLE_NOTICES.txt','vendor/twgl-buffer-v1.js','vendor/render-polish-v1.js','vendor/RENDER_POLISH_NOTICES.txt','vendor/atmosphere-v1.js','vendor/ATMOSPHERE_NOTICES.txt','vendor/map-overlays-v1.js','vendor/lab-nature-v1.js','vendor/LAB_NATURE_NOTICES.txt','vendor/MAP_OVERLAY_NOTICES.txt','vendor/len-duty-v1.js','vendor/farm-art-v1.js','vendor/food-data-v1.js','vendor/climate-data-v1.js','vendor/terrain-data-v1.js','vendor/WORLD_DATA_NOTICES.txt','vendor/industry-art-v1.js','vendor/KENNEY_INDUSTRY_NOTICES.txt','vendor/dungeon-ruins-v1.js','vendor/DUNGEON_RUINS_ASSET_NOTICES.txt','vendor/OXIPNG_LICENSE.txt','vendor/msdf-sign-glyphs-v1.js','vendor/MSDF_SIGN_NOTICES.txt','vendor/food-ships-v1.js','vendor/FOOD_SHIPS_NOTICES.txt','vendor/impact-soft.mp3','vendor/impact-wood.mp3','vendor/IMPACT_ASSET_NOTICES.txt','vendor/QUATERNIUS_FARM_NOTICES.txt','vendor/interior-survival-v1.js','vendor/INTERIOR_SURVIVAL_NOTICES.txt','vendor/urban-v1.js','vendor/URBAN_ASSET_NOTICES.txt','vendor/wildlife-v1.js','vendor/WILDLIFE_ASSET_NOTICES.txt','vendor/particle-atlas.png','vendor/PARTICLE_ASSET_NOTICES.txt','vendor/bulletin-v1.js','vendor/street-art-v1.js','vendor/QUATERNIUS_STREET_NOTICES.txt','vendor/kaytools-v1.js','vendor/KAYTOOLS_ASSET_NOTICES.txt','vendor/kaydiner-city-v1.js','vendor/KAYDINER_CITY_ASSET_NOTICES.txt','vendor/zombie-idle-v1.js','vendor/ZOMBIE_IDLE_NOTICES.txt','vendor/door-creak.mp3','vendor/rain-porch-loop.mp3','vendor/FREESOUND_NOTICES.txt','vendor/UI_ASSET_NOTICES.txt','vendor/barlow-condensed-latin-600-normal.woff2','vendor/craft-select.wav','vendor/radio-static.wav'].map(local).concat(clips)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 // Install atomically. Never mark an incomplete download as ready.
 await cache.addAll([shell,...files].map(url=>new Request(url,{cache:'reload'})))
 const html=await cache.match(shell),js=await cache.match(core),gpu=await cache.match(shaders),rig=await cache.match(actors),motionMath=await cache.match(motion),nearestPile=await cache.match(nearest),survivalClock=await cache.match(survival),infectedAI=await cache.match(infected),audioModule=await cache.match(audioRuntime),planningModule=await cache.match(fieldPlanning),inventoryModule=await cache.match(inventoryRuntime),shelterModule=await cache.match(shelterRuntime),routeModule=await cache.match(routeRuntime)
 if(!html||!js||!gpu||!rig||!motionMath||!nearestPile||!survivalClock||!infectedAI||!audioModule||!planningModule||!inventoryModule||!shelterModule||!routeModule||routeBuild(await routeModule.text())!==build||shelterBuild(await shelterModule.text())!==build||inventoryBuild(await inventoryModule.text())!==build||fieldPlanningBuild(await planningModule.text())!==build||audioBuild(await audioModule.text())!==build||infectedBuild(await infectedAI.text())!==build||survivalBuild(await survivalClock.text())!==build||nearestBuild(await nearestPile.text())!=='nearest-v1'||motionBuild(await motionMath.text())!=='motion-v1'||htmlBuild(await html.text())!==build||coreBuild(await js.text())!==build||shaderBuild(await gpu.text())!==build||actorBuild(await rig.text())!==build)throw Error('ABSENT release incomplete or mixed')
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
async function navigation(request){
 const cache=await caches.open(version)
 try{
  const response=await fetch(request,{cache:'no-cache'})
  if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){
   if(htmlBuild(await response.clone().text())===build){
    try{await cache.put(shell,response.clone())}catch{}
    return response
   }
   // A deployment can expose the newer HTML while this active worker still
   // has the previous core. Never combine different build identifiers.
   return await cache.match(shell)||Response.error()
  }
  return await cache.match(shell)||response
 }catch{
  return await cache.match(shell)||Response.error()
 }
}
// Serve byte ranges from the complete saved MP3, including Safari's initial probe.
async function resource(request,url){
 const body=await (await caches.open(version)).match(url)
 if(!body)return fetch(request)
 const range=request.headers.get('range')
 if(!range||(!clips.includes(url)&&!url.endsWith('.wav')&&!url.endsWith('.mp3')))return body
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
 if(!m||!(m[1]||m[2]))return body
 const bytes=await body.arrayBuffer(),size=bytes.byteLength
 const first=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
 const last=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1
 if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(bytes.slice(first,last+1),{status:206,headers:{
  'Content-Type':url.endsWith('.wav')?'audio/wav':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(last-first+1),
  'Content-Range':'bytes '+first+'-'+last+'/'+size
 }})
}
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET')return
 const u=new URL(r.url)
 u.search=''
 if(r.mode==='navigate'&&(u.href===root||u.href===shell))event.respondWith(navigation(r))
 else if(files.includes(u.href))event.respondWith(resource(r,u.href))
})
