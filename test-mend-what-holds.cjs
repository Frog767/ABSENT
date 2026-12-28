const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,required=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||required&&!actions[row[1]]||!required&&actions[row[1]])throw Error('Unexpected '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.1];g.foes=[];g.cool=g.evade=0;g.food=g.water=4;g.hunger=g.thirst=10;g.scrap=2;b.store.scrap=1;b.stock[2]={scrap:3,parts:1};b.minutes=600;b.security={condition:1,fence:{condition:0},door:{closed:false,wear:4}};b.kit.items.testHammer={type:'workHammer',place:'pack',left:1}
 const before=JSON.stringify(g),q=fieldPerimeterRepairFacts();if(q.total!==6||q.minutes!==90||q.fastMinutes!==80||q.pack!==2||q.locker!==1||q.missing!==4||q.toolWear!==1||!q.doorOpenAfter)throw Error('Incorrect actual repair budget '+JSON.stringify(q))
 fieldBaseSafetyMenu();if(!ui.innerHTML.includes('Current repairs · 6 scrap')||!ui.innerHTML.includes('80 min')||!ui.innerHTML.includes('restored broken door starts open')||JSON.stringify(g)!==before)throw Error('Read-only review changed state')
 const stale=action('Review recorded repair scrap');g.scrap=3;stale();if(!ui.innerHTML.includes('3 scrap missing from pack')||mode!=='pack')throw Error('Stale repair review opened ledger')
 action('Review recorded repair scrap')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.toLowerCase().includes('garage'))throw Error('Known ledger missing')
 fieldBaseSafetyMenu();const danger=action('Review recorded repair scrap');g.foes=[{p:g.p.slice(),hp:1}];danger();if(ui.innerHTML.includes('Review recorded repair scrap'))throw Error('Danger shortcut remains');g.foes=[]
 g.p=[8,9];fieldBaseSafetyMenu();if(!ui.innerHTML.includes('Remote watch record')||ui.innerHTML.includes('Open local perimeter watch'))throw Error('Remote work action')
 g.p=[-8,-6.1];g.scrap=6;fieldBaseSafetyMenu();action('Open local perimeter watch')();const minute=b.minutes;action('Work hammer perimeter repair')();if(b.security.condition!==2||g.scrap!==5||b.minutes!==minute+5||b.kit.items.testHammer.left!==0)throw Error('Real fast repair cost');action('Repair perimeter')();if(b.security.condition!==3||g.scrap!==4||b.minutes!==minute+20)throw Error('Real normal repair cost')
 action('Repair fence')();action('Repair fence')();if(b.security.fence.condition!==2||g.scrap!==2||b.minutes!==minute+50)throw Error('Real fence cost')
 redPineDoorMenu();action('Restore diner door')();if(redPineDoorState().wear!==0||redPineDoorState().closed||g.scrap!==0||b.minutes!==minute+80||b.store.scrap!==1)throw Error('Real door restoration cost')
 if(fieldPerimeterRepairFacts().total!==0)throw Error('Completed repair still quoted')
 create(true);start(true);g.free.security={condition:1};if(fieldPerimeterRepairFacts())throw Error('Legacy repair quote')
 console.log('Mend What Holds: exact installed component repair costs, work hammer finite wear, actual original restoration, local/remote/danger/stale guards and legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
