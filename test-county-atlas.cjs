const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.grace=90
 for(let site=1;site<=8;site++){
  const d=districts[site];g.p=d.slice(0,2);cx=g.p[0];cz=g.p[1];stream();g.foes=[]
  if(countyRoomRecord(site)!=='Not explored')throw Error('Map reveals unseen contents')
  const target=countyRoomEntrance(site);markCountyRoom(site);const route=path.map(p=>p.slice())
  if(route.length<3||dist(route.at(-1),target)>.43||g.free.roomBearing!==site)throw Error('Local entrance route inaccessible '+site)
  const a=g.p.slice();update(.03);if(dist(a,g.p)>.001||walking)throw Error('Waypoints auto-move the body')
  for(let i=1;i<route.length;i++){const p=route[i],q=route[i-1];if(!clear(...p)||!clear((p[0]+q[0])*.5,(p[1]+q[1])*.5))throw Error('Route penetrates obstacle '+site)}
  const r=countyRoomAt(site);g.p=[r.x,r.z];cx=g.p[0];cz=g.p[1];stream();if(!countyRoomKnown(site)||!countyRoomRecord(site).includes('0/2 searched'))throw Error('Physical exploration not recorded')
 }
 county();if(!ui.innerHTML.includes('Buildings')||!ui.innerHTML.includes('Building · Orchard packing shed'))throw Error('Building section missing')
 countyRoomBrief(1);choose('Travel to district');choose('Travel now');if(g.free.roomBearing!==1||here().site!==1||!path.length)throw Error('Travel-and-mark failed')
 const r=countyRoomAt(1);g.p=[r.x-.45,r.spots[0][1]];g.foes=[];cx=g.p[0];cz=g.p[1];stream();g.cool=0;g.evade=0;fieldAction();g.t+=2;checkSearch();choose('Take all supplies');choose('Take all 3 supplies')
 if(!countyRoomRecord(1).includes('1/2 searched · 0 known supplies'))throw Error('Search status falsely knows untouched crate')
 choose('Leave');markCountyRoom(4);save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(g.free.roomBearing!==4||!countyRoomKnown(1)||!countyRoomRecord(1).includes('0 known supplies'))throw Error('Waypoint or records lost')
 fieldNotes();choose('Clear compass');if(g.free.roomBearing!=null||g.pin!=null)throw Error('Waypoint clear failed')
 create(true);start(true);county();if(ui.innerHTML.includes('Building ·')||g.free.countyVisits)throw Error('Legacy map changed')
 console.log('County atlas: all eight bounded navigable entrance paths, no auto-walk, physical discovery, known-only stock summaries, travel/waypoint, reload, clear and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
