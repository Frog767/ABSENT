const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 const eq=(a,b)=>Math.abs(a-b)<1e-6
 create(true,true);start(true,true);g.foes=[];g.grace=90;const b=g.free;g.p=juneAtHome().p.slice();b.tension=40
 if(junePauseReason(b))throw Error(junePauseReason(b))
 diner();pick('Sit with June')();if(!ui.innerHTML.includes('40% → 32%')||!ui.innerHTML.includes('Field tension 32% if uninterrupted'))throw Error('Forecast disagrees')
 const before=b.minutes,snapshot=JSON.stringify([g.food,g.water,g.kits,g.parts,g.scrap,b.store,g.hp]);pick('Sit together')()
 const outcome=fieldTension(),record=b.junePause
 if(!eq(outcome,32.05)||b.minutes!==before+15||record.before!==40||record.after!==outcome||record.next!==b.minutes+180||JSON.stringify([g.food,g.water,g.kits,g.parts,g.scrap,b.store,g.hp])!==snapshot)throw Error('Actual finite social outcome')
 if(junePauseReason(b)!=='June has other work')throw Error('Cooldown missed')
 save();menu();actions[0]();if(g.free.junePause.next!==record.next||!eq(fieldTension(),outcome))throw Error('Record not persisted')
 const saved=g.free;delete saved.junePause;g.p=juneAtHome().p.slice();junePauseQuote();const stale=pick('Sit together');const time=saved.minutes;saved.trip={kind:'county-cache',back:time+60};stale();if(saved.minutes!==time||junePauseReason(saved)!=='June is away')throw Error('Stale resident access')
 delete saved.trip;g.foes=[{p:g.p.slice(),hp:2}];if(junePauseReason(saved)!=='Clear nearby danger')throw Error('Danger guard')
 g.foes=[];saved.roundsOn=true;saved.helped=true;saved.minutes=470;if(junePauseReason(saved)!=='June has the morning check')throw Error('Morning job guard')
 create(true);start(true);g.free.tension=40;if(junePauseReason(g.free)!=='Unavailable')throw Error('Legacy social recovery leaked')
 console.log('A Quiet Table: actual June presence, finite 15 minute outcome, unchanged stock/health, cooldown, save, stale/access/job and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
