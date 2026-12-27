// Exercise setup, old defaults, real rendered vertex palettes and offline save.
const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);$('coat').selectedIndex=5;$('complexion').selectedIndex=4;$('headwear').selectedIndex=1;start(true,true)
 if(g.coat!==5||heroAppearance().complexion!==4||heroAppearance().headwear!==1)throw Error('Setup appearance not stored')
 const body=(coatIdx,complexion,headwear,far=false)=>{g.coat=coatIdx;g.complexion=complexion;g.headwear=headwear;return costume(paint[g.coat],true,false,0,far)}
 const tint=b=>JSON.stringify(b.points.map(q=>q.slice(6)))
 for(const far of [false,true]){
  if(tint(body(0,0,0,far))===tint(body(5,0,0,far)))throw Error('No actual jacket palette')
  if(tint(body(5,0,0,far))===tint(body(5,4,0,far)))throw Error('No actual complexion')
  if(body(5,4,0,far).indices.length<=body(5,4,1,far).indices.length)throw Error('No actual bare head')
  if(tint(body(5,4,0,far))===tint(body(5,4,2,far)))throw Error('No actual olive cap')
 }
 if(paint[0]!==0xf4a24b||paint[1]!==0x83cacc||paint[2]!==0xc96b68)throw Error('Original jacket indices changed')
 const cap=body(5,4,1);kitMove('hat','pack');fitItem('hat','Head')
 if(body(5,4,1).indices.length<=cap.indices.length)throw Error('Actual protective headwear not visible')
 if(tint(body(5,4,0))!==tint(body(5,4,2)))throw Error('Casual cap affects equipped hat')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(g.coat!==5||heroAppearance().complexion!==4||heroAppearance().headwear!==2)throw Error('Appearance lost on reload')
 delete g.complexion;delete g.headwear;if(heroAppearance().complexion!==0||heroAppearance().headwear!==0)throw Error('Old save default changed')
 console.log('Personal Effects: actual near/far jacket, face and cap meshes, headwear priority, old default and saved choice passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
