const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);g.food=7;save();const legacy=JSON.stringify(read(wildSlot)),story=JSON.stringify(read(slot));menu()
 create(true,true);$('sandboxStart').selectedIndex=0;start(true,true)
 if(!isCountySandbox()||checkpointKey(g)!==sandboxSlot||JSON.stringify(read(wildSlot))!==legacy||!validBackup(JSON.stringify(g),sandboxSlot)||validBackup(JSON.stringify(g),wildSlot))throw Error('separate sandbox checkpoint')
 const b=g.free,home=b.patrolKey;if(home!=='0,0'||g.foes.length!==4)throw Error('initial zone')
 g.foes[0].hp=0;g.foes[1].hp=1;const firstHome=g.foes[1].home.slice();g.grace=30;for(const f of g.foes)f.alert=0
 const travelTo=i=>{travel(i);if(!actions[1])throw Error('route unavailable');actions[1]()}
 travelTo(1);if(b.patrolKey===home||b.patrols[home].foes[0].hp!==0||b.patrols[home].foes[1].hp!==1)throw Error('departure memorial')
 g.foes[2].hp=0;const orchard=b.patrolKey
 travelTo(0);if(b.patrolKey!==home||g.foes[0].hp!==0||g.foes[1].hp!==1||JSON.stringify(g.foes[1].home)!==JSON.stringify(firstHome))throw Error('patrol restored')
 patrolRefresh();if(g.foes[0].hp!==0||g.foes[1].hp!==1)throw Error('sleep immediately revived')
 travelTo(1);if(g.foes[2].hp!==0)throw Error('other zone not persistent')
 g.foes.forEach(f=>f.hp=0);patrolRefresh();if(g.foes.some(f=>f.hp))throw Error('cleared patrol did not stay cleared')
 b.minutes=b.patrols[orchard].refillAt;patrolRefresh();if(g.foes.filter(f=>f.hp>0).length!==1)throw Error('reinforcement not one per interval')
 patrolRefresh();if(g.foes.filter(f=>f.hp>0).length!==1)throw Error('repeat same instant refreshed twice')
 for(let i=0;i<80;i++)b.patrols['test'+i]={seen:i,refillAt:9999,foes:[]};trimPatrols(b);if(Object.keys(b.patrols).length!==64||!b.patrols[b.patrolKey])throw Error('bounded patrol ledger')
 const snapshot=JSON.stringify(recordFoes());save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));if(!row||!actions[row[1]])throw Error('sandbox continue unavailable');actions[row[1]]()
 if(!isCountySandbox()||JSON.stringify(recordFoes())!==snapshot||JSON.stringify(read(wildSlot))!==legacy||JSON.stringify(read(slot))!==story)throw Error('sandbox reload or legacy/story mutation')
 console.log('Separate new sandbox checkpoint, persistent defeated and wounded patrols across county travel/rest, one delayed reinforcement, 64-sector cap, saves isolated.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
