const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(r,offset)=>{g.p=[r.x,r.front+offset];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const r=countyRoomAt(1);at(r,-1)
 if(!clear(r.x,r.front)||g.free.countyDoors||fieldVerb()!=='Door')throw Error('Fresh default open / no eager mutation')
 fieldAction();choose('Close door');if(clear(r.x,r.front)||!countyDoorState(r).closed)throw Error('Door lacks collision')
 g.p=[r.x,r.front+1.2];g.foes=[];g.scrap=8;fieldAction();choose('Open door');if(!clear(r.x,r.front))throw Error('Opened door remains solid')
 g.p=[r.x,r.front];fieldAction();if(!ui.innerHTML.includes('Step clear to close')||actions[1])throw Error('Closing can trap player')
 g.p=[r.x,r.front+1.2];fieldAction();choose('Close door')
 const f={p:[r.x,r.front-.86],home:[r.x,r.front-4],angle:Math.PI,hp:2,id:0,wait:0,alert:0,seen:null};g.foes=[f]
 if(countyDoorBreach(f,2)||countyDoorState(r).wear)throw Error('Blind enemy can breach')
 f.alert=5.5;f.seen=[r.x,r.front-4];if(countyDoorBreach(f,2)||countyDoorState(r).wear)throw Error('Same-side remote target breached')
 f.seen=g.p.slice();for(let i=0;i<9;i++)infected(f,.1)
 if(countyDoorState(r).wear!==1||clear(r.x,r.front))throw Error('Observed enemy did not damage real door')
 g.foes=[];g.p=[r.x,r.front+1.2];g.grace=60;const t=g.free.minutes,c=g.scrap;fieldAction();choose('Repair door');if(countyDoorState(r).wear||g.scrap!==c-1||g.free.minutes!==t+15||clear(r.x,r.front))throw Error('Timed repair, cost or collision wrong')
 f.p=[r.x,r.front-.86];f.react=0;f.wait=0;f.alert=5.5;f.countyPound=0;f.seen=g.p.slice();g.foes=[f]
 for(let i=0;i<27;i++)infected(f,.1)
 if(!countyDoorState(r).broken||!clear(r.x,r.front))throw Error('Enemy did not splinter doorway')
 g.foes=[];g.cool=0;g.evade=0;g.p=[r.x,r.front+1.2];fieldAction();if(ui.innerHTML.includes('Close door')||!ui.innerHTML.includes('Restore door'))throw Error('Broken door closes or cannot restore')
 const rest=g.free.minutes,n=g.scrap;choose('Restore door');if(countyDoorState(r).broken||!clear(r.x,r.front)||g.scrap!==n-2||g.free.minutes!==rest+30)throw Error('Restore ownership or timing wrong')
 g.p=[r.x,r.front+1.2];fieldAction();choose('Close door');save();menu()
 const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();at(r,-1)
 if(clear(r.x,r.front)||!countyDoorState(r).closed||Object.keys(g.free.countyDoors).length!==1)throw Error('Door state not saved independently')
 const other=countyRoomAt(4);at(other,-1);if(!clear(other.x,other.front)||countyDoorState(other).closed)throw Error('Door state leaked to another district')
 create(true);start(true);if(countyDoorFocus()||g.free.countyDoors||countyDoorBreach(f,.9))throw Error('Legacy doors mutated')
 console.log('County doors: real collision and occupancy, observation-limited infected attacks, finite damage/breach, timed material repair and restore, independent save and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
