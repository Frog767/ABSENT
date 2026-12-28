const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;b.minutes=500;g.p=[-8,-6.1];g.foes=[];const x=-5.91,z=-4.75,oldV=v,oldCursor=cursor,oldSeed=seed
 const mesh=r=>{v=[];cursor=-1;dinerGardenShootArt(r,x,z,b.minutes);return v.slice()}
 const dry={crop:'cress',stage:0},sprout={crop:'cress',stage:0,due:980},cress={crop:'cress',stage:2,portions:2,due:1940},half={...cress,portions:1},pea={crop:'pea',stage:3,portions:4,due:1940}
 if(mesh(dry).length||mesh({...cress,due:400}).length||mesh({crop:'lettuce',stage:1}).length)throw Error('Dry/expired/unrelated plants leaked')
 function bound(a){let max=.93;for(let i=0;i<a.length;i+=6){const [px,pz,y]=a.slice(i,i+3);if(!Number.isFinite(px+pz+y)||Math.abs(px-x)>.65||Math.abs(pz-z)>.23||y<.92||y>1.5)throw Error('Leaf outside tray '+[px,pz,y]);max=Math.max(max,y)}return max}
 const meshes=[sprout,cress,half,pea].map(r=>{const a=mesh(r);if(a.length%18||JSON.stringify(a)!==JSON.stringify(mesh(r))||a.length/18>=252)throw Error('Nondeterministic or over-budget foliage');return {tri:a.length/18,top:bound(a)}})
 if(!(meshes[0].top<meshes[1].top&&meshes[1].top<meshes[3].top&&meshes[2].tri<meshes[1].tri&&meshes[0].tri===126&&meshes[3].tri===154))throw Error('Actual stage/silhouette/remaining harvest mismatch '+JSON.stringify(meshes))
 b.bed=cress;const state=JSON.stringify(g),art=dinerGardenShootArt
 v=[];cursor=-1;dinerProps();const full=v.length;dinerGardenShootArt=()=>{};v=[];dinerProps();const without=v.length;dinerGardenShootArt=art;v=oldV;cursor=oldCursor
 if(full-without!==meshes[1].tri*18||JSON.stringify(g)!==state||seed!==oldSeed)throw Error('Actual render path changed state/other geometry')
 console.log('Garden Shoots: actual stage/remaining portions, deterministic '+JSON.stringify(meshes)+' within tray, lower mature triangle count and unchanged game state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
