const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 const fail=(ok,msg)=>{if(!ok)throw Error(msg)}
 const press=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable in '+mode);actions[row[1]]()}
 create(true);start(true);g.foes=[];g.p=[-8,-7.1];g.scrap=3
 const b=g.free;fail(!b.dee&&!b.deeCot,'old save has no Dee')
 communityMenu();press('Spare cot');press('Fit a spare cot');fail(b.deeCot&&g.scrap===1,'cot costs real pack scrap')
 b.rounds=[1,2,3,4,5,6,7,0,8];g.p=districts[7].slice(0,2);g.p=traveler();g.water=5;g.food=2
 fail(canTalk(),'Dee must be reachable on her normal round')
 trade();press('Trade for a meal');fail(g.deals[7]&&g.water===4&&g.food===3,'old trade remains')
 press('Offer Dee a cot');g.foes=[{hp:1,p:g.p.slice()}];press('Invite Dee to Red Pine');fail(!b.dee,'danger blocks invitation')
 g.foes=[];trade();press('Offer Dee a cot');press('Invite Dee to Red Pine')
 fail(b.dee?.arrives===b.minutes+120&&!visiting(7)&&!traveler(),'unique traveller')
 fail(ABSENTCommunity.networkSummary(contactFacts(b)).contacts.find(c=>c.label==='Dee').status==='On the road to Red Pine','contact network travel')
 b.len={work:true};b.bed={crop:'pea',stage:0};b.rations={enabled:true};b.store={food:4,water:4,scrap:4,parts:0,kits:0};b.filter=true;b.filterUsed=10;b.nextRain=99999
 advanceField(48);fail(b.dee.arrives&&!b.dee.day&&b.store.food===2&&b.store.water===1,'Dee does not eat en route; Len watered')
 advanceField(72);fail(!b.dee.arrives&&!b.dee.day,'Dee arrival')
 g.p=[-8,-7.1];fail(deeAtHome()&&clear(...deeAtHome().p),'Dee actual home model clear')
 fail(ABSENTCommunity.networkSummary(contactFacts(b)).residents.includes('Dee'),'network home')
 b.store.food=4;b.store.water=4;b.filterUsed=10;b.bed={crop:'pea',stage:0};b.workReserves={water:1,scrap:1}
 advanceField(1368);fail(b.dee.day===2&&b.dee.food&&b.dee.water&&b.dee.done==='Cleaned rain filter','maintenance after arrival')
 fail(b.store.food===1&&b.store.water===1&&!b.bed.due,'all breakfasts before optional Len water')
 fail(b.filterUsed===0&&b.store.scrap===4,'filter cleared without scrap')
 const rows=shiftRows(b).filter(r=>r.day===2);fail(rows.length===2&&rows.every(r=>r.extraWaterUsed===0)&&rows[0].id!==rows[1].id,'distinct exact real notes')
 fail(g.scrap===1&&g.food===3&&g.water===4,'only cot and old trade consumed player stock')
 advanceField(0);residentMorning();deeWork();fail(shiftRows(b).filter(r=>r.day===2).length===2&&b.store.food===1,'no duplicate breakfast')
 deeMenu();press('Let Dee rest');fail(!b.dee.maintenance,'role disabled')
 save();menu();actions[0]();g.foes=[];const c=g.free
 fail(c.deeCot&&!c.dee.maintenance&&shiftRows(c).length>=2,'offline save fields')
 c.len.work=false;c.rations.enabled=false
 for(let i=0;i<4;i++){c.store.food=1;c.store.water=2;advanceField(1440);if(i===2)fail(c.dee.missed===3,'third shortage warning')}
 fail(!c.dee&&c.deeLeft.arrives>c.minutes&&!visiting(7)&&c.deeCot&&g.deals[7],'departure keeps original cache and deal')
 fail(shiftRows(c).some(r=>r.name==='Dee'&&r.outcome==='Left after repeated breakfast shortages'),'departure recorded')
 advanceField(2880);fail(canInviteDee(c),'returns after cooldown')
 console.log('Second resident: genuine rare trade/invite, travel, morning priority, maintenance, records, absence/departure, original deal, persistence passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
