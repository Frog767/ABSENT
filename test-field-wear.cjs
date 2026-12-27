const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[]
 k.items.wearPack={type:'satchel',place:'pack',left:40};k.items.wearBoots={type:'boots',place:'pack',left:patterns.boots[3]};fitItem('wearPack','Back');fitItem('wearBoots','Feet')
 b.wetness=0;const dry=costume(0xf4a24b,true,false,0,false);b.wetness=40;const damp=costume(0xf4a24b,true,false,0,false);b.wetness=85;const soaked=costume(0xf4a24b,true,false,0,false)
 if(heroVisualWear().wet!==2||dry.points.length!==soaked.points.length||dry.points.some((p,i)=>JSON.stringify(p.slice(0,6))!==JSON.stringify(soaked.points[i].slice(0,6)))||JSON.stringify(dry.points)===JSON.stringify(damp.points)||JSON.stringify(damp.points)===JSON.stringify(soaked.points))throw Error('Wet wardrobe does not preserve geometry and change color')
 k.items.wearPack.left=4;k.items.wearBoots.left=0;if(heroVisualWear().back!==2||heroVisualWear().feet!==2)throw Error('Gear condition not represented')
 const wornMesh=costume(0xf4a24b,true,false,0,false);if(wornMesh.points.length<=soaked.points.length)throw Error('Actual wear detail missing')
 for(const wetness of [0,40,80])for(const packLeft of [40,10,0])for(const bootLeft of [patterns.boots[3],Math.floor(patterns.boots[3]*.5),0])for(const color of paint){
  b.wetness=wetness;k.items.wearPack.left=packLeft;k.items.wearBoots.left=bootLeft;v=[];person(g.p,color,false,false,0,true)
 }
 if(heroBodyKeys.size>36||v.some(n=>!Number.isFinite(n)))throw Error('Unbounded cache or bad geometry')
 create(true);start(true);g.free.wetness=90;if(heroVisualWear().wet!==0)throw Error('Legacy visual changes')
 console.log('Field Wear: actual wetness tiers and condition details, preserved silhouette, finite mesh cache and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
