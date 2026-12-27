const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const parent=process.argv[2] // Optional comparison checkout (0.75).
const fixture=String.raw`{
 const landVertices=land.n,meadowVertices=land.after-land.base,oldSeed=seed
 cursor=-1;v=[];grassClump(2,3,.01,.4,.09,0x4b5542,1.22);const first=v.slice()
 if(first.length!==108||first.some(x=>!Number.isFinite(x))||seed!==oldSeed)throw Error('ground mesh count or RNG')
 v=[];grassClump(2,3,.01,.4,.09,0x4b5542,1.22);if(JSON.stringify(v)!==JSON.stringify(first))throw Error('non-deterministic blades')
 v=[];grassClump(2,3,.01,.4,0,0x4b5542,1.22);if(v.length)throw Error('invisible tuft not skipped')
 console.log('__GROUND__',JSON.stringify({landVertices,meadowVertices,seed,clumpTriangles:first.length/18,oldBoxTriangles:12}))
}`
const load=(dir,code)=>{const old=process.cwd();let result;try{process.chdir(dir);const base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'));new Function('require','console',prefix+'\nrun('+JSON.stringify(code)+')')(require,{log:(k,s)=>{if(k==='__GROUND__')result=JSON.parse(s)}});return result}finally{process.chdir(old)}}
const old=parent?load(parent,"console.log('__GROUND__',JSON.stringify({landVertices:land.n,meadowVertices:land.after-land.base,seed}))"):{landVertices:318927,meadowVertices:152832,seed:665545630},current=load(__dirname,fixture)
assert.equal(current.seed,old.seed);assert(current.landVertices<old.landVertices);assert(current.meadowVertices<old.meadowVertices);assert.equal(current.clumpTriangles,6)
console.log('Actual deterministic static mesh comparison:',{old,current,meadowVertexReduction:((old.meadowVertices-current.meadowVertices)/old.meadowVertices).toFixed(3)})
