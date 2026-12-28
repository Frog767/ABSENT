const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[1,20];g.foes=[];g.free.minutes=720;quality=1;const opt=actorLightShades,src=opt.toString(),oldSrc=src.replace('Math.sqrt(nx0*nx0+ny0*ny0+nz0*nz0)','Math.hypot(nx0,ny0,nz0)')
 if(oldSrc===src)throw Error('Original reference substitution missing')
 const ref=new Function('return ('+oldSrc+')')(),c=paint[g.coat],rng=seed
 const sample=(fn,angle)=>{actorLightShades=fn;v=[];person(g.p,c,false,false,angle,true);return v.slice()}
 let max=0,changed=0,count=0
 for(let i=0;i<12;i++){g.t=i*.21;g.stride=i*.38;g.blend=i%2?.6:0;g.low=i%3===0?.4:0;g.quiet=!!g.low;const a=sample(ref,i*.52),b=sample(opt,i*.52);if(a.length!==b.length||!b.every(Number.isFinite))throw Error('Geometry invalid')
  for(let j=0;j<a.length;j++){const d=Math.abs(a[j]-b[j]);if(j%6<3&&d!==0)throw Error('Position changed');if(d>1e-7)throw Error('Actual colour difference '+d);max=Math.max(max,d);if(d)changed++;count++}
 }
 if(count<10000||seed!==rng)throw Error('Insufficient posed geometry or random changed')
 actorLightShades=opt;quality=.65;g.p=[1,20];if(countyHeroLighting(true,false,g.p))throw Error('Reduced lighting gate altered')
 console.log('Lighter Light: twelve actual posed meshes, position and finite Float32 colour parity, original reduced gate/RNG passed.',{count,changed,max})
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
