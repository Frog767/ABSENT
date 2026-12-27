// Run with Node 20+ at the project root. Exercise the actual worker with a local cache double.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const scope='https://frog767.github.io/ABSENT/',events={},files=new Map(),deleted=[]
let offline=false,claimed=false
const read=url=>fs.readFileSync(url.slice(scope.length))
const version=fs.readFileSync('sw.js','utf8').match(/version=prefix\+'([^']+)'/)[1]
const cache={async addAll(reqs){for(let req of reqs)files.set(req.url,new Response(read(req.url)))},async match(url){return files.get(url)?.clone()},async put(url,r){files.set(url,r.clone())}}
const self={registration:{scope},skipWaiting(){},clients:{claim(){claimed=true}},addEventListener(type,cb){events[type]=cb}}
const caches={open:async k=>cache,keys:async()=>['absent-blackwater-070','another-site','absent-blackwater-'+version],delete:async k=>deleted.push(k)}
const fetch=async req=>{if(offline)throw Error('network disabled');return new Response('fresh copy',{headers:{'Content-Type':'text/html'}})}
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,fetch,Response,Request,URL})
function fire(event,request){let pending;events[event]({request,waitUntil(p){pending=p},respondWith(p){pending=p}});return pending}
;(async()=>{
 await fire('install');assert.equal(files.size,209);for(const f of ['vendor/item-art/cloth.png', 'vendor/item-art/hammer.png',  'vendor/item-art/toolPliers.png', 'vendor/item-art/toolSaw.png', 'vendor/item-art/workHammer.png', 'vendor/item-art/tirePump.png', 'vendor/item-art/safetyCanister.png', 'vendor/item-art/storageBox.png', 'vendor/item-art/gloves.png', 'vendor/item-art/wateringCan.png', 'vendor/item-art/produce.png', 'vendor/item-art/fuel.png', 'vendor/item-art/kits.png', 'vendor/item-art/raw.png', 'vendor/item-art/rubberBoots.png', 'vendor/item-art/stew.png', 'vendor/item-art/pear.png', 'vendor/item-art/apple.png', 'vendor/item-art/banana.png', 'vendor/item-art/roll.png'])assert(files.has(scope+f));for(const f of ['vendor/fifth-items-v1.js', 'vendor/item-art/can_rusted.png', 'vendor/item-art/metal_jerrycan_green.png', 'vendor/item-art/plastic_crate_02.png', 'vendor/item-art/russian_food_cans_01.png'])assert(files.has(scope+f));for(const f of ['vendor/fifth-interiors-v1.js','vendor/fifth-street-v1.js','vendor/FIFTH_MODEL_NOTICES.txt'])assert(files.has(scope+f));for(const f of ['vendor/fifth-world-surfaces-v1.png','vendor/FIFTH_WORLD_NOTICES.txt','vendor/absent-title-art-v1.jpg'])assert(files.has(scope+f));for(const name of ['black_painted_planks','brown_leather','metal_plate_02','denim_fabric_03','fabric_leather_01']){const url=scope+'vendor/interface-materials/'+name+'.png';assert(files.has(url));assert.deepEqual(Buffer.from(await (await files.get(url).clone()).arrayBuffer()),read(url))}assert(files.has(scope+'vendor/INTERFACE_MATERIAL_NOTICES.txt'));assert(files.has(scope+'vendor/shift-tools-v1.js'));assert(files.has(scope+'vendor/community-csv-v1.js'));assert(files.has(scope+'vendor/fourth-surfaces-v1.png'));for(const g of ['supplies','workshop','town'])assert(files.has(scope+'vendor/fourth-'+g+'-v1.js'));assert(files.has(scope+'vendor/FOURTH_EXPANSION_NOTICES.txt'));assert(files.has(scope+'vendor/mobile-tools-v1.js'));assert(files.has(scope+'vendor/field-salvage-v1.js'));assert(files.has(scope+'vendor/garden-tray-v1.js'));for(const g of ['interior','works','town'])assert(files.has(scope+'vendor/third-'+g+'-v1.js'));assert(files.has(scope+'vendor/THIRD_EXPANSION_NOTICES.txt'));assert(files.has(scope+'vendor/recovery-v1.js'));assert(files.has(scope+'vendor/annex-draft-loop.wav'));assert(!files.has(scope+'tools/final-expansion/webgl-lint.js'));assert(files.has(scope+'vendor/map-ui-v1.js'));assert(files.has(scope+'vendor/annex-labels-v1.js'));assert(!files.has(scope+'tools/map-ui/dev-chart/uPlot.iife.min.js'));assert(files.has(scope+'vendor/twgl-buffer-v1.js'));assert(files.has(scope+'vendor/render-polish-v1.js'));assert(files.has(scope+'vendor/RENDER_POLISH_NOTICES.txt'));assert(files.has(scope+'vendor/atmosphere-v1.js'));assert(files.has(scope+'vendor/ATMOSPHERE_NOTICES.txt'));assert(files.has(scope+'vendor/surface-atlas-v2.js'));assert(files.has(scope+'vendor/SURFACE_ASSET_NOTICES.txt'));assert(files.has(scope+'vendor/game-libs-v8.js'));assert(files.has(scope+'vendor/THIRD_PARTY_NOTICES.txt'));assert(files.has(scope+'vendor/field-assets-v1.js'));assert(files.has(scope+'vendor/FIELD_ASSET_NOTICES.txt'));assert(files.has(scope+'vendor/props-v2.js'));assert(files.has(scope+'vendor/PROP_ASSET_NOTICES.txt'));assert(files.has(scope+'vendor/ui-assets-v1.js'));assert(files.has(scope+'vendor/radio-static.wav'));assert(files.has(scope+'vendor/barlow-condensed-latin-600-normal.woff2'));await fire('activate');assert(claimed)
 assert.deepEqual(deleted,['absent-blackwater-070'])
 offline=true
 const nav=url=>fire('fetch',{method:'GET',mode:'navigate',url})
 assert.equal(await (await nav(scope+'?from=home')).text(),read(scope+'index.html').toString())
 assert.equal(nav('https://frog767.github.io/'),undefined)
 assert.equal(await (await fire('fetch',new Request(scope+'vendor/game-libs-v8.js'))).text(),read(scope+'vendor/game-libs-v8.js').toString())
 for(let i=0;i<29;i++){
  const url=scope+'voices/'+i+'.mp3',mp3=read(url),n=mp3.length
  assert(n>1000)
  for(const [range,start,end] of [['0-1',0,2],['-25',n-25,n],['55-',55,n],['0-99999999',0,n],['99999999-',n,n],['45-11',n,n]]){
   const r=await fire('fetch',new Request(url,{headers:{Range:'bytes='+range}}))
   assert.equal(r.status,start===n?416:206)
   assert.deepEqual(Buffer.from(await r.arrayBuffer()),mp3.subarray(start,end))
  }
 }
 for(const file of ['craft-select.wav','radio-static.wav']){const url=scope+'vendor/'+file,r=await fire('fetch',new Request(url,{headers:{Range:'bytes=0-43'}}));assert.equal(r.status,206);assert.equal(r.headers.get('Content-Type'),'audio/wav');assert.deepEqual(Buffer.from(await r.arrayBuffer()),read(url).subarray(0,44))}
 for(const file of ['door-creak.mp3','rain-porch-loop.mp3']){const url=scope+'vendor/'+file,r=await fire('fetch',new Request(url,{headers:{Range:'bytes=0-43'}}));assert.equal(r.status,206);assert.equal(r.headers.get('Content-Type'),'audio/mpeg');assert.deepEqual(Buffer.from(await r.arrayBuffer()),read(url).subarray(0,44))}
 offline=false;await nav(scope);offline=true
 assert.equal(await (await nav(scope+'index.html')).text(),'fresh copy')
 console.log('Offline HTML, game-only caching, stale-cache cleanup, 174 MP3 range checks including invalid ranges, and refreshed HTML passed')
})()
