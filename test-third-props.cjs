const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'));
const meta=JSON.parse(fs.readFileSync('tools/third-expansion/source-metadata.json','utf8')),groups=['interior','works','town'];assert.equal(Object.keys(meta).length,35)
for(const g of groups){const report=JSON.parse(fs.readFileSync('tools/third-expansion/third-'+g+'-report.json','utf8'));for(const [name,r] of Object.entries(report)){assert(meta[name]);assert(r.trianglesAfter>0&&r.trianglesAfter<r.trianglesBefore);assert(r.afterVertices<=r.beforeVertices);assert.equal(r.sourceMD5,meta[name].gltf.md5);assert(meta[name].authors&&meta[name].licence==='CC0-1.0')}}
const load=groups.map(g=>"vm.runInContext(fs.readFileSync('vendor/third-"+g+"-v1.js','utf8'),ctx)").join('\n')
const test=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0)
g.free.bed={crop:'lettuce',portions:1};g.free.cookPower=true;g.free.porch=true
const seen=new Set(),oldFitted=thirdFitted,oldProp=thirdProp
const wrap=fn=>(...args)=>{const before=cursor<0?v.length:cursor,result=fn(...args),after=cursor<0?v.length:cursor;if(result){const count=thirdLibrary(args[0])[args[1]].f.length;if(after-before!==count*18)throw Error('Wrong rendered triangle count '+args[1]);seen.add(args[1])}return result}
thirdFitted=wrap(oldFitted);thirdProp=wrap(oldProp);visible=()=>true
for(const p of [[-8,-8],[8,-8],[-8,8],[8,8]]){g.p=p;const prior=JSON.stringify(g.free);v=[];cursor=-1;thirdSceneDetails();counterItems(p[0]<0?(p[1]<0?0:2):(p[1]<0?1:3),...p);if(JSON.stringify(g.free)!==prior)throw Error('Scene mutated save')}
for(const h of firHomes){g.p=[-22,h.z];const state=firState(h);firModel(h,state,true);(state.moved??={})[2]=true;firModel(h,state,true)}
g.p=districts[8].slice(0,2);stream();g.p=crate(here());v=[];cursor=-1;thirdSceneDetails()
const names=Object.keys({...ABSENTThirdInterior,...ABSENTThirdWorks,...ABSENTThirdTown});const missing=names.filter(n=>!seen.has(n));if(missing.length)throw Error('Missing scene use '+missing.join(','));if(seen.size!==35)throw Error('source count');console.log('Actual native scene paths emitted all',seen.size,'CC0 assets, exact triangle counts and no new stock.')
`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
