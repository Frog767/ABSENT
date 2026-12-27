const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.hp=1;b.injuries=['arm','leg'];b.bleedOpen=[true,true]
 const plain=costume(paint[g.coat],true,false,0,false).points.length
 if(heroWrapMask()!==0)throw Error('Unwrapped injury showed a wrap')
 b.bleedWrapUntil=[b.minutes+20,b.minutes+40];if(heroWrapMask()!==3)throw Error('Actual active wrap region incorrect')
 const wrapped=costume(paint[g.coat],true,false,0,false).points.length
 if(wrapped<=plain||wrapColour(heroWrapMask(),1)!==0xc5c0a2)throw Error('Active wrap geometry missing')
 advanceField(20);if(heroWrapMask()!==10||wrapColour(heroWrapMask(),1)!==0x81725b||wrapColour(heroWrapMask(),2)!==0xc5c0a2)throw Error('Actual expired wrap colour missing')
 g.kits=1;dress(0);if(heroWrapMask()!==2)throw Error('Dressed wound showed old wrap')
 const h=firHomes[1];g.p=[-22,h.z];b.safehouse=1;g.foes=[];enterCellar(h);b.cellarShelf=true
 k.items.a={type:'apple',place:cellarShelfPlace,left:0,until:b.minutes+15};k.items.b={type:'pear',place:cellarShelfPlace,left:0,until:b.minutes-1};k.items.c={type:'apple',place:'pack',left:0,until:b.minutes+15};recalcKit()
 const rows=cellarFruitVisuals();if(rows.length!==2||rows[0].spoiled||!rows[1].spoiled||rows[1].type!=='pear')throw Error('Actual shelf visuals wrong')
 const count=v.length;cellarFruitModels();if(v.length<=count)throw Error('Shelf mesh missing')
 kitMove('a','pack');if(cellarFruitVisuals().length!==1)throw Error('Removed fruit still visible')
 b.cellarSession.annex={};if(cellarFruitVisuals().length)throw Error('Shelf rendered in annex')
 create(true);start(true);if(heroWrapMask()||cellarFruitVisuals().length)throw Error('Legacy visual state leaked')
 console.log('Visible State: actual active/expired/dressed wound visual regions and exact fruit ownership/spoilage/scene isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
