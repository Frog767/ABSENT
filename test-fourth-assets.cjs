const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto')
const base=fs.readFileSync('test.cjs','utf8');let prefix=base.slice(0,base.indexOf('run(`'))
prefix=prefix.replace('vm.runInContext(src,ctx)',"ctx.__materialTags=new Set();fake.bufferData=(_,bytes)=>{if(ArrayBuffer.isView(bytes)&&bytes.constructor.name==='Float32Array'&&bytes.length%6===0)for(let i=3;i<bytes.length;i+=6){const tag=Math.floor(bytes[i]/4);if(tag>=26&&tag<=35)ctx.__materialTags.add(tag)}};vm.runInContext(src,ctx)")
const meta=JSON.parse(fs.readFileSync('tools/fourth-expansion/model-sources.json','utf8')),groups=['supplies','workshop','town'];assert.equal(Object.keys(meta).length,25)
for(const g of groups){const report=JSON.parse(fs.readFileSync('tools/fourth-expansion/fourth-'+g+'-report.json','utf8'));for(const [name,r] of Object.entries(report)){assert(meta[name]&&Object.keys(meta[name].authors).length);assert(r.trianglesAfter>0&&r.trianglesAfter<r.trianglesBefore);assert.equal(r.sourceMD5,meta[name].gltf.md5);assert.equal(meta[name].licence,'CC0-1.0')}}
const texture=JSON.parse(fs.readFileSync('tools/fourth-expansion/texture-report.json','utf8'));assert.equal(texture.textures.length,10);assert.equal(new Set(texture.textures.map(t=>t.pixelHash)).size,10);assert.equal(crypto.createHash('sha256').update(fs.readFileSync('vendor/fourth-surfaces-v1.png')).digest('hex'),texture.atlasSHA256)
const load=groups.map(g=>"vm.runInContext(fs.readFileSync('vendor/fourth-"+g+"-v1.js','utf8'),ctx)").join('\n')
const test=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0)
const b=g.free;b.bed={crop:'lettuce',portions:1};b.cookPower=true;b.porch=true;b.gardenWater={hose:true};b.security={condition:3,fence:{condition:2}}
const seen=new Set(),orig=fourthFitted
fourthFitted=(...args)=>{const before=cursor<0?v.length:cursor,r=orig(...args),after=cursor<0?v.length:cursor;if(r){const model=fourthLibrary(args[0])[args[1]];if(after-before!==model.f.length*18)throw Error('Wrong triangle count '+args[1]);seen.add(args[1])}return r}
visible=()=>true
for(const p of [[-8,-8],[8,-8],[-8,8],[8,8],[1.65,12],[26,5.87]]){g.p=p;const prior=JSON.stringify(g.free);v=[];cursor=-1;fourthSceneDetails();if(p[0]===-8&&p[1]===-8)counterItems(0,...p);if(p[0]===8&&p[1]===-8)counterItems(1,...p);if(JSON.stringify(g.free)!==prior)throw Error('Scene mutated save')}
for(const h of firHomes){g.p=[-22,h.z];const s=firState(h);s.doorBoard=true;s.windowBoard=true;firModel(h,s,true)}
g.p=[cellarOrigin[0],cellarOrigin[1]+2.3];b.cellarSession={};v=[];cursor=-1;fourthSceneDetails();delete b.cellarSession
g.p=districts[1].slice(0,2);stream();g.p=crate(here());v=[];cursor=-1;fourthSceneDetails()
const names=Object.keys({...ABSENTFourthSupplies,...ABSENTFourthWorkshop,...ABSENTFourthTown});const missing=names.filter(n=>!seen.has(n));if(missing.length)throw Error('Missing native render use '+missing)
const tags=[...__materialTags].sort((a,b)=>a-b);if(tags.length!==10)throw Error('Missing actual GPU material tags '+tags)
const place=here();g.hunger=60;g.thirst=60;g.foes=[];orchardMenu(place);const action=prefix=>[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]])?.[1]
const before=g.free.minutes,select=action('Inspect mixed fruit hamper');if(select==null)throw Error('No hamper action');const act=actions[select];act();if(g.free.minutes!==before+10||!b.mixedFruitFound)throw Error('Fruit accounting');const items=kitIds('pack').filter(id=>['apple','banana'].includes(b.kit.items[id].type));if(items.length!==2)throw Error('Finite fruit');act();if(kitIds('pack').filter(id=>['apple','banana'].includes(b.kit.items[id].type)).length!==2)throw Error('Repeat fruit')
g.p=[-8,-7.1];const food=b.store.food=0;for(const id of items)kitMove(id,freshShelf);if(freshMeals()!==1||!breakfastFood()||b.store.food!==0||freshMeals()!==0)throw Error('Fruit pair breakfast')
save();menu();actions[0]();if(!g.free.mixedFruitFound)throw Error('Mixed hamper not persisted')
console.log('All 25 native scene paths, all ten actual GPU mesh material tags, finite fruit and shared breakfast accounting passed')
`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
