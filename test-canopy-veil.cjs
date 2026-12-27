const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-29,20];g.foes=[];cx=g.p[0];cz=g.p[1];stream();const blocks=JSON.stringify([...cells.values()].map(c=>c.blocks)),b=g.free,time=b.minutes
 if(countyCanopyReveal()!==1)throw Error('County foliage veil disabled')
 b.cellarSession={};if(countyCanopyReveal()!==0)throw Error('Underground foliage');delete b.cellarSession
 if(JSON.stringify([...cells.values()].map(c=>c.blocks))!==blocks||b.minutes!==time)throw Error('Visual mode changed simulation')
 create(true);start(true);if(countyCanopyReveal()!==0)throw Error('Original mode changed')
 console.log('Canopy Veil: county-only visual mode, no changed collision, clock or legacy mode passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
