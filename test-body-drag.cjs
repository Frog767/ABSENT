const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[0,0];cx=0;cz=0;g.grace=80;g.foes=[];g.free.patrolKey=patrolKey();stream()
 const f={p:[0,1.1],home:[0,1.1],angle:0,hp:0,id:0,wait:0,alert:0,seen:null};g.foes=[f];seedCorpse(f);f.corpse.searched=true;f.corpse.stock={}
 if(corpseFocus()||bodyFocus()!==f||fieldVerb()!=='Body')throw Error('Depleted body not movable')
 beginBodyDrag(f);if(!bodyDrag||fieldVerb()!=='Release body'||pace()>1.25)throw Error('No actual dragging state')
 const before=g.p.slice(),bodyBefore=f.p.slice(),stam=g.stam;keys.d=true;keys.shift=true
 if(running())throw Error('Can sprint while dragging')
 for(let i=0;i<10;i++)update(.05)
 keys={}
 const diff=[g.p[0]-before[0],g.p[1]-before[1]]
 if(!bodyDrag||Math.hypot(...diff)<.2||Math.abs(f.p[0]-bodyBefore[0]-diff[0])>.00001||Math.abs(f.p[1]-bodyBefore[1]-diff[1])>.00001||g.stam>=stam)throw Error('Body movement or stamina not coupled')
 fieldAction();if(bodyDrag||fieldVerb()!=='Body')throw Error('Release failed')
 const dropped=f.p.slice();save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 const saved=g.foes.find(f=>f.id===0);if(bodyDrag||dist(saved.p,dropped)>.001)throw Error('Position not preserved or drag resumed')
 g.p=[-3,-9.5];cx=-3;cz=-9.5;saved.p=[-3,-10.7];g.foes=[saved];g.stam=100;g.cool=0;g.evade=0;stream();beginBodyDrag(saved)
 if(!bodyDrag)throw Error('Cannot start clearance case')
 const old=g.p.slice();g.p=[-2.5,-9.5];stepBodyDrag(old,g.p)
 if(bodyDrag||dist(saved.p,[-3,-10.7])>.001)throw Error('Dragged body clipped vehicle')
 g.p=[0,0];saved.p=[0,1.1];g.foes=[saved];g.cool=0;g.evade=0;g.stam=100;beginBodyDrag(saved);fight()
 if(bodyDrag)throw Error('Combat did not release')
 g.cool=0;g.evade=0;g.stam=100;g.foes=[saved];beginBodyDrag(saved);pack();if(bodyDrag)throw Error('Menu did not release')
 console.log('The Burden: actual coupled touch-style movement, slow pace, stamina cost, release, vehicle collision, combat/menu cancellation and saved dropped position passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
