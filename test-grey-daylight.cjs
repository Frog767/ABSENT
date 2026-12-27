const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;const before=[b.minutes,g.hp,g.water,JSON.stringify(g.foes)],weather=seasonalRain(b.minutes)
 if(countyDaylight(0,720)!==1||Math.abs(countyDaylight(1,720)-.55)>1e-9||countyDaylight(0,0)!==0)throw Error('Wrong actual daylight bounds')
 if(countyDaylight(.5,360)<=0||countyDaylight(.5,360)>=countyDaylight(.5,720)||countyDaylight(-5,720)>1)throw Error('Daylight weather progression')
 b.cellarSession={};if(countyDaylight(0,720)!==0)throw Error('Underground exposure');delete b.cellarSession
 if(JSON.stringify([b.minutes,g.hp,g.water,JSON.stringify(g.foes)])!==JSON.stringify(before)||seasonalRain(b.minutes)!==weather)throw Error('Visual light mutated survival')
 create(true);start(true);if(countyDaylight(0,720)!==0)throw Error('Original survival changed')
 console.log('Grey Daylight: bounded actual dusk/rain progression, night, cellar and legacy unchanged, no simulation mutation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
