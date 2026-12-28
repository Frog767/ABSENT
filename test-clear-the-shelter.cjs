const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[18,4];const before=JSON.stringify([g.p,g.food,g.water,g.free.minutes])
 if(!busShelterReadabilityActive()||busShelterReadabilityActive(1)||!busShelterUpper.n||busShelterUpper.n%3||!clear(18,4)||clear(18,6.3)||!countyDogNear())throw Error('County approach or physical barrier')
 if(sight([18,4],[18,7.5]))throw Error('Rear blocked physical sight must remain unchanged')
 g.p=[18,7.5];if(busShelterReadabilityActive())throw Error('Cut through rear side')
 g.p=[21,4];if(busShelterReadabilityActive())throw Error('Cut when outside near approach')
 g.p=[18,4];g.free.cellarSession={};if(busShelterReadabilityActive())throw Error('Cellar cut')
 delete g.free.cellarSession;if(JSON.stringify([g.p,g.food,g.water,g.free.minutes])!==before)throw Error('Visual guard changed world')
 create(true);start(true);g.p=[18,4];if(busShelterReadabilityActive())throw Error('Legacy presentation changed')
 console.log('Clear the Shelter: isolated '+busShelterUpper.n+' upper vertices, county approach only, unchanged physical obstruction and story guard passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
