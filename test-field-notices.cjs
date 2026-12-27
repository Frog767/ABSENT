const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),def=countyNoticeDefs[1];g.foes=[];g.grace=80;g.p=[r.x,r.z+3.1];cx=g.p[0];cz=g.p[1];stream()
 if(!countyNoticeFocus()||!clear(...g.p)||knownCountyNotices().length)throw Error('Notice physical access/unknown record wrong')
 countyNoticeMenu(r);if(ui.innerHTML.includes(def.text)||b.countyRumors?.[def.lead])throw Error('Unread notice revealed')
 const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Read faded'));const read=actions[a[1]],before=b.minutes
 g.p=[0,0];read();if(b.countyNotices?.[1]||b.minutes!==before)throw Error('Remote notice read succeeded')
 g.p=[r.x,r.z+3.1];countyNoticeMenu(r);const again=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Read faded'));actions[again[1]]()
 if(!b.countyNotices[1]||!b.countyRumors[def.lead]||b.minutes!==before+5||!ui.innerHTML.includes(def.text)||!countyRoomRecord(1).includes('Notice read'))throw Error('Actual note read wrong')
 if(supplyLedgerRows().some(x=>x.id.startsWith('county:'+def.lead+':'))||!countyRoomRecord(def.lead).includes('Reported shelter'))throw Error('Rumor fabricated loot or failed map')
 if(!notebookEntries().some(n=>n.id==='county-notice-1'&&n.body===def.text))throw Error('Recovered note missing notebook')
 countyNoticeMenu(r);if(b.minutes!==before+5||ui.innerHTML.includes('Read faded notice'))throw Error('Repeated note cost')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(knownCountyNotices().length!==1||!g.free.countyRumors[def.lead])throw Error('Saved clue lost')
 create(true);start(true);if(knownCountyNotices().length)throw Error('Legacy note leaked')
 console.log('Field Notices: physical one-time read, exact time, known-only authored record and reported building clue, no invented stock, saved state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
