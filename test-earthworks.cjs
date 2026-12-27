const fs=require('fs'),crypto=require('crypto'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const report=JSON.parse(fs.readFileSync('tools/earthworks/report.json','utf8')),payload=JSON.parse(fs.readFileSync('vendor/atmosphere-v1.js','utf8').match(/Object.freeze\((\{.*\})\);/s)[1]),bytes=Buffer.from(payload.rgbaHex,'hex'),hash=b=>crypto.createHash('sha256').update(b).digest('hex')
if(hash(Buffer.from([...bytes].filter((_,i)=>i%4!==3)))!==report.previousRGBSha256||hash(Buffer.from([...bytes].filter((_,i)=>i%4===3)))!==report.materialAlphaSha256)throw Error('Baked material channels changed')
const test=String.raw`{
 create(true,true);start(true,true);g.p=[20,20];if(!countyEarthworks()||new Set([...atmospherePixels].filter((_,i)=>i%4===3)).size<100)throw Error('Actual material channel not enabled')
 const source=ABSENTWorldShaders.fragment
 if(!source.includes('earth=atmosphereSample.a')||!source.includes('countyEarthworks>.5&&atmosphereQuality>.5'))throw Error('Actual shader gate missing')
 g.free.cellarSession={};if(countyEarthworks())throw Error('Cellar material enabled')
 create(true);start(true);if(countyEarthworks())throw Error('Legacy material enabled')
 console.log('Earthworks: real bound material texture alpha and exact scope passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
