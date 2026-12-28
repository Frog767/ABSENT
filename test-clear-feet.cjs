const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true)
 const a=Math.PI/4,view={co:Math.cos(a),si:Math.sin(a),ca:Math.sqrt(1-.615**2),sa:.615,offset:0},p=serviceCover.slice(),[x,z]=sites[3],before=JSON.stringify(g),hits=[]
 if(!townHeroRoofOverlap(p,x,z,view))throw Error('Actual maintenance blind strip remains')
 for(const q of [[-30,-30],[30,30],[1.9,-18],[8,19],[-9,5.2]])if(townHeroRoofOverlap(q,x,z,view))throw Error('Distant or behind roof cut unexpectedly: '+q)
 if(townHeroRoofOverlap(p,x,z,{...view,offset:4})||townHeroRoofOverlap(p,x,z,{...view,ca:0})||townHeroRoofOverlap([NaN,0],x,z,view))throw Error('Invalid or third-person view altered')
 const physical=Array.from({length:50},(_,i)=>[p[0]+i*.2,p[1]+i*.1]).map(q=>[clear(...q),sight(p,q)])
 for(let x=-30;x<30;x+=.7)for(let z=-30;z<30;z+=.7)for(const [a,b] of sites)if(townHeroRoofOverlap([x,z],a,b,view))hits.push([x,z,a,b])
 if(!hits.length||hits.length>1800||JSON.stringify(g)!==before)throw Error('Cutaway unbounded or changed actual game')
 if(JSON.stringify(physical)!==JSON.stringify(Array.from({length:50},(_,i)=>[p[0]+i*.2,p[1]+i*.1]).map(q=>[clear(...q),sight(p,q)])))throw Error('Physical geometry altered')
 console.log('Clear Feet: actual maintenance roof overlap, tight bounded orthographic ray, distant and third-person isolation, unchanged collision and sight passed.',hits.length)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
