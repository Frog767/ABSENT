const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free
 const move=site=>{const r=countyRoomAt(site),w=countyContactWindow(site);b.minutes=(w.first-1)*1440+600;g.foes=[];g.grace=80;g.p=[r.x+1.48,r.z-2.14];cx=g.p[0];cz=g.p[1];stream();g[countyContactDefs[site].want]=0;countyContactTalk();return countyContactRecord(site)}
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 const r=move(2),local=g.p.slice(),before=JSON.stringify(r.pack),clock=b.minutes;choose('Promise to bring')
 if(!countyPromisePending(r,b)||r.trust||JSON.stringify(r.pack)!==before||b.minutes!==clock||r.promise.due!==clock+720)throw Error('Promise cost/time wrong')
 countyPromisesMenu();choose('Rhea · Pending');choose('Mark recorded meeting place');if(b.roomBearing!==2)throw Error('Actual meeting marker missing')
 g.p=local.slice();g.water=1;countyContactTalk();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Keep promise'));const stale=actions[e[1]]
 g.p=[0,0];stale();if(g.water!==1||r.promise.state!=='pending')throw Error('Remote promise fulfillment')
 g.p=local.slice();countyContactTalk();choose('Keep promise');if(g.water||r.pack.water!==1||r.promise.state!=='kept'||r.trust!==2||!r.helped)throw Error('Actual transfer and trust wrong')
 const missed=move(3);choose('Promise to bring');advanceField(721);if(missed.promise.state!=='missed'||missed.trust!==-1)throw Error('Missed deadline not applied');advanceField(15);if(missed.trust!==-1)throw Error('Deadline repeated')
 const release=move(4);choose('Promise to bring');choose('Tell them you cannot bring it');if(release.promise.state!=='released'||release.trust!==0||release.helped)throw Error('Honest release wrong')
 const gone=move(8);choose('Promise to bring');gone.departed=true;advanceField(1);if(gone.promise.state!=='unavailable'||gone.trust!==0)throw Error('Contact departure penalty wrong')
 if(countyPromiseRows().length!==4)throw Error('Actual records missing')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.countyContacts[2].promise.state!=='kept'||g.free.countyContacts[3].promise.state!=='missed')throw Error('Saved promises lost')
 console.log('Word Given: actual finite promise and local transfer, time deadline exactly once, honest release/departure, known route and independent saved record passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
