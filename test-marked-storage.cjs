const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8];g.foes=[];g.grace=80;const b=g.free,k=b.kit;k.items.markCrate={type:'storageCrate',place:'pack',left:0};recalcKit();putContainer('markCrate');let id=pileNear(),p=k.piles[id]
 if(!p?.kind||!applyStorageLabel(id,' <Medical>   Water ','water'))throw Error('Physical label not set')
 if(storageLabelText(p)!=='Medical Water'||storageLabelKind(p)!=='water'||storageLoad(id)!==0||storageCap(p.kind)!==12)throw Error('Label changed contents/capacity')
 g.water=3;transfer(g,p.stock,'water',()=>{});if(!supplyLedgerRows().some(q=>q.id==='pile:'+id&&q.label.includes('Medical Water')&&q.amounts.water===1)||!cacheNotes().includes('Medical Water'))throw Error('Label not in actual ledger/journal')
 const stock=JSON.stringify(p.stock);g.p=[0,0];if(applyStorageLabel(id,'Remote','food')||storageLabelText(p)!=='Medical Water'||JSON.stringify(p.stock)!==stock)throw Error('Remote label changed')
 g.p=[-8,-8];g.foes=[];v=[];storageProp(p.kind,0,0,.13,.62);const plain=v.length;v=[];storageProp(p.kind,0,0,.13,.62,'water');if(v.length<=plain||v.some(n=>!Number.isFinite(n)))throw Error('Visual mark absent')
 takeContainer(id);if(!k.piles[id])throw Error('Nonempty container packed');transfer(p.stock,g,'water',()=>{});takeContainer(id);if(k.piles[id]||storageLabelText(k.items.markCrate)!=='Medical Water'||storageLabelKind(k.items.markCrate)!=='water'||!kitHint(k.items.markCrate).includes('Medical Water'))throw Error('Portable label lost')
 g.p=[-7.2,-8];putContainer('markCrate');id=pileNear();p=k.piles[id];if(storageLabelText(p)!=='Medical Water'||storageLabelKind(p)!=='water')throw Error('Replaced label ownership lost')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();if(storageLabelText(g.free.kit.piles[id])!=='Medical Water')throw Error('Label not persisted')
 create(true);start(true);g.p=[-8,-8];g.foes=[];g.free.kit.items.legacyCrate={type:'storageCrate',place:'pack',left:0};putContainer('legacyCrate');if(ui.innerHTML.includes('Mark container'))throw Error('Legacy changed')
 console.log('Marked Storage: safe physical label/color, exact unchanged contents and capacity, ledger/journal visibility, existing item identity through pack-up/replacement, saved label and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
