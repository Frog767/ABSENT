const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 function press(text){const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text));if(!row||typeof actions[row[1]]!=='function')throw Error('Missing action '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.p=[-3,-12];g.grace=60;g.scrap=20;g.food=10
 g.free.vehicle={checked:true,tireReady:true,roadReady:true,fuel:6000,condition:100,site:0}
 g.free.kit.items['trunk-tool']={type:'toolPliers',place:'pack',left:patterns.toolPliers[3]};recalcKit()
 const empty=vehicleQuote(1);sedanCargoMenu();press('Store scrap metal');press('Store 5 scrap metal')
 if(g.scrap!==15||sedanCargoStock().scrap!==5||sedanCargoWeight()!==10)throw Error('Resource ownership')
 press('Store workshop pliers');const tool=g.free.kit.items['trunk-tool'];if(tool.place!==sedanCargoPlace||sedanCargoWeight()!==10+patterns.toolPliers[2])throw Error('Equipment transfer')
 const load=sedanCargoWeight();const q=vehicleQuote(1)
 if(q.fuel<=empty.fuel||q.wear<=empty.wear||q.load!==load)throw Error('Cargo weight absent from route')
 const stale=vehicleQuote(1);sedanCargoQuote('food',true);press('Store 3 tinned meal');vehicleDrive(stale);if(vehicleSite()!==0)throw Error('Stale loaded quote accepted')
 sedanCargoQuote('scrap',true);const max=sedanCargoLimit('scrap',sedanCargoStock());press('Store '+max+' scrap metal');if(sedanCargoWeight()>sedanCargoCap||sedanCargoLimit('scrap',sedanCargoStock())!==0)throw Error('Overfilled trunk')
 const full=vehicleQuote(1),fuel=g.free.vehicle.fuel,condition=g.free.vehicle.condition;vehicleDrive(full)
 if(vehicleSite()!==1||g.free.vehicle.fuel!==fuel-full.fuel||g.free.vehicle.condition!==condition-full.wear||sedanCargoWeight()!==full.load||tool.place!==sedanCargoPlace)throw Error('Trunk cargo moved incorrectly')
 g.foes=[];g.cool=0;g.evade=0;sedanCargoMenu();press('Take workshop pliers');if(tool.place!=='pack'||sedanCargoWeight()!==full.load-patterns.toolPliers[2])throw Error('Gear retrieval')
 sedanCargoQuote('scrap',false);press('Take 3 scrap metal');const parkedStock=sedanCargoStock().scrap;const carried=g.scrap
 g.foes=[];travel(0);press('Travel now');if(sedanCargoAccess()||vehicleSite()!==1||sedanCargoStock().scrap!==parkedStock||g.scrap!==carried)throw Error('Walking retrieved or moved trunk')
 save();menu();press('Continue sandbox');if(sedanCargoStock().scrap!==parkedStock||vehicleSite()!==1)throw Error('Cargo persistence')
 console.log('Cargo Run: shared finite trunk capacity, exact resource/gear conservation, load-sensitive road preview, stale quote rejection, physical arrival, remote denial and offline save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
