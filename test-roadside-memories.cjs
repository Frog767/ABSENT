const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;b.rounds=[1,2,3,4,5,6,7,8,0];b.minutes=600;b.nextRain=1080;g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.p=districts[8].slice(0,2);g.food=5;g.water=5
 if(roadsideMeetings().length!==0)throw Error('Unseen roadside names')
 trade();if(roadsideMeetings().length)throw Error('Remote conversation recorded')
 g.p=traveler();cx=g.p[0];cz=g.p[1];stream();g.foes=[];if(!canTalk())throw Error('Actual Len unreachable')
 trade();let rows=roadsideMeetings();if(rows.length!==1||rows[0].site!==8||rows[0].name!=='Len'||rows[0].meeting.at!==600||rows[0].meeting.dealt)throw Error('Actual conversation not recorded')
 action('Help Len home')();rows=roadsideMeetings();if(!rows[0].meeting.dealt||g.food!==4||!g.deals[8])throw Error('Actual deal snapshot wrong')
 action('Offer Len a bed')();action('Invite Len to Red Pine')();if(!b.len||b.len.arrives!==690||roadsideMeetings()[0].meeting.at!==600)throw Error('Recruitment changed last spoken record')
 const raw=JSON.stringify(g);countyMeetingsMenu();if(!ui.innerHTML.includes('1 recorded')||!ui.innerHTML.includes('Len · Roadside')||JSON.stringify(g)!==raw)throw Error('Combined journal mutated game')
 action('Len · Roadside')();if(!ui.innerHTML.includes('Joined the community')||!ui.innerHTML.includes('Day 1 · 10:00'))throw Error('Actual recorded district/status missing')
 const pos=JSON.stringify(g.p),at=b.minutes;action('Review recorded district route')();if(!ui.innerHTML.includes('Travel now')||JSON.stringify(g.p)!==pos||b.minutes!==at)throw Error('Route review auto traveled')
 save();menu();actions[0]();const c=g.free;if(roadsideMeetings().length!==1||!roadsideMeetings()[0].meeting.dealt||roadsideMeetings()[0].meeting.at!==600||!c.len)throw Error('Saved meeting missing')
 delete c.roadsideMeetings;const old=roadsideMeetings();if(old.length!==1||old[0].meeting!==null)throw Error('Old deal fabricated date')
 create(true);start(true);g.deals[8]=true;if(roadsideMeetings().length)throw Error('Legacy roadside journal leaked')
 console.log('Roadside Memories: actual physical conversation/deal/recruitment, no unseen date, combined journal, route read-only, save and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
