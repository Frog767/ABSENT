const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[-8,-7.1];const b=g.free
 if(b.juneLastReturn||dinerStatusHeadline(b,true)!=='June available')throw Error('Old receipt fabricated')
 const before=g.water;startOuting('water');const t=b.trip,stock=b.store[t.item]||0
 if(!t||g.water!==before-1||!dinerStatusHeadline(b,false).includes(clockLabel(t.back))||!dinerStatusHeadline(b,false).includes('90 min'))throw Error('Trip clock does not match actual departure')
 advanceField(t.back-b.minutes)
 if(b.trip||b.store[t.item]!==stock+t.n||b.juneLastReturn.at!==t.back||b.juneLastReturn.item!==t.item||b.juneLastReturn.n!==t.n||!dinerStatusHeadline(b,false).includes('+'+t.n+' meals'))throw Error('Receipt not authoritative')
 diner();if(!ui.innerHTML.includes('county-base-status')||!ui.innerHTML.includes('June home · +'+t.n+' meals'))throw Error('Actual collapsed status missing')
 save();menu();actions[0]();if(g.free.juneLastReturn.n!==t.n)throw Error('Receipt missing on reload')
 g.free.minutes+=1440;if(dinerStatusHeadline(g.free,true).includes('+'))throw Error('Old receipt shown as current')
 create(true);start(true);diner();if(ui.innerHTML.includes('county-base-status')||g.free.juneLastReturn)throw Error('Legacy base changed')
 console.log('Red Pine at a Glance: no invented past receipt, authoritative departure and return, actual saved delivery/stock, day guard and legacy layout passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
