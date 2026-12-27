const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const compare=(oak)=>{
  v=[];if(oak)oakSprite(4,6,8,0,0);else pineSprite(4,6,8,0,0);const now=v.slice()
  v=[];foliageBillboard(4,6,8,0,oak?58:56,8*(oak?1.94:.43));if(oak)cylinder(4,6,.02,.17,8*.53,0x493c30,7,.045);else cylinder(4,6,.02,.10,8*.76,0x433c2e,6,.04)
  if(v.length!==now.length)throw Error('Changed mesh size')
  for(let i=0;i<v.length;i++){const expected=i>=72&&i%6===3?v[i]+63*4:v[i];if(Math.abs(now[i]-expected)>1e-9)throw Error('Changed actual vertex '+i)}
 }
 compare(false);compare(true);v=[]
 create(true,true);start(true,true);g.p=[-29,20];g.foes=[];cx=g.p[0];cz=g.p[1];stream();const blocks=JSON.stringify([...cells.values()].map(c=>c.blocks))
 if(countyTreeCutaway()!==1)throw Error('County cutaway disabled')
 g.free.cellarSession={};if(countyTreeCutaway()!==0)throw Error('Underground trunk fade');delete g.free.cellarSession
 if(JSON.stringify([...cells.values()].map(c=>c.blocks))!==blocks)throw Error('Changed world collision')
 create(true);start(true);if(countyTreeCutaway()!==0)throw Error('Changed original mode')
 console.log('Through the Trees: both original tree meshes exact except trunk tag, same world collision and county-only visual mode passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
