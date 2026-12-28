const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.1];g.foes=[];b.security={condition:3,door:{closed:true,wear:2}}
 const old=v,cursor0=cursor,oldSeed=seed
 const mesh=d=>{v=[];cursor=-1;redPineDoorArt(d);return v.slice()}
 for(const [d,max] of [[{closed:true,wear:2,broken:false},1600],[{closed:false,wear:2,broken:false},1600],[{closed:false,wear:4,broken:true},500]]){
  const a=mesh(d),again=mesh(d);if(JSON.stringify(a)!==JSON.stringify(again)||seed!==oldSeed||a.length/6>max||a.length/6<150||a.some(x=>!Number.isFinite(x)))throw Error('Bad door visual '+a.length/6)
  for(let i=0;i<a.length;i+=6){const [x,z,y]=a.slice(i,i+3);if(x<-9.03||x>-6.97||z<-7.03||z>-4.92||y<.219||y>2.251)throw Error('Door exceeds existing physical envelope '+[x,z,y])}
  console.log('Door geometry',d,a.length/6)
 }
 v=old;cursor=cursor0
 const collision=closed=>{b.security.door={closed,wear:2};const c=[];for(let x=-9.3;x<-6.7;x+=.1)for(let z=-5.7;z<-4.4;z+=.1)c.push(clear(x,z));return c}
 const shut=collision(true),open=collision(false);if(JSON.stringify(shut)===JSON.stringify(open)||!open.some(Boolean)||!shut.some(x=>!x))throw Error('Original collision behavior changed')
 b.security.door={closed:true,wear:2};const state=JSON.stringify(g);v=[];redPineDoorArt(redPineDoorState());v=old;cursor=cursor0;if(JSON.stringify(g)!==state)throw Error('Door art changed actual condition')
 console.log('The Diner Door: deterministic actual open/closed/broken geometry and wear within original doorway, unchanged collision and state.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
