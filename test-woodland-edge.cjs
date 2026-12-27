const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-29,20];g.foes=[];cx=g.p[0];cz=g.p[1];stream()
 const b=g.free,blocks=JSON.stringify([...cells.values()].map(c=>c.blocks)),rain=seasonalRain(b.minutes)
 if(countyGroundTransition()!==1)throw Error('County transition inactive')
 b.cellarSession={};if(countyGroundTransition()!==0)throw Error('Underground transition');delete b.cellarSession
 if(JSON.stringify([...cells.values()].map(c=>c.blocks))!==blocks||seasonalRain(b.minutes)!==rain)throw Error('Visual transition changed actual world')
 create(true);start(true);if(countyGroundTransition()!==0)throw Error('Legacy terrain changed')
 console.log('Woodland Edge: county-only visual transition, underground and older mode isolation and unchanged collision passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
