const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const b=g.free,k=b.kit,o=districts[7],p=foragePoint();at(o.slice(0,2));const c=crate(here());at([c[0]-1.5,c[1]]);if(forageNear()||!clear(...p)||!countyLocalPath(p).length)throw Error('Patch inaccessible or remote')
 at(p);if(!forageNear()||fieldVerb()!=='Forage'||forageLeft()!==2||forageSeason().name!=='Autumn')throw Error('Autumn physical patch incorrect')
 fieldAction();const began=b.minutes;choose('Gather one berry');choose('Gather one berry');if(forageLeft()!==0||b.minutes!==began+24)throw Error('Finite daily harvest/time')
 const ids=kitIds('pack').filter(id=>k.items[id].type==='berries');if(ids.length!==2||k.items[ids[1]].until!==b.minutes+240)throw Error('Item ownership/expiry incorrect')
 g.hunger=40;g.thirst=40;kitUse(ids[0]);if(g.hunger!==24||g.thirst!==26||k.items[ids[0]])throw Error('Actual use not finite')
 kitMove(ids[1],freshShelf);if(freshMeals()!==0||!shareableFood('berries'))throw Error('Half meal integration wrong')
 b.forage={day:dayNumber()-1,taken:2};if(forageLeft()!==2)throw Error('Daily renewal absent')
 const winter=(Date.UTC(2026,11,1)-Date.UTC(2026,9,14))/86400000*1440+600,spring=(Date.UTC(2027,2,1)-Date.UTC(2026,9,14))/86400000*1440+600,summer=(Date.UTC(2027,5,1)-Date.UTC(2026,9,14))/86400000*1440+600
 b.minutes=winter;if(forageLeft()!==0||forageSeason().name!=='Winter')throw Error('Winter ripe fruit')
 b.minutes=spring;if(forageLeft()!==1)throw Error('Spring rate');b.minutes=summer;if(forageLeft()!==3)throw Error('Summer rate')
 b.forage={day:dayNumber(),taken:1};save();menu();choose('Continue sandbox');if(forageLeft()!==2||g.free.forage.taken!==1)throw Error('Seasonal record lost')
 create(true);start(true);at(p);if(forageNear()||fieldVerb()==='Forage')throw Error('Legacy altered')
 console.log('Wild Harvest: actual patch reach, original collision, exact seasonal daily limits and time, unique perishable portions, finite use and shared food integration, saved depletion and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
