const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80
 if(solidCutawayValue()!==1||wideCountyCutaway)throw Error('Actual county default unavailable')
 const r=countyRoomAt(2);g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];third=false;stream()
 const key=districts[2][0]/64+','+districts[2][1]/64,blocks=JSON.stringify(cells.get(key).blocks),door=JSON.stringify(countyDoorState(r)),now=b.minutes
 toggleCountyCutaway();if(solidCutawayValue()!==0||localStorage.getItem('absent-county-cutaway')!=='wide'||!ui.innerHTML.includes('Camera cutaway · Wide'))throw Error('Old wide setting unavailable')
 play();stream();if(JSON.stringify(cells.get(key).blocks)!==blocks||JSON.stringify(countyDoorState(r))!==door||b.minutes!==now||!countyRoofCutSite)throw Error('Visual setting altered actual shelter or collision')
 toggleCountyCutaway();if(solidCutawayValue()!==1||localStorage.getItem('absent-county-cutaway')!=='balanced')throw Error('Balanced setting not restored')
 create(true);start(true);if(solidCutawayValue()!==0)throw Error('Legacy cutaway changed')
 console.log('Behind the Wall: actual county default and optional original wide mode, local persistence, true cutaway/collision and legacy unchanged passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
