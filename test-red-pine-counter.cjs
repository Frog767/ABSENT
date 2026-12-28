const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const state=JSON.stringify(g),hold=v,c=cursor,oldSeed=seed
 const collision=[];for(let x=-11;x<=-5;x+=.25)for(let z=-11;z<=-5;z+=.25)collision.push(clear(x,z))
 const mesh=()=>{v=[];cursor=-1;dinerCounterArt(-8,-8);return v.slice()}
 const a=mesh(),b=mesh();if(JSON.stringify(a)!==JSON.stringify(b)||seed!==oldSeed||a.some(n=>!Number.isFinite(n)))throw Error('Nondeterministic counter')
 const colours=new Set(),top=[];for(let i=0;i<a.length;i+=6){const [x,z,y,r]=a.slice(i,i+4);if(x<-10.1001||x>-5.8999||z<-10.4251||z>-9.5749||y<.1999||y>1.7201)throw Error('Counter outside old footprint '+[x,z,y]);colours.add(Math.floor(r/4));if(Math.abs(y-1.22)<1e-7)top.push([x,z])}
 if(a.length/6<500||a.length/6>2200||top.length<30||!colours.has(MAT.peelingWood)||!colours.has(MAT.wornTile)||!colours.has(MAT.rust))throw Error('Counter geometry/material budget '+a.length/6)
 v=hold;cursor=c;const after=[];for(let x=-11;x<=-5;x+=.25)for(let z=-11;z<=-5;z+=.25)after.push(clear(x,z));if(JSON.stringify(after)!==JSON.stringify(collision)||JSON.stringify(g)!==state)throw Error('Counter changed collision or ownership')
 console.log('Red Pine Counter: bounded same footprint, original y=1.22 worktop, deterministic bevel/trim/register, unchanged collision and ownership.',a.length/6)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
