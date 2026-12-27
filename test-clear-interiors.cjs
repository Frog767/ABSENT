const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(4);g.foes=[];g.grace=80;g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];third=false;stream()
 const key=districts[4][0]/64+','+districts[4][1]/64,iso=cells.get(key),block=[...iso.blocks.map(r=>r.join(','))].join('|')
 if(countyRevealSite!==4||countyRoofCutSite!==4||!clear(...g.p)||clear(r.x+2.4,r.z))throw Error('Actual cutaway or collision wrong')
 third=true;stream();const normal=cells.get(key);if(countyRevealSite!==null||countyRoofCutSite!==4||normal===iso||normal.blocks.map(r=>r.join(',')).join('|')!==block)throw Error('Third-person restored geometry/collision incorrect')
 third=false;stream();if(countyRevealSite!==4||cells.get(key)===normal)throw Error('Isometric restoration failed')
 const ruined=countyRoomAt(3);g.p=[ruined.x,ruined.z];cx=g.p[0];cz=g.p[1];stream();if(countyRevealSite!==3||countyRoofCutSite!==null)throw Error('Ruined room cutaway not supported')
 create(true);start(true);stream();if(countyRevealSite!==null)throw Error('Legacy cutaway leaked')
 console.log('Clear Interiors: view-specific nearby county cutaway, original collision identical, switching camera/district and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
