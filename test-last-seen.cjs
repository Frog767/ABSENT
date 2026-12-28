const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(site,day)=>{const r=countyRoomAt(site);g.free.minutes=(day-1)*1440+600;g.p=[r.x+.82,r.z-2.14];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream();return r}
 create(true,true);start(true,true);g.water=7;const b=g.free,dates=countyContactWindow(2);at(2,dates.first)
 if(countyMeetings().length||!countyContactNear())throw Error('Unknown contact revealed')
 const threat=countyContactRecord(2,true);threat.injured=true
 if(countyMeetings().length)throw Error('Passive threat contact counted as meeting')
 fieldAction();const r=countyContactRecord(2),first=b.minutes
 if(r.meeting.at!==first||!r.meeting.injured||r.meeting.until!==dates.last||countyMeetings().length!==1)throw Error('Actual conversation missing')
 choose('Share 1 clean water');if(r.meeting.trust!==1||r.meeting.at!==first)throw Error('Latest actual trust not recorded')
 choose('Leave');b.minutes+=15;fieldAction();if(r.meeting.at!==first+15)throw Error('Later meeting did not update')
 const recorded=JSON.stringify(r.meeting);choose('Leave');b.minutes+=1440*3;countyMeetingsMenu();choose('Rhea');if(!ui.innerHTML.includes('Last spoken')||!ui.innerHTML.includes('last-known meeting place')||JSON.stringify(r.meeting)!==recorded)throw Error('Stale encounter misrepresented')
 choose('Mark last meeting entrance');if(b.roomBearing!==2)throw Error('Known entrance waypoint missing')
 save();menu();choose('Continue sandbox');if(JSON.stringify(countyContactRecord(2).meeting)!==recorded||countyMeetings()[0].site!==2)throw Error('Meeting not saved')
 delete countyContactRecord(2).meeting;if(countyMeetings()[0].meeting!==null)throw Error('Legacy date invented')
 create(true);start(true);if(countyMeetings().length)throw Error('Legacy mode leaked')
 console.log('Last Seen: passive contact excluded, exact observed time/trust/condition, historical not live, actual entrance waypoint, offline-compatible save and undated legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
