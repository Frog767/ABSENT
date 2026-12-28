const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1);g.foes=[];g.cool=g.evade=0;g.p=districts[1].slice(0,2);cx=g.p[0];cz=g.p[1];stream();const q=currentCountyCrate(),before=JSON.stringify(g.found);if(!countyCrateBearing()||countyCrateBearing()[2]!=='CRATE')throw Error('Road discovery missing')
 g.p=[r.x,r.z];if(countyCrateBearing())throw Error('Inside competes with work');g.p=[r.x,r.front-1.2];if(countyCrateBearing())throw Error('Door context competes');g.p=countyHatchPoint(r).slice();if(countyCrateBearing())throw Error('Hatch context competes')
 g.p=districts[1].slice(0,2);g.cool=1;if(countyCrateBearing())throw Error('Pressure blocks discovery');g.cool=0;g.foes=[{p:[g.p[0]+2,g.p[1]],hp:2,visiblePlayer:true}];if(countyCrateBearing())throw Error('Pursuit blocks discovery')
 g.foes=[];if(!countyCrateBearing()||JSON.stringify(g.found)!==before)throw Error('Default did not restore or changed knowledge')
 markCountyCrate(q.site,q.key);const pin=JSON.stringify(b.supplyBearing);g.cool=1;if(supplyWaypoint()?.[2]!=='CRATE'||countyCrateBearing()||pin!==JSON.stringify(b.supplyBearing))throw Error('Explicit marker suppressed');g.cool=0
 b.roomBearing=1;g.p=[r.x,r.z];if(!countyRoomBearing()||countyCrateBearing())throw Error('Explicit building marker suppressed')
 for(const width of [240,320,390,844])for(const label of ['CRATE','Nine Pines','Blackwater County · Long forester road','SHELTER'])for(const metres of [0,12.4,1257,7071]){
  const measure=s=>s.length*7.8,got=compassBadge(label,metres,width,measure),max=Math.min(246,width-118)
  if(got.width>max||got.width<92||!got.label.endsWith(Math.round(metres)+'m')||measure(got.label)>got.width-49||!got.label.length)throw Error('Compass badge text escaped '+JSON.stringify(got))
 }
 console.log('Quiet Bearings: contextual default only, actual explicit waypoint preservation, exact distance and bounded responsive badge text passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
