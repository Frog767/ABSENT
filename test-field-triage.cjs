const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-6];g.foes=[];g.grace=80;g.hp=1;g.kits=1;b.injuries=['arm','leg'];b.bleedOpen=[true,true];b.bleedWrapUntil=[b.minutes+3,0];b.bloodLoss=20;k.risk=b.minutes+120;k.items.renewCloth={type:'cloth',place:'pack',left:0};recalcKit()
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 if(fieldPriorityWound(b).part!=='leg'||!fieldRewrapReady(0,b)||fieldRewrapReady(1,b))throw Error('Priority or renewal window incorrect')
 const t=b.minutes,loss=b.bloodLoss,cloth=clothIds().length;firstAid();choose('Bleeding forecast');if(!ui.innerHTML.includes('Next wrap expires')||!ui.innerHTML.includes('15 min'))throw Error('Forecast missing');choose('Forecast resting');choose('Back to first aid')
 if(b.minutes!==t||b.bloodLoss!==loss||clothIds().length!==cloth)throw Error('Forecast changed state')
 choose('Renew wrap · Forearm');const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Renew wrap · 1 cloth'));const stale=actions[e[1]]
 advanceField(1);stale();if(clothIds().length!==cloth)throw Error('Stale renewal consumed cloth')
 firstAid();choose('Renew wrap · Forearm');const at=b.minutes,expected=bloodForecast(b,5,1,false);choose('Renew wrap · 1 cloth')
 if(b.minutes!==at+5||g.hp!==1||g.kits!==1||clothIds().length!==0||wrapLeft(b,0)!==90||Math.abs(b.bloodLoss-expected)>1e-7)throw Error('Actual renewal cost/time/expiry integration incorrect')
 choose('Dress priority wound · Lower leg');if(g.hp!==2||g.kits!==0||b.injuries[0]!=='arm'||wrapLeft(b,0)!==90)throw Error('Priority dressing chose wrong wound')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.hp!==2||g.kits||wrapLeft(g.free,0)!==90)throw Error('Saved treatment lost')
 console.log('Field Triage: actual priority wound, precise forecast without mutation, stale renewal, finite wrap time/blood integration and saved treatment passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
