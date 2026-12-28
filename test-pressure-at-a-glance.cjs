const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const r=countyRoomAt(1);g.p=[r.x,r.z];cx=g.p[0];cz=g.p[1];stream();countyDoorWrite(r,true,0);g.grace=90;
 const old=()=>g.cool||g.evade||g.foes.some(f=>f.hp&&dist(f.p,g.p)<12&&(f.wind||f.charge||f.visiblePlayer||f.alert&&sight(f.p,g.p)))
 for(const p of [[r.x+3.1,r.z],[r.x,r.z+1],[r.x+20,r.z]])for(const flag of ['none','alert','wind','charge','visiblePlayer'])for(const cool of [0,.5])for(const evade of [0,.2]){
  const f={p:p.slice(),hp:2,alert:0};if(flag!=='none')f[flag]=1;g.foes=[f];g.cool=cool;g.evade=evade
  const was=old(),q=countyPressureReadout(),want=livePursuit()?'pursuit':cool||evade?'action':null
  if(underPressure()!==was||(q?.kind??null)!==want||!!q!==!!was)throw Error('Original pressure truth changed')
 }
 g.cool=g.evade=0;g.foes=[{p:[r.x+3.1,r.z],hp:2,alert:3}];if(sight(g.foes[0].p,g.p)||countyPressureReadout())throw Error('Hidden occluded patrol revealed')
 g.foes=[{p:[r.x,r.z+1],hp:2,visiblePlayer:true}];if(countyPressureReadout()?.label!=='Pursued')throw Error('Visible pursuit missing');g.foes=[];g.cool=.5;if(countyPressureReadout()?.label!=='Action in progress')throw Error('Action missing');g.cool=0;if(countyPressureReadout())throw Error('Clear HUD retains pressure')
 create(true);start(true);g.cool=1;if(!underPressure()||countyPressureReadout())throw Error('Legacy HUD modified')
 console.log('Pressure at a Glance: original predicate exact across actual sight, range, action, pursuit and legacy; no hidden occluded patrol label.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
