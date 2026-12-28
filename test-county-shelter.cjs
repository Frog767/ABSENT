const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(r,offset)=>{g.p=[r.x,r.z+offset];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true)
 for(let i=1;i<=8;i++){const r=countyRoomAt(i);at(r,0);if(weatherSheltered()!==[1,2,4,6,8].includes(i))throw Error('Wrong roof condition '+i)}
 const r=countyRoomAt(1);at(r,0);const key=districts[1][0]/64+','+districts[1][1]/64,inside=cells.get(key),neighbor=[...cells.entries()].find(([k])=>k!==key)
 if(countyRoofCutSite!==1||fieldVerb()!=='Shelter')throw Error('Room cutaway or interaction missing')
 at(r,-8);if(weatherSheltered()||countyRoofCutSite||cells.get(key)===inside||cells.get(neighbor[0])!==neighbor[1])throw Error('Roof toggle changed unrelated terrain or misclassified exterior')
 at(r,0);g.hunger=10;g.thirst=10;g.free.fatigue=70;g.free.wetness=60;g.stam=10
 fieldAction();choose('Rest 30 min');if(!ui.innerHTML.includes('Close or restore the door first')||actions[1])throw Error('Open room permits rest')
 choose('Leave');at(r,-3.25);fieldAction();choose('Close door');at(r,0)
 if(countyRestReason(r,30))throw Error('Quiet sheltered room should allow short rest')
 const prev={time:g.free.minutes,fatigue:g.free.fatigue,wet:g.free.wetness,hunger:g.hunger,thirst:g.thirst,stam:g.stam}
 fieldAction();choose('Rest 30 min');choose('Rest here')
 if(g.free.minutes!==prev.time+30||g.free.wetness>=prev.wet||g.free.fatigue>=prev.fatigue||g.hunger<=prev.hunger||g.thirst<=prev.thirst||g.stam<=prev.stam||g.stam>needLimits().cap)throw Error('Rest did not use existing needs/time')
 g.foes=[{p:g.p.slice(),hp:2,alert:0}];if(!countyRestReason(r,15).includes('danger'))throw Error('Rest allowed with nearby infected')
 g.foes=[];g.hunger=99;if(!countyRestReason(r,60).includes('Eat or drink'))throw Error('Starved player allowed to rest')
 const ruined=countyRoomAt(3);at(ruined,0);fieldAction();if(weatherSheltered()||!ui.innerHTML.includes('Damaged roof')||ui.innerHTML.includes('Rest 30 min'))throw Error('Ruined room falsely sheltered/restable')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();at(r,0)
 if(!countyDoorState(r).closed||!weatherSheltered())throw Error('Roof or door state lost after reload')
 create(true);start(true);g.p=[r.x,r.z];if(countyWeatherCovered()||countyRoomInterior())throw Error('Legacy room weather altered')
 console.log('County shelter: five distinct intact roofs, three exposed ruins, local cutaway, life needs/time/drying, security and hunger checks, independent reload and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
