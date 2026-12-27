const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=60;stream();b.minutes=479;b.len={work:true,missed:2};b.dee={maintenance:false,missed:1};b.rhea={work:true,missed:2};b.store.food=b.store.water=0;g.food=g.water=0;advanceField(1);b.store.food=b.store.water=3;b.workReserves={food:2,water:2}
 const rows=residentCareBoardRows(b);if(rows.length!==3||rows.filter(r=>r.missing>0).length!==3||residentCarePriority(b).key!=='len'||residentCareSharedReady('rhea','food',b))throw Error('Actual roster priority or remote locker guard wrong')
 const choose=text=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text));if(!e||!actions[e[1]])throw Error('Missing '+text);actions[e[1]]()}
 const time=b.minutes;residentCareBoard(()=>{});choose('Next local resident · Len');choose('Give shared late meal');if(b.store.food!==2||g.food||!b.len.food||b.len.water||b.minutes!==time+5||residentCareSharedReady('len','food',b))throw Error('Actual shared meal or duplicate guard wrong')
 choose('Give shared late water');if(b.store.water!==2||g.water||!b.len.water||b.len.missed||b.minutes!==time+10||b.lateCare.some(q=>q.source!=='locker')||b.lateCare.length!==2)throw Error('Actual shared care/receipt wrong')
 choose('Back');if(!ui.innerHTML.includes('Resident care board')||residentCarePriority(b)?.key==='len'||residentCareSharedReady('dee','food',b))throw Error('Board return or reserve protection wrong')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.store.food!==2||g.free.store.water!==2||g.free.lateCare[0].source!=='locker'||g.free.len.missed!==0)throw Error('Saved source or ownership wrong')
 console.log('Care Roster: actual known priority, local real shared stock above reserve, duplicate and remote guard, source receipts and saved return passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
