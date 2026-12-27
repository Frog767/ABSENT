const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const b=g.free;at([-8,-8]);b.minutes=479;b.len={work:true,missed:2};b.dee={maintenance:false};b.rhea={work:true,missed:1};b.noel={work:true,missed:2};b.store.food=0;b.store.water=0;b.store.scrap=5;g.food=3;g.water=3;advanceField(1)
 if(b.len.missed!==3||b.noel.missed!==3||b.rhea.missed!==2||b.len.food||b.noel.water)throw Error('Actual shortage state wrong')
 if(!residentCareAccess('len')||residentCareAccess('noel'))throw Error('Physical care reach wrong')
 const before=b.minutes;residentCareMenu('len');choose('Give late meal');if(g.food!==2||!b.len.food||b.len.water||b.len.missed!==3||b.minutes!==before+5)throw Error('Partial donation wrong')
 if(residentCareReady('len','food'))throw Error('Duplicate meal accepted')
 choose('Give late water');if(g.water!==2||!b.len.water||b.len.missed!==0||b.minutes!==before+10||b.store.food||b.store.water||b.store.scrap!==5)throw Error('Completed daily support wrong')
 at([8,-8]);residentCareMenu('rhea');choose('Give late meal');choose('Give late water');if(b.rhea.missed!==0||b.rhea.done!=='Rested after incomplete breakfast'||b.rheaNotes.at(-1).food||b.rheaNotes.at(-1).water)throw Error('Morning record erased or work repeated')
 at([-8,8]);residentCareMenu('noel');choose('Give late meal');choose('Give late water');if(b.noel.missed!==0||g.food!==0||g.water!==0||b.noel.done!=='Rested after incomplete breakfast'||b.lateCare.length!==6)throw Error('Noel care not conserved')
 noelWork();if(b.noelNotes.length!==1||b.vehicle?.condition)throw Error('Extra work pass')
 save();menu();choose('Continue sandbox');if(g.free.lateCare.length!==6||g.free.noel.missed!==0||g.free.rhea.missed!==0)throw Error('Saved actual support lost')
 create(true);start(true);at([-8,-8]);g.free.len={work:false,day:dayNumber(),food:false,water:false};communityMenu();if(ui.innerHTML.includes('Care for Len')||residentCareReady('len','food'))throw Error('Legacy feature leaked')
 console.log('Late Care: actual shortage, physical resident access, finite partial/full donations, missed streak rescue, no replayed work or overwritten morning shifts, and saved receipts passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
