const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[-8,9];walking=false
 const stock=()=>g.free.stock[2],items=()=>JSON.stringify(g.free.kit.items),firstItems=items(),beforeTime=g.free.minutes
 startSearch(2);if(searchProgressValue()!==0||fieldVerb()!=='Stop')throw Error('Missing initial real progress')
 g.t+=scouting.seconds*.54;const value=searchProgressValue();if(value<53||value>54)throw Error('Progress not real elapsed '+value)
 walking=true;checkSearch();walking=false;if(scouting||searchProgressValue()!==null||msg!=='Search stopped · Stand still'||stock()||items()!==firstItems||g.free.minutes!==beforeTime)throw Error('Movement cancellation grants loot or bad message')
 startSearch(2);g.quiet=!g.quiet;checkSearch();if(scouting||msg!=='Search stopped · Stance changed')throw Error('Stance interruption');g.quiet=true
 startSearch(2);fieldAction();if(scouting||msg!=='Search cancelled'||stock())throw Error('Manual cancellation')
 startSearch(2);const f={p:[-8,10],hp:2,id:0,home:[-8,10],angle:0};g.foes=[f];hurt(f)
 if(scouting||g.hp!==2||msg!=='Search interrupted · Hit. Get clear first.'||stock())throw Error('Real injury interruption')
 const coat={type:'coat',place:'pack',left:2};g.free.kit.items.testRain=coat;g.free.kit.slots.Torso='testRain';startSearch(2);hurt(f)
 if(scouting||g.hp!==2||coat.left!==1||msg!=='Search interrupted · Your gear took the hit')throw Error('Protected hit interruption')
 g.foes=[];g.cool=0;g.evade=0;startSearch(2);g.t+=scouting.seconds+1;checkSearch()
 if(scouting||searchProgressValue()!==null||mode!=='loot'||stock().scrap!==3||g.free.searchedPractice.filter(x=>x==='container:2').length!==1)throw Error('Successful finite search changed')
 create(true);start(true);g.foes=[];g.p=[-8,9];walking=false;msg='unchanged';startSearch(2);g.t+=scouting.seconds*.5;if(searchProgressValue()!==null)throw Error('Legacy progress leaked');walking=true;checkSearch();walking=false;if(scouting||msg!=='unchanged')throw Error('Legacy notice changed')
 console.log('Search Under Pressure: exact real progress, movement/stance/manual/real hit and gear interruption, finite search, no mutation on cancel, and legacy behavior passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
