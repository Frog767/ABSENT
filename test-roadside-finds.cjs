const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,prev=v,oldSeed=seed;cursor=-1
 const mesh=i=>{v=[];countyRoadsideBagArt(i);return v.slice()}
 for(const i of [4,5]){
  const stockBefore=JSON.stringify(b.stock),a=mesh(i),again=mesh(i);if(JSON.stringify(a)!==JSON.stringify(again)||JSON.stringify(b.stock)!==stockBefore||a.length<100||a.length>3000)throw Error('Closed bag nondeterministic or searched')
  b.stock[i]={food:0,water:0,kits:0};const empty=mesh(i);if(JSON.stringify(empty)===JSON.stringify(a)||empty.length>3000)throw Error('Opened empty bag not visible')
  b.stock[i]=i===4?{food:2}:{water:2,kits:1};const full=mesh(i);if(full.length<=empty.length||full.length>5000)throw Error('Actual found contents not drawn')
  if(i===4)b.stock[i].food--;else b.stock[i].water--;const one=mesh(i);if(one.length>=full.length||one.length<=empty.length)throw Error('Removed stock not reflected')
  const x=i===4?17.15:20.40,z=i===4?6.00:-3.63,y=i===4?.682:.148
  for(const m of [a,empty,full,one])for(let n=0;n<m.length;n+=6)if(!Number.isFinite(m[n])||Math.abs(m[n]-x)>.65||Math.abs(m[n+1]-z)>.40||m[n+2]<y-.001||m[n+2]>y+.36)throw Error('Bag art protrusion or invalid coordinate')
  delete b.stock[i];if(JSON.stringify(mesh(i))!==JSON.stringify(a))throw Error('Closed art reads unsearched stock')
 }
 if(seed!==oldSeed)throw Error('Art mutated gameplay RNG')
 create(true);start(true);if(mesh(4).length||mesh(5).length)throw Error('Legacy art leaked');v=prev
 console.log('Roadside Finds: bounded deterministic actual closed/open/empty bag art, finite stock visual removal, no hidden stock initialization or legacy effect.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
