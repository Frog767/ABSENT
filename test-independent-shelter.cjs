const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.grace=60;g.scrap=12;const b=g.free,k=b.kit
 for(let i=0;i<6;i++)k.items['house-cloth'+i]={type:'cloth',place:'pack',left:0};recalcKit()
 const at=h=>{g.p=[-20,h.z];cx=-20;cz=h.z;g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream();const s=firState(h);s.door=s.window=s.locked=false}
 const a=firHomes[0],c=firHomes[1];at(a);houseMenu(a);press('Claim safehouse');press('Move in here');press('Rain collector')
 let t=b.minutes,n=clothIds().length;press('Fit rain collector');const s=firState(a)
 if(!s.water||houseWaterCount(s)||g.scrap!==10||clothIds().length!==n-1||b.minutes!==t+25)throw Error('Collector installation')
 t=b.minutes;n=clothIds().length;press('Fit local game filter')
 if(houseFilterLeft(s)!==4||g.scrap!==9||clothIds().length!==n-1||b.minutes!==t+25)throw Error('Filter installation')
 at(c);houseMenu(c);press('Claim safehouse');press('Move in here');press('Rain collector');press('Fit rain collector');const other=firState(c)
 b.minutes=b.nextRain-1;advanceField(1);if(houseWaterCount(s)!==1||houseWaterCount(other)!==1||claimed(a)||!claimed(c))throw Error('Independent rain or claim migration')
 s.water.count=4;b.minutes=b.nextRain-1;advanceField(1);if(houseWaterCount(s)!==4||houseWaterCount(other)!==2)throw Error('Capacity/independence')
 at(a);houseWaterMenu(a);const raw=rawBottles().length,clean=g.water;t=b.minutes;press('Draw untreated portion')
 if(rawBottles().length!==raw+1||houseWaterCount(s)!==3||g.water!==clean||b.minutes!==t+5)throw Error('Draw did not conserve')
 t=b.minutes;press('Treat stored portion');if(g.water!==clean+1||houseWaterCount(s)!==2||houseFilterLeft(s)!==3||houseWaterCount(other)!==2||b.minutes!==t+15)throw Error('Local treatment cost')
 n=clothIds().length;t=b.minutes;press('Service local filter');if(houseFilterLeft(s)!==4||clothIds().length!==n-1||b.minutes!==t+20)throw Error('Service cost')
 save();menu();press('Continue sandbox');if(houseWaterCount(firState(a))!==2||houseWaterCount(firState(c))!==2||houseFilterLeft(firState(a))!==4||!claimed(c))throw Error('House collectors not persisted')
 create(true);start(true);if(isCountySandbox()||firState(a).water)throw Error('Legacy house mutated')
 console.log('Independent Shelter: real claim, finite collector/filter and materials, separate rain and cap, off-claim draw/treat, service and saved two-house state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
