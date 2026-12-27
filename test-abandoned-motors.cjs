const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const data=ABSENTStreetArt.sedan,b=g.free,old=v;cursor=-1
 const variants=new Set()
 for(let site=1;site<=8;site++){
  const pts=data.v.map(p=>sedanDamageVertex(p,20,site));variants.add(JSON.stringify(pts))
  for(const [i,p] of pts.entries())for(let d=0;d<3;d++)if(Math.abs(p[d])>Math.abs(data.v[i][d])+1e-9||!Number.isFinite(p[d]))throw Error('Wreck enlarged original footprint')
 }
 if(variants.size<4)throw Error('Wrecks do not distinguish damage variants')
 v=[];sedanArt(0,0,0x914d38,100,0);const intact=JSON.stringify(v);v=[];sedanArt(0,0,0x914d38,20,0);if(intact===JSON.stringify(v))throw Error('Actual condition did not change mesh')
 v=[];sedanArt(0,0,0x914d38,20,5,false);const closed=v.length;v=[];sedanArt(0,0,0x914d38,20,5,true);if(v.length===closed||v.some(n=>!Number.isFinite(n)))throw Error('Actual lid geometry not distinct');v=old
 const site=5,p=wreckPoint(site);g.p=[p[0]+1.55,p[1]];g.foes=[];g.grace=80;cx=g.p[0];cz=g.p[1];stream()
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 wreckMenu();choose('Inspect abandoned trunk');const r=b.wreckTrunks[site];if(!r.fuel||wreckCargoItems(r).length!==1||r.stock.scrap!==1)throw Error('Actual inspected trunk stock wrong')
 cursor=-1;v=[];wreckCargoModels(site,p);const full=v.length;if(!full)throw Error('No visible actual cargo')
 choose('Take sealed fuel can');v=[];wreckCargoModels(site,p);if(v.length>=full||r.fuel||!b.kit.items['wreck-fuel-5'])throw Error('Actual removed fuel remains visible')
 choose('Take scrap');v=[];wreckCargoModels(site,p);if(v.length||wreckCargoItems(r).length||r.stock.scrap)throw Error('Actual removed scrap remains visible')
 v=old;save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.wreckTrunks[site].fuel||g.free.wreckTrunks[site].stock.scrap||!g.free.kit.items['wreck-fuel-5'])throw Error('Cargo ownership did not persist')
 console.log('Abandoned Motors: actual bounded distinct morph, condition wear, open lid, exact physical cargo removal and offline ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
