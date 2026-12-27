const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const story=JSON.stringify(read());create(true);start(true);g.foes=[];g.p=[-8,-7.1];const b=g.free
 g.food=10;g.water=4;g.scrap=2;b.store.food=2;b.store.scrap=1
 const press=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable');actions[row[1]]()}
 const startTime=b.minutes;locker();press('Move a stack');press('Store tinned meal');press('Five more')
 if(g.food!==10||b.store.food!==2||b.minutes!==startTime)throw Error('selection mutated stock')
 press('Store 6 tinned meal');if(g.food!==4||b.store.food!==8||b.minutes!==startTime)throw Error('exact store')
 press('Take tinned meal');press('Select all 8');if(!ui.innerHTML.includes('Heavy pack'))throw Error('load projection missing');press('Take 8 tinned meal')
 if(g.food!==12||b.store.food!==0)throw Error('exact take all')
 press('Store scrap metal');press('Select all 2');g.foes=[{hp:1,p:g.p.slice()}];press('Store 2 scrap metal')
 if(g.scrap!==2||b.store.scrap!==1)throw Error('unsafe confirm changed stock')
 g.foes=[];lockerQuantity('scrap','store',2);g.scrap=1;press('Store 2 scrap metal');if(g.scrap!==1||b.store.scrap!==1)throw Error('stale confirm duplicated or stole')
 press('Store 1 scrap metal');if(g.scrap!==0||b.store.scrap!==2)throw Error('stale quantity recovery')
 save();menu();actions[0]();if(g.free.store.scrap!==2||g.food!==12||g.free.store.food!==0||JSON.stringify(read())!==story)throw Error('save or story isolation')
 console.log('Exact locker batch store/take, no time, overload preview, stale and danger guards, save ownership passed')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
