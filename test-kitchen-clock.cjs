const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];g.foes=[];cursor=-1;const seed0=seed,before=JSON.stringify(g)
 const same=(a,c)=>Math.abs(a-c)<1e-9
 for(const [minute,h,m] of [[0,0,0],[180,Math.PI/2,0],[360,Math.PI,0],[540,Math.PI*1.5,0],[90,Math.PI/4,Math.PI],[810,Math.PI/4,Math.PI]]){
  const q=dinerClockHands(minute);if(!same(q.hour,h)||!same(q.minute,m))throw Error('Wrong clock '+minute+' '+JSON.stringify(q))
 }
 const sample=(minute,detail)=>{v=[];dinerClockArt(minute,detail);return v.slice()}
 const at=sample(900,true),changed=sample(930,true),sameNext=sample(1620,true),reduced=sample(900,false)
 if(!at.length||at.length!==changed.length||JSON.stringify(at)===JSON.stringify(changed)||JSON.stringify(at)!==JSON.stringify(sameNext)||reduced.length>=at.length||!at.every(Number.isFinite)||!reduced.every(Number.isFinite)||at.length>4000)throw Error('Clock geometry or caps '+JSON.stringify([at.length,changed.length,reduced.length]))
 for(let i=0;i<at.length;i+=6)if(at[i]<-10.69||at[i]>-10.57||at[i+1]<-8.84||at[i+1]>-8.30||at[i+2]<1.85||at[i+2]>2.39)throw Error('Clock exceeded wall footprint')
 v=[];dinerNoticeArt();if(!v.length||!v.every(Number.isFinite)||v.length>4000)throw Error('Invalid notice board')
 if(JSON.stringify(g)!==before||seed!==seed0)throw Error('Set dressing changed runtime state or RNG')
 console.log('Kitchen Clock: real 12-hour phase and fractional minute, exact bounded native geometry, wall footprint, reduced appearance and no state/RNG change passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
