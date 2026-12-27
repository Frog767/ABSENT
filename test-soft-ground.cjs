const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=60;g.hunger=g.thirst=0;g.p=[20,20];g.quiet=false;g.run=true;g.tired=0;g.stam=100
 let wet=-1,dry=-1;for(let t=0;t<2880;t+=5){const m=groundMoisture(t);if(m>.85&&wet<0)wet=t;if(m<.25&&dry<0)dry=t}
 if(wet<0||dry<0)throw Error('Weather fixture missing')
 b.minutes=wet;const n=softGroundFooting(),road=softGroundFooting([0,20]),house=softGroundFooting([-8,-8]),verge=softGroundFooting([4.1,20])
 if(n<.72||road||house||verge<=0||verge>=n||softGroundFooting(g.p,dry)!==0)throw Error('Terrain classification wrong '+[n,road,house,verge])
 const wetPace=pace(),wetDrain=sprintDrainRate(),load=heavy();g.p=[0,20];const clearPace=pace(),clearDrain=sprintDrainRate();g.p=[20,20]
 if(Math.abs(wetPace/clearPace-(1-.14*n))>1e-9||Math.abs(wetDrain/clearDrain-(1+.2*n))>1e-9)throw Error('Actual pace and drain did not change')
 k.items['testboots']={type:'rubberBoots',place:'pack',left:2};k.slots.Feet='testboots';recalcKit()
 if(heavy()!==load||Math.abs(softGroundFooting()-.45*n)>1e-9||pace()<=wetPace||sprintDrainRate()>=wetDrain)throw Error('Intact boot mitigation missing')
 k.items.testboots.left=0;if(Math.abs(softGroundFooting()-n)>1e-9)throw Error('Broken boots protected footing')
 k.items.testboots.left=2;fieldPack();if(!ui.innerHTML.includes('Soft wet ground')||!ui.innerHTML.includes('Intact boots help'))throw Error('Condition lacks truthful footing')
 g.stam=100;g.cool=0;play();walking=true;g.run=true;g.quiet=false;live(.05);if(Math.abs(100-g.stam-.05*sprintDrainRate())>.002)throw Error('Actual live stamina drain mismatch '+[g.stam,sprintDrainRate(),walking,running()])
 create(true);start(true);g.p=[20,20];g.free.minutes=wet;if(softGroundFooting()||footingPaceFactor()!==1)throw Error('Legacy movement altered')
 console.log('Soft Ground: real retained moisture, road/shelter/dry and gradual verges, actual pace/drain, intact vs broken boots, Condition and actual live sprint cost passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
