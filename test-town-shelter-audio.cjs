const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=90
 g.p=[-8,-3.3];if(countyAcousticProfile().kind!=='Outside'||countyAcousticProfile().rain!==1||weatherSheltered())throw Error('Outside changed')
 g.p=[-8,-8.4];b.security={condition:1,door:{closed:false,wear:0}};const raw=JSON.stringify(g),open=countyAcousticProfile()
 if(open.kind!=='Red Pine · Open entrance'||open.rain!==.72||open.wind!==.55||!weatherSheltered()||JSON.stringify(g)!==raw)throw Error('Original actual covered open diner')
 redPineDoorWrite(true,0);const fixed=JSON.stringify(g),closed=countyAcousticProfile();if(closed.kind!=='Red Pine · Shut entrance'||closed.rain!==.58||closed.wind!==.43||closed.rain>=open.rain||JSON.stringify(g)!==fixed)throw Error('Original actual shut door levels')
 g.p=[-8,-5.15];if(weatherSheltered()||countyAcousticProfile().kind!=='Outside')throw Error('Acoustic leak beyond original roof')
 g.p=[-8,-5.17];if(!weatherSheltered()||countyAcousticProfile().kind!=='Red Pine · Shut entrance')throw Error('Exact roof boundary')
 g.p=[-8,8];b.garageShutter={installed:true,closed:false,placement:'garage-v2'};if(countyAcousticProfile().kind!=='Garage · Open entrance')throw Error('Open garage')
 b.garageShutter.closed=true;const garage=countyAcousticProfile();if(garage.kind!=='Garage · Lowered shutter'||garage.rain!==.56||garage.wind!==.42)throw Error('Actual garage shutter not reflected')
 g.p=[8,-8];if(countyAcousticProfile().kind!=='Town roof'||countyAcousticProfile().rain!==.72)throw Error('Clinic roof acoustics')
 g.p=[8,8];if(countyAcousticProfile().kind!=='Town roof')throw Error('Relay roof acoustics')
 create(true);start(true);g.p=[-8,-8.4];if(countyAcousticProfile().kind!=='Outside')throw Error('Legacy changed')
 console.log('Town Shelter Audio: exact original roof boundaries, real Red Pine door/garage shutter, shared clinic/relay cover, unchanged state and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
