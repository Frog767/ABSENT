const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.hunger=g.thirst=0;g.water=3;g.p=[20,20]
 let at=-1;for(let t=0;t<2880;t+=5)if(groundMoisture(t)>.85){at=t;break}if(at<0)throw Error('No wet fixture')
 b.minutes=at;walking=true;advanceField(.5,1);const mud=fieldGrime();if(!(mud>0))throw Error('Actual wet walking not recorded')
 g.p=[0,20];advanceField(.5,1);if(fieldGrime()!==mud)throw Error('Road added grime')
 walking=false;g.p=[-8,-7.1];const f={id:0,p:[-8,-6.2],home:[-8,-6.2],hp:0,angle:0,wait:0};g.foes=[f];seedCorpse(f);g.cool=g.evade=0;g.stone=null;startCorpseSearch(f);g.t=scouting.start+scouting.seconds+.001;checkSearch()
 if(mode!=='loot'||!f.corpse.searched||Math.abs(fieldGrime()-mud-12)>1e-8)throw Error('Actual completed corpse search grime')
 corpseLootMenu(f);if(Math.abs(fieldGrime()-mud-12)>1e-8)throw Error('Reopened body added grime')
 beginBodyDrag(f);const old=g.p.slice(),next=[old[0],old[1]+.5];stepBodyDrag(old,next);g.p=next;releaseBodyDrag();if(Math.abs(fieldGrime()-mud-12.8)>1e-7)throw Error('Actual physical drag grime')
 b.grime=65;const dirty=costume(paint[g.coat],true,false,0,false),originalGrime=b.grime;b.grime=0;const clean=costume(paint[g.coat],true,false,0,false);b.grime=originalGrime
 if(heroGrimeTier()!==2||dirty.points.length!==clean.points.length||dirty.points.some((p,i)=>JSON.stringify(p.slice(0,6))!==JSON.stringify(clean.points[i].slice(0,6)))||JSON.stringify(dirty.points)===JSON.stringify(clean.points))throw Error('Actual grime palette not geometry-neutral')
 const started=b.minutes,water=g.water;fieldCareMenu();const stale=actions[1];g.p=[20,20];stale();if(g.water!==water||b.minutes!==started||fieldGrime()!==65)throw Error('Remote stale wash altered state')
 g.p=[-8,-7.1];fieldCareMenu();actions[1]();if(fieldGrime()!==25||g.water!==water-1||b.minutes!==started+10||heroGrimeTier()!==1)throw Error('Actual wash conservation')
 save();menu();actions.find(Boolean)();if(fieldGrime()!==25||heroGrimeTier()!==1)throw Error('Saved grime lost')
 create(true);start(true);g.free.grime=90;if(fieldGrime()||heroGrimeTier())throw Error('Legacy grime altered')
 console.log('Field Grime: actual wet walking, road exclusion, finite first body search and drag, exact wash cost/time, saved visual tiers and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
