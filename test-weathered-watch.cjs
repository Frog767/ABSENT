const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];cursor=-1;const b=g.free;b.security={condition:1};const raw=JSON.stringify(g),rng=seed
 const sample=(n,detail)=>{v=[];dinerWatchArt(n,detail);return v.slice()}
 const a=[0,1,2,3].map(n=>sample(n,true)),r=[0,1,2,3].map(n=>sample(n,false))
 if(!a.every((m,i)=>m.length>0&&m.every(Number.isFinite)&&(i===0||m.length>a[i-1].length))||!r.every((m,i)=>m.length<a[i].length&&(i===0||m.length>r[i-1].length)))throw Error('Actual visible condition or reduced caps wrong')
 if(JSON.stringify(sample(9,true))!==JSON.stringify(a[3])||JSON.stringify(sample(-2,true))!==JSON.stringify(a[0]))throw Error('Unbounded watch state')
 const inc=a[1].length-a[0].length;if(a[2].length-a[1].length!==inc||a[3].length-a[2].length!==inc)throw Error('Condition count not one actual slat')
 for(const m of a)for(let i=0;i<m.length;i+=6)if(m[i]<-10.25-1e-8||m[i]>-9.15+1e-8||m[i+1]<-4.75||m[i+1]>-4.61||m[i+2]<.18||m[i+2]>1.27)throw Error('Geometry outside original watch strip')
 if(JSON.stringify(g)!==raw||seed!==rng)throw Error('Visual watch changed actual state or RNG')
 console.log('Weathered Watch: actual condition one slat each, bounded existing strip, reduced finite geometry and no state or RNG change passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
