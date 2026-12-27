const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 if(seed!==665545630)throw Error('Street art changed downstream RNG')
 const profile=sedanProfile(),m=ABSENTStreetArt.sedan
 if(profile.length!==m.f.length||profile.some(f=>!f.n.every(Number.isFinite)))throw Error('Wrong source triangles')
 v=[];sedanArt(0,0,0x914d38,100);const tags=new Set(),positions=[]
 for(let j=0;j<v.length;j+=6){positions.push(v.slice(j,j+3));tags.add(Math.floor(v[j+3]/4))}
 if(![60,61,62].every(t=>tags.has(t))||positions.some(([x,z,h])=>Math.abs(x)>1.17||Math.abs(z)>2.2||h>1.7))throw Error('Material or footprint invalid')
 if(sedanTint(0x914d38,100)===sedanTint(0x914d38,10))throw Error('Condition not visible')
 v=[];streetBin(0,0,.23);if(!v.length||v.some(n=>!Number.isFinite(n)))throw Error('Bin invalid geometry')
 v=[]
 create(true,true);start(true,true)
 for(let i=0;i<districts.length;i++){const p=vehicleParking(i);g.free.vehicle={roadReady:true,site:i,condition:42};g.p=[p[0]-1.65,p[1]];cx=g.p[0];cz=g.p[1];stream();if(!clear(...g.p)||clear(...p))throw Error('Changed car collision')}
 console.log('Street Detail: exact credited triangle mesh, distinct material tags, condition tint, bounded geometry, bin detail and unchanged nine sedan parking collisions passed.')
 JSON.stringify(districts.map(([x,z])=>buildCell(x/64,z/64).blocks))
}`
const out=new Function('require','console',prefix+'\nreturn run('+JSON.stringify(test)+')')(require,console)
if(process.env.ABSENT_OLD_BLOCKS&&out!==fs.readFileSync(process.env.ABSENT_OLD_BLOCKS,'utf8'))throw Error('District obstacle layout modified')
