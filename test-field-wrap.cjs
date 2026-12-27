const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-6];g.foes=[];g.grace=80;g.hp=1;g.kits=1;b.injuries=['arm','leg'];b.bleedOpen=[true,true];b.bloodLoss=20;k.risk=b.minutes+120
 for(let i=0;i<3;i++)k.items['wrapCloth'+i]={type:'cloth',place:'pack',left:0};recalcKit()
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 const close=(a,c)=>Math.abs(a-c)<1e-7
 const t0=b.minutes;rheaAtHome();firstAid();choose('Temporary wrap · Forearm')
 if(g.hp!==1||g.kits!==1||clothIds().length!==2||b.minutes!==t0+5||wrapLeft(b,0)!==90||openBleeding(b)!==1||!close(b.bloodLoss,22.2)||k.risk!==t0+120)throw Error('Wrap cost or original wound state wrong')
 advanceField(10);choose('Temporary wrap · Lower leg');if(openBleeding(b)!==0||wrappedBleeding(b)!==2||wrapLeft(b,0)!==75||wrapLeft(b,1)!==90||!close(b.bloodLoss,25.5))throw Error('Independent wrap timers wrong')
 const projected=bloodForecast(b,100),exact=25.5-75*.1+15*.22+10*.44;if(!close(projected,exact))throw Error('Forecast expiry integration wrong '+projected+' '+exact)
 if(!timePreview(100).includes('resumes'))throw Error('Travel/rest preview did not reveal expiry')
 advanceField(100);if(!close(b.bloodLoss,exact)||openBleeding(b)!==2||wrappedBleeding(b)!==0)throw Error('Exact expiry and resumed bleed wrong')
 firstAid();choose('Temporary wrap · Lower leg');if(wrapLeft(b,1)!==90||clothIds().length!==0)throw Error('Replacement cost wrong')
 dress(0);if(g.hp!==2||g.kits!==0||b.injuries[0]!=='leg'||wrapLeft(b,0)!==90||openBleeding(b)!==0)throw Error('Normal dressing removed wrong wrap')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(wrapLeft(g.free,0)!==90||g.hp!==2||g.free.injuries[0]!=='leg'||clothIds().length!==0)throw Error('Saved wrap incorrect')
 create(true);start(true);g.hp=2;g.free.injuries=['arm'];g.free.bleedOpen=[true];g.free.kit.items.legacyCloth={type:'cloth',place:'pack',left:0};firstAid();if(ui.innerHTML.includes('Temporary wrap')||openBleeding())throw Error('Legacy wrap leaked')
 console.log('Field Care: actual cloth/time, separate ninety-minute control, exact piecewise preview/expiry, unchanged HP/fever, dressing alignment and reload passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
