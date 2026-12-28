const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=title=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(title)&&actions[r[1]]);if(!row)throw Error('Missing '+title);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[-8,8.5];g.scrap=3;g.parts=2
 const began=g.free.minutes;garageShutterMenu();press('Fit garage shutter')
 const b=g.free; if(b.garageShutter.placement!=='garage-v2'||b.garageShutter.closed||g.scrap!==1||g.parts!==1||b.minutes!==began+20)throw Error('Build cost or ownership')
 g.p=[-8,10.1];fieldAction();press('Lower shutter')
 if(clear(-8,11.19)||sight([-8,10.2],[-8,12.3])||!clear(8,11.19)||!sight([8,10.2],[8,12.3]))throw Error('Wrong physical threshold or relay blocked')
 g.p=[-8,12.3];selectLocalWalk('point-2',0,0,'');if(!localWalkPlot().partial)throw Error('Map routes through shut garage')
 fieldAction();press('Raise shutter');play();if(!localWalkPlot()||localWalkPlot().partial||!clear(-8,11.19))throw Error('Opened garage still blocked')
 g.p=[-8,11.19];fieldAction();if(!ui.innerHTML.includes('Step clear of threshold'))throw Error('Occupied closure allowed')
 // Saved ownership from old releases is migrated, with no refunds or cost.
 b.garageShutter={installed:true,closed:true};g.p=[8,12.3];const resources=[g.scrap,g.parts,b.minutes];prepare()
 if(!b.garageShutter.closed||b.garageShutter.placement!=='garage-v2'||clear(-8,11.19)||!clear(8,11.19)||JSON.stringify(resources)!==JSON.stringify([g.scrap,g.parts,b.minutes]))throw Error('Wrong old save migration')
 b.garageShutter={installed:true,closed:true};g.p=[-8,11.19];prepare()
 if(b.garageShutter.closed||!clear(-8,11.19)||!b.garageShutter.installed||!g.events.at(-1).includes('corrected threshold'))throw Error('Occupied migration trapped player')
 b.garageShutter={installed:true,closed:true};g.p=[-8,9];g.foes=[{p:[-8,11.19],hp:2}];migrateGarageShutter();if(b.garageShutter.closed)throw Error('Occupied migration trapped infected')
 g.foes=[];g.p=[-8,8.5];save();menu();actions[0]();if(g.free.garageShutter.placement!=='garage-v2'||g.free.garageShutter.closed)throw Error('Migrated save did not persist')
 console.log('Right Door: exact garage ownership and cost, actual correct collision/sight and relay passage, partial route, both-side operation, occupied player/infected migration and persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
