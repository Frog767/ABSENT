const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[1,20];g.foes=[];g.free.minutes=720;quality=1;const original=countyHeroLighting,c=paint[g.coat]
 function take(angle,on=true){countyHeroLighting=on?original:()=>0;v=[];person(g.p,c,false,false,angle,true);return v.slice()}
 const a=take(0,false),b=take(0,true);if(a.length!==b.length||!b.every(Number.isFinite))throw Error('Geometry length changed')
 let count=0,mean=0
 for(let i=0;i<a.length;i+=6){if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])throw Error('Actual position changed');for(let k=3;k<6;k++){const d=Math.abs(a[i+k]-b[i+k]);mean+=d;if(d>.002)count++}}
 if(count<1000||mean/a.length<.001)throw Error('Actual vertex lighting too small')
 const opposite=take(Math.PI,true),baseOpposite=take(Math.PI,false);let directional=0
 for(let i=0;i<b.length;i+=6)for(let k=3;k<6;k++)if(Math.abs((a[i+k]-b[i+k])-(baseOpposite[i+k]-opposite[i+k]))>.005)directional++
 if(directional<1000)throw Error('Light does not react to direction')
 quality=.65;if(JSON.stringify(take(0,true))!==JSON.stringify(a))throw Error('Reduced color changed')
 quality=1;g.p=[-8,-7.1];if(countyHeroLighting(true,false,g.p))throw Error('Roofed lighting leaked')
 create(true);start(true);if(countyHeroLighting(true,false,g.p))throw Error('Legacy light altered')
 console.log('Field Light: exact posed vertex positions, changed real color stream, world direction, reduced/roofed/legacy gates passed.',count,directional)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
