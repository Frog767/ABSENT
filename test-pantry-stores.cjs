const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const h=firHomes[0],s=firState(h),b=g.free,k=b.kit;at([-23.25,h.z-1.3]);s.door=s.window=s.locked=false;b.safehouse=h.id;s.stove={until:b.minutes+45};g.scrap=4;g.water=4;g.food=1
 for(const [id,type,expiry] of [['bad','berries',10],['old','pear',30],['next','berries',55],['new','apple',120],['other','banana',180],['last','pear',240]])k.items[id]={type,place:'pack',left:0,until:b.minutes+expiry};recalcKit()
 if(fruitPreserveIds().join(',')!=='old,next')throw Error('Oldest eligible fruit not selected')
 houseStoveMenu(h);choose('Seal fruit ration');if(!ui.innerHTML.includes('Ripe pear')||!ui.innerHTML.includes('Foraged berry portion'))throw Error('Actual ingredients absent')
 const t=b.minutes,before=skillCount('cooking');choose('Seal fruit ration');if(b.minutes!==t+20||g.scrap!==3||g.water!==3||g.food!==2||k.items.old||k.items.next||!k.items.bad||!k.items.new||houseStoveLeft(h)!==25||skillCount('cooking')<=before)throw Error('Actual local conservation or skill wrong')
 at([-8,-8]);b.mech={installed:true,until:b.minutes+20};b.cookPower=true;poweredKitchen();choose('Seal fruit ration');choose('Seal fruit ration')
 if(g.food!==3||g.scrap!==2||g.water!==2||k.items.new||k.items.other||!k.items.last||powerLeft()!==0)throw Error('Diner recipe, output or heat incorrect')
 if(fruitPreserveReady(()=>true))throw Error('Spoiled/insufficient two fruits accepted')
 save();menu();choose('Continue sandbox');if(g.food!==3||g.free.kit.items.new||!g.free.kit.items.last)throw Error('Saved ownership lost')
 create(true);start(true);at([-8,-8]);g.free.mech={installed:true,until:g.free.minutes+30};g.free.cookPower=true;poweredKitchen();if(ui.innerHTML.includes('Seal fruit ration'))throw Error('Legacy feature leaked')
 console.log('Pantry Stores: actual oldest eligible fruit, expiry, real carried materials, finite heat and time, cooking skill, both kitchens, saved output and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
