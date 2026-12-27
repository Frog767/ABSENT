const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[0,0];const k=g.free.kit,piles=k.piles
 function brute(p,cellar=false){
  let best,range=1.55
  for(const id of Object.keys(piles)){const o=piles[id];if(!!o.cellar!==!!cellar)continue;const d=dist(p,o.p);if(d<range&&sight(p,o.p)){best=id;range=d}}
  return best
 }
 for(let i=0;i<160;i++)piles['p'+(i+1)]={p:[1.5-i*.008,0],stock:{water:1}}
 k.serial=160;spatialPileDirty=true
 const originalSight=sight;let checks=0;sight=(a,b)=>{checks++;return true}
 const expected=brute(g.p),oldChecks=checks;checks=0;const actual=pileNear(),newChecks=checks
 if(expected!==actual||!spatialPileNearest||newChecks>=oldChecks/3)throw Error('Dense closest search changed or excessive sight checks '+[expected,actual,oldChecks,newChecks])
 piles.p161={p:[.12,0],stock:{water:1},cellar:true};piles.p162={p:[.16,0],stock:{water:1}};piles.p163={p:[-.16,0],stock:{water:1}};k.serial=163;spatialPileDirty=true
 if(pileNear()!=='p162')throw Error('Exact tie or layer semantics changed')
 sight=(a,b)=>b[0]<0||b[0]>.18;if(pileNear()!=='p163')throw Error('Occluded nearer pile not skipped')
 // Many actual query positions and both layers agree with the native oracle.
 for(const cellar of [false,true]){g.free.cellarSession=cellar?{}:null;for(let i=0;i<60;i++){g.p=[Math.sin(i*.91)*2,Math.cos(i*1.31)*2];if(pileNear()!==brute(g.p,cellar))throw Error('Oracle mismatch '+i)}}
 g.free.cellarSession=null;g.p=[0,0];sight=()=>true;piles.p162.stock={};cleanPile('p162');if(pileNear()!=='p163'||piles.p162)throw Error('Removed pile retained')
 g.p=[20,20];const id=groundPile();if(pileNear()!==id||piles[id].p[0]!==20)throw Error('New pile not indexed')
 sight=originalSight
 console.log('Within Reach: exact closest visible, strict layer/tie, 120 oracle matches, creation/removal, dense sight evaluations',oldChecks,'→',newChecks)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
