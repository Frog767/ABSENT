const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const samples=[[-2,-2],[-1,2],[2,-2],[3,4],[5,6],[-8,6],[8,5]],prior=[]
 create(true);start(true);for(const [i,j] of samples){const a=buildCell(i,j);prior.push([JSON.stringify(a.blocks),a.model.n]);gl.deleteBuffer(a.model.b)}
 create(true,true);start(true,true);let old=0,now=0
 for(let k=0;k<samples.length;k++){const [i,j]=samples[k],a=buildCell(i,j);if(JSON.stringify(a.blocks)!==prior[k][0])throw Error('Changed physical obstacles in cell '+i+','+j);old+=prior[k][1];now+=a.model.n;gl.deleteBuffer(a.model.b)}
 // Later genuine scenery additions changed the 1.01 count. The exact 2.17
 // parent baseline is 112599 legacy / 123285 county; preserve both here.
 if(old!==112599||now!==123285)throw Error('Sample geometry changed '+now+' vs '+old)
 for(let i=0;i<districts.length;i++){const p=vehicleParking(i);g.free.vehicle={roadReady:true,site:i};g.p=[p[0]-1.65,p[1]];cx=g.p[0];cz=g.p[1];stream();if(!clear(...g.p)||clear(...p))throw Error('Visual pass changed vehicle parking '+i)}
 console.log('Forest Verge: identical obstacle lists across seven sampled cells, current mesh vertices '+old+' -> '+now+', all nine parking points unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
