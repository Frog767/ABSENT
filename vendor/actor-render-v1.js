'use strict'
// Original actor mesh construction and visual pose declarations.
function countyHeroDetail(hero,far){return !!hero&&!far&&isCountySandbox()}
function countyInfectedWear(sick,far){return !!sick&&!far&&isCountySandbox()}
function countyHeroTailoring(hero,far){return !!hero&&!far&&isCountySandbox()}
function countyHeroWebbing(hero,far){return !!hero&&!far&&isCountySandbox()}
function countyHeroHeadwear(hero,far){return !!hero&&!far&&isCountySandbox()}
// Preserve each selected jacket hue; weathered local fabric is less
// saturated than a freshly painted surface, particularly sunny ochre.
function countyJacketTone(c){
 const r=c>>16&255,g=c>>8&255,b=c&255,lum=.2126*r+.7152*g+.0722*b,factor=lum>120?.82:.94
 const mix=v=>Math.round((v*.82+lum*.18)*factor)
 return (mix(r)<<16)|(mix(g)<<8)|mix(b)
}
function costume(k,hero,sick,variant,far){
 const detail=countyHeroDetail(hero,far),tailoring=countyHeroTailoring(hero,far),ragged=countyInfectedWear(sick,far),points=[],indices=[],sides=far?6:detail?14:10,wear=hero?heroVisualWear():{wet:0,back:0,feet:0},wrap=hero?heroWrapMask():0
 const grime=hero?heroGrimeTier():0
 const oilskin=detail&&worn('Torso')?.type==='coat',oilWear=oilskin?gearWearTier(worn('Torso')):0
 const actualFootwear=detail?worn('Feet'):null,bootType=actualFootwear?.type,bootRubber=bootType==='rubberBoots'
 const bootColour=bootType?grimeTint(visualTint(bootRubber?0x30483f:0x624c38,wear.feet),grime):0x493a2f
 if(hero)k=grimeTint(visualTint(oilskin?visualTint(0x526c67,oilWear):detail?countyJacketTone(k):k,wear.wet,true),grime)
 // Distinct former occupations without changing rigs, collision or behaviour.
 if(sick)k=[0x795044,0x646d51,0x5e7e7d,0x675e50][variant]??k
 const appearance=hero?heroAppearance():null,skin=sick?0xa0a18c:hero?heroComplexions[appearance.complexion]:variant===1?0x9b6348:0xd4a180, dark=0x29292a
 const pants=sick?[0x4a3f3a,0x394344,0x485e62,0x413d38][variant]:hero?grimeTint(0x3a4545,grime):0x383a42
 // Each ring is [height,width,depth,back offset,bone,amount from next bone,next bone height,colour].
 function loft(id,x,rows,color,n=sides){
  let prev=-1
  for(let [z,w,h,y=0,b=id,blend=0,dz=0,c=color] of rows){
   const base=points.length
   for(let i=0;i<n;i++){
    let u=Math.PI*2*i/n,co=Math.cos(u),si=Math.sin(u)
    let shade=.83+.13*co+.07*si
    points.push([b,x+w*co,y+h*si,z,blend,dz,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
    if(prev>=0){let j=(i+1)%n;indices.push(prev+i,base+i,base+j,prev+i,base+j,prev+j)}
   }
   prev=base
  }
 }
 function patch(b,x,y,z,w,l,h,c){
  let base=points.length
  for(let i=0;i<8;i++){
   let f=i&4?1:.66
   points.push([b,x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*l,z+(i&4?.5:-.5)*h,0,0,(c>>16)*f/255,((c>>8)&255)*f/255,(c&255)*f/255])
  }
  for(let i of [0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3])indices.push(base+i)
 }
 // Irregular flat weathered cloth marks replace protruding rectangular
 // decorations on nearby County infected. The six-edge surface fan uses
 // the actual existing bone, no new attribute, texture, rig or collision.
 function clothMark(b,x,y,z,w,h,c,phase){
  const n=6,base=points.length,push=(u,vv,t,shade)=>points.push([b,u,vv,t,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
  push(x,y-.002,z,.94)
  for(let i=0;i<n;i++){
   const a=phase+i*Math.PI/3,rad=.72+.27*(.5+.5*Math.sin((i+1)*4.72+phase*2.18))
   const u=Math.cos(a)*w*rad,t=Math.sin(a)*h*rad
   push(x+u,y+.004*Math.abs(u)/w,z+t,.74+.17*(.5+.5*Math.cos(a+phase)))
  }
  for(let i=0;i<n;i++)indices.push(base,base+1+i,base+1+(i+1)%n)
 }
 // Rounded fabric roll and narrow straps follow the same original spine
 // bone. This is a capped cylindrical sewn pack accessory, not collision.
 function roundRoll(b,x,y,z,width,depth,height,c,band=false){
  const rings=band?[[-.5,1],[.5,1]]:[[-.5,0],[-.485,.74],[-.40,1],[.40,1],[.485,.74],[.5,0]],n=12
  let prev=-1
  for(const [dx,scale] of rings){
   const base=points.length
   for(let i=0;i<n;i++){
    const u=2*Math.PI*i/n,co=Math.cos(u),si=Math.sin(u),shade=.83+.10*co+.07*si
    points.push([b,x+width*dx,y+depth*co*scale,z+height*si*scale,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
    if(prev>=0){const j=(i+1)%n;indices.push(prev+i,base+i,base+j,prev+i,base+j,prev+j)}
   }prev=base
  }
 }
 // A low raised trouser panel follows the same curved thigh surface.
 // Five samples across each tapered row map to the original bone. The
 // panel, flap and knee wear stay within the old cargo-box silhouette.
 function trouserPanel(b,side,rows,c,front=false,n=5){
  let previous=-1
  for(const [z,r,depth,sweep,lift] of rows){
   const base=points.length
   for(let i=0;i<n;i++){
    const u=2*i/(n-1)-1,angle=u*sweep,co=Math.cos(angle),si=Math.sin(angle),raise=lift*(.36+.64*Math.cos(u*Math.PI/2)),shade=.91+.06*co-.05*Math.abs(u)
    const x=front?r*si:side*(r*co+raise),y=front?-(depth*co+raise):depth*si
    points.push([b,x,y,z,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
   }
   if(previous>=0)for(let i=0;i<n-1;i++)indices.push(previous+i,base+i,base+i+1,previous+i,base+i+1,previous+i+1)
   previous=base
  }
 }
 // Actual near hoodie shoulder webbing: seven tapered surface rows
 // sweep from chest over the curved shoulder into the existing pack.
 // Same twelve triangles as the former solid box, no new rig or draw.
 function shoulderWebbing(b,side,c){
  const rows=[[.131,-.155,.050,.033],[.135,-.158,.109,.041],[.143,-.156,.177,.046],[.147,-.113,.249,.048],[.144,.010,.305,.043],[.143,.103,.269,.049],[.139,.170,.191,.047]]
  let previous=-1
  for(const [x,y,z,w] of rows){
   const base=points.length
   for(const edge of [-1,1]){
    const a=side*(x+edge*w*.5),shade=edge<0?.94:.80
    points.push([b,a,y,z,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
   }
   if(previous>=0)indices.push(previous,base,base+1,previous,base+1,previous+1)
   previous=base
  }
 }
 // A rounded cap bill uses the original twelve triangles, with
 // the outer tip gently lowered and the crown attachment unchanged.
 function capBill(b,c){
  const outline=[[-.103,-.095,.206],[-.105,-.162,.202],[-.075,-.210,.200],[0,-.228,.199],[.075,-.210,.200],[.105,-.162,.202],[.103,-.095,.206],[0,-.078,.209]]
  const start=points.length
  for(const side of [1,-1])for(const [x,y,z] of outline){
   const shade=side>0?.93+.06*(1-Math.abs(x)/.108):.70
   points.push([b,x,y,z+side*.004,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
  }
  for(let i=1;i<7;i++){indices.push(start,start+i,start+i+1);indices.push(start+8,start+9+i,start+8+i)}
 }
 // Pelvis, chest, collar and neck
 loft(0,0,[[-.105,.01,.01],[-.085,.18,.12],[.02,.21,.155],[.115,.184,.133]],pants)
 // Selected CC0 modular clothing occupies the existing two-bone torso.
 // Near hero keeps their original palette; local male survivors wear a worn work vest.
 const garment=!far&&(hero?(oilskin?null:'hoodie'):(!sick&&k===0x8a7557||sick&&variant===1)?'worker':null)
 if(garment){
  const data=ABSENTClothes[garment],base=points.length
  const palette=garment==='hoodie'?[k]:sick?[0x79805f,0x676c51,0x99917a]:[0xb59a5d,0xb06d4f,0x938a72]
  for(const [b,u,w,h,t,dz,shade,mat] of data.v){
   const c=palette[mat]
   points.push([b,u,w,h,t,dz,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
  }
  for(const n of data.i)indices.push(base+n)
  if(detail&&garment==='hoodie'){
   // Low-profile seams follow the actual two-bone imported garment, and
   // never alter the rig, protection, ownership or physical silhouette.
   const trim=visualTint(k,2),seam=visualTint(k,1)
   patch(0,0,-.174,.095,.018,.012,.126,trim)
   patch(1,0,-.155,.073,.016,.012,.112,trim)
   patch(1,0,-.143,.163,.016,.012,.075,trim)
   patch(1,0,-.113,.222,.017,.012,.046,trim)
   patch(1,0,-.122,.207,.023,.015,.031,0x8f8976)
   for(const side of [-1,1]){
    patch(0,side*.122,-.151,.055,.082,.016,.051,seam)
    patch(0,side*.122,-.159,.082,.083,.010,.012,trim)
    patch(1,side*.131,-.132,.184,.074,.009,.013,seam)
   }
  }
 }else if(oilskin){
  // Rounded protective shell on the same existing spine/hip bones. The
  // flared hem, raised collar and low seams belong only to worn oilskin.
  const edging=grimeTint(visualTint(0x344b46,oilWear),grime)
  loft(0,0,[[-.155,.224,.158],[-.125,.23,.166],[-.065,.238,.171],[.035,.242,.174],[.074,.226,.161,0,0,.18,-.119],[.157,.209,.153,0,0,.6,-.04],[.013,.223,.163,0,1],[.113,.248,.178,-.009,1],[.211,.252,.164,0,1],[.255,.211,.136,0,1],[.29,.112,.102,0,1]],k,14)
  loft(0,0,[[-.155,.228,.162],[-.132,.232,.168]],edging,14)
  loft(1,0,[[.249,.124,.12],[.280,.135,.124],[.322,.112,.107],[.334,.080,.077]],edging,14)
  patch(1,0,-.177,.105,.025,.016,.31,edging)
  for(const side of [-1,1]){
   patch(0,side*.13,-.172,.014,.10,.019,.11,visualTint(k,1))
   patch(0,side*.13,-.184,.070,.11,.012,.023,edging)
   patch(1,side*.13,-.167,.193,.076,.014,.028,edging)
  }
 }else loft(0,0,[[.004,.205,.16],[.035,.224,.169],[.074,.207,.154,0,0,.18,-.119],[.157,.19,.142,0,0,.6,-.04],[.013,.205,.152,0,1],[.113,.234,.17,-.01,1],[.211,.248,.148,0,1],[.25,.194,.121,0,1],[.29,.09,.092,0,1]],k)

 if(!oilskin)loft(1,0,[[.235,.128,.12],[.261,.127,.124],[.31,.094,.094],[.32,.069,.069]],hero?0x4f3924:k)
 loft(2,0,[[-.065,.071,.07],[.065,.075,.075]],skin)
 // The official MakeHuman core asset is decimated into the original skull
 // coordinate frame. Keep the far mesh, original skeleton, clothes and props.
 if(!far){
  const start=points.length
  const hair=sick?0x362d28:0x3e2c20
  const palette=[skin,hair,sick?0x827562:hero?heroLipColours[appearance.complexion]:variant===1?0x824c3d:0xa66b59,
    sick?0xe3ca89:0xcfcabe,sick?0x8e865f:0x5d786b,0x252628]
  for(const [u,w,h,shade,mat] of ABSENTHuman.v){
   const c=palette[mat]
   points.push([2,u,w,h,0,0,(c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255])
  }
  for(const i of ABSENTHuman.i)indices.push(start+i)
  patch(1,0,-.172,.098,.018,.013,.266,dark)
 }else{
 // Jaw, cheeks, temples, crown
 loft(2,0,[[.013,.046,.07,-.048],[.047,.086,.098,-.034],[.122,.114,.123,-.014],[.197,.111,.128],[.255,.098,.095],[.294,.029,.024]],skin)
 loft(2,0,[[.162,.113,.111,.026],[.22,.12,.134,.006],[.269,.104,.113,.01],[.301,.061,.078],[.31,0,0]],sick?0x362d28:0x3e2c20)
 if(!far){
  for(let j of [-1,1]){
   patch(2,j*.048,-.126,.139,.04,.008,.012,sick?0xe3ca89:dark)
   patch(2,j*.048,-.127,.159,.052,.012,.011,dark)
   patch(2,j*.112,.001,.112,.019,.04,.057,skin)
  }
  patch(2,0,-.14,.11,.026,.033,.044,skin)
  patch(2,0,-.133,.067,.058,.014,.009,0x633a34)
 }
 }
 for(let j of [-1,1]){
  let leg=j<0?3:6,arm=j<0?9:11
  loft(leg,0,[[.061,.074,.084],[0,.11,.121],[-.14,.108,.112],[-.31,.093,.097],[-.386,.087,.09,0,leg,.42,.024],[-.038,.083,.086,0,leg+1],[-.14,.085,.087,.013,leg+1],[-.298,.061,.066,0,leg+1],[-.33,.073,.075,0,leg+1],[-.392,.059,.067,0,leg+1]],pants)
  loft(leg+2,0,[[.101,.071,.077],[.013,.081,.095],[-.045,.086,.15,-.046],[-.082,.086,.157,-.056],[-.105,.089,.155,-.056,leg+2,0,0,0x171718],[-.112,0,0 ]],bootType?bootColour:hero?grimeTint(0x493a2f,grime):0x493a2f)
  if(bootType){
   // Actual worn footwear has a rounded profile rather than a cuboid over
   // the shin. Both variants stay on the existing bones and collision.
   const shaft=leg+1,edge=grimeTint(visualTint(bootRubber?0x47564a:0x43382e,wear.feet),grime)
   const cuff=bootRubber?[[-.108,.098,.099,.01],[-.133,.096,.098,.01],[-.218,.091,.094,.009],[-.305,.078,.084,.001],[-.388,.069,.076,0]]:[[-.249,.079,.084,.005],[-.273,.083,.086,.005],[-.33,.079,.083,0],[-.389,.069,.075,0]]
   loft(shaft,0,cuff,bootColour,12)
   const top=cuff[0];loft(shaft,0,[[top[0]+.006,top[1]+.004,top[2]+.004,top[3]],[top[0]-.013,top[1]+.004,top[2]+.004,top[3]]],edge,12)
   if(!bootRubber)for(let n=0;n<3;n++)patch(shaft,0,-.087,-.286-.027*n,.080,.016,.009,visualTint(0xb4a58b,wear.feet))
   // Low rounded outsole stays within the existing foot silhouette.
   loft(leg+2,0,[[-.083,.088,.157,-.055],[-.106,.089,.155,-.056]],0x242a28,12)
  }
  if(tailoring){
   const fabric=visualTint(pants,wear.wet,true),trim=visualTint(fabric,1),seam=visualTint(fabric,2)
   trouserPanel(leg,j,[[-.108,.109,.116,.42,.003],[-.185,.105,.109,.66,.013],[-.264,.098,.101,.44,.003]],trim)
   trouserPanel(leg,j,[[-.112,.109,.116,.49,.013],[-.142,.108,.113,.62,.006]],seam,false,3)
   trouserPanel(leg,j,[[-.255,.098,.102,.39,.003],[-.315,.093,.097,.36,.003]],trim,true,3)
  }else if(!far){patch(leg,.094*j,0,-.19,.055,.139,.145,0x454d48);patch(leg,.097*j,0,-.128,.059,.151,.038,0x576057)}
  let sleeve=sick&&(j>0||variant===2)?skin:k
  const armRows=[[.103,0,0],[.074,.075,.073],[.018,.103,.11],[-.063,.096,.101],...(detail?[[-.125,.092,.091]]:[]),[-.198,.083,.079],...(detail?[[-.234,.080,.077]]:[]),[-.27,.077,.075,0,arm,.45,.025],[-.032,.079,.083,0,arm+1,0,0,sleeve],[-.127,.072,.071,0,arm+1,0,0,sleeve],...(detail?[[-.180,.063,.064,0,arm+1,0,0,sleeve]]:[]),[-.235,.052,.054,0,arm+1,0,0,sleeve],[-.26,.059,.062,0,arm+1,0,0,dark],[-.292,.046,.051,0,arm+1,0,0,dark]]
  loft(arm,0,armRows,k)
  if(detail&&!oilskin){
   const cuff=visualTint(k,2)
   loft(arm+1,0,[[-.239,.054,.056],[-.251,.060,.063],[-.275,.055,.059]],cuff,12)
   patch(arm,0,.098,-.038,.055,.012,.042,visualTint(k,1))
  }
  loft(arm+1,0,[[-.272,.041,.042],[-.316,.054,.065],[-.37,.047,.045],[-.39,0,0]],hero?0x382d26:skin)
  if(hero&&j===1&&wrapColour(wrap,1)){const c=wrapColour(wrap,1);loft(arm+1,0,[[-.085,.082,.085],[-.118,.079,.079],[-.155,.074,.075],[-.194,.068,.069]],c);patch(arm+1,.065,0,-.142,.031,.064,.038,visualTint(c,1))}
  if(hero&&j===1&&wrapColour(wrap,2)){const c=wrapColour(wrap,2);loft(leg+1,0,[[-.085,.09,.095,.01],[-.13,.094,.096,.01],[-.17,.087,.091,.01],[-.203,.083,.086,.01]],c);patch(leg+1,.078,0,-.15,.027,.072,.043,visualTint(c,1))}

  if(sick&&!far){
   if(ragged){
    const grime=[0x49372f,0x4e4838,0x3e4a45,0x444337][variant%4]||0x49372f
    for(let i=0;i<3;i++)clothMark(1,j*(.052+.032*i),-.185,.183-i*.052,.024+.006*i,.037+.008*i,grime,variant*.87+j*.71+i*1.73)
    clothMark(arm+1,j*.008,-.079,-.109,.028,.057,grime,variant*1.33+j*1.19)
   }else{
    for(let i=0;i<6;i++)patch(1,j*(.04+.026*(i%4)),-.177,.202-i*.031,.024+i*.007,.012,.045,0x512421)
    patch(arm+1,0,-.071,-.102,.068,.02,.12,0x492421)
   }
  }
 }
 if(sick){
  // Keep visual workwear variation at both distance levels, with the
  // near level retaining real apparel details and the existing head asset.
  if(variant===0){
   patch(1,0,-.164,.123,.028,.022,.30,0x49352d)
   patch(1,-.117,-.166,.143,.105,.035,.085,0x6a4638)
   if(!far){patch(1,-.117,-.184,.177,.11,.012,.018,0xaa8066);patch(1,.132,-.165,.135,.08,.027,.065,0x694638);for(const arm of [9,11])patch(arm,0,0,-.198,.15,.16,.035,0x574338)}
  }else if(variant===1){
   if(far){for(const side of [-1,1])patch(1,side*.13,-.155,.158,.055,.036,.233,0x8d9071);patch(1,0,-.158,.02,.36,.025,.045,0x99947e)}
   else{patch(1,0,-.185,.015,.32,.013,.033,0x85866e);patch(1,.113,-.175,.122,.066,.013,.045,0x4d5650)}
  }else if(variant===2){
   // Scrub blouse silhouette, subtle neckline, practical chest pocket.
   loft(1,0,[[.018,.212,.153],[.06,.205,.149],[.096,.198,.14]],0x56706e)
   patch(1,-.106,-.165,.129,.099,.026,.096,0x77918d)
   if(!far){patch(1,-.106,-.180,.164,.10,.012,.016,0x9bad9f);patch(1,.113,-.168,.178,.039,.014,.061,0x6e7973)}
  }else if(variant===3){
   // Rain coat's layered high collar and dropped hood retain the face.
   loft(1,0,[[.208,.205,.152],[.253,.153,.131],[.309,.112,.115]],0x494b42)
   loft(2,0,[[.057,.095,.08,.09],[.096,.134,.105,.081],[.17,.137,.108,.069],[.21,.095,.075,.076]],0x53584b)
   patch(1,0,-.176,.112,.022,.022,.25,0x43463c)
   if(!far){for(const side of [-1,1])patch(1,side*.14,-.153,.055,.09,.035,.079,0x5c5b4d)}
  }
 }
 if(hero){
  if(wrapColour(wrap,4)){const c=wrapColour(wrap,4);loft(1,0,[[.073,.229,.187],[.095,.240,.185],[.136,.247,.183],[.158,.25,.178]],c);patch(1,-.12,-.19,.113,.083,.019,.055,visualTint(c,1))}
  if(worn('Feet')&&!detail)for(const leg of [3,6])patch(leg+1,0,0,-.31,.165,.185,.21,visualTint(worn('Feet').type==='rubberBoots'?0x263b35:0x5a3a27,wear.feet))
  if(!g?.free||worn('Back')){
  // Canvas pack, roll, webbing, straps, carabiners, seams and stitched county cross.
  loft(1,0,[[-.111,0,0,.21],[-.09,.17,.095,.215],[.165,.193,.112,.216],[.272,.156,.095,.217],[.29,0,0,.206]],visualTint(0x465047,wear.back))
  patch(1,0,.317,.058,.264,.073,.171,visualTint(0x64674b,wear.back))
  patch(1,0,.359,.118,.276,.028,.05,0x777454)
  patch(1,0,.371,.027,.091,.01,.026,0xd8c6a0)
  patch(1,0,.372,.027,.026,.01,.09,0xd8c6a0)
  if(detail)roundRoll(1,0,.244,.243,.413,.087,.058,visualTint(0x6a543e,wear.back));else patch(1,0,.244,.243,.413,.174,.116,0x6a543e)
  for(let j of [-1,1]){
   if(detail&&garment==='hoodie'&&countyHeroWebbing(hero,far))shoulderWebbing(1,j,visualTint(0x39362d,wear.back));else patch(1,.139*j,.005,.151,.05,.313,.203,visualTint(0x39362d,wear.back))
   if(detail)roundRoll(1,.139*j,.244,.243,.032,.091,.062,dark,true);else patch(1,.139*j,.256,.245,.032,.19,.127,dark)
   patch(1,.139*j,.335,.048,.025,.021,.216,0x2c3029)
   patch(1,.139*j,.347,.15,.037,.017,.036,0xa89973)
   patch(1,j*.19,.216,.01,.066,.124,.147,0x515747)
  }
  if(wear.back){for(const side of [-1,1])patch(1,side*.13,.356,.058,.022,.018,.10,wear.back===2?0xa29374:0x71755a)}
  if(worn('Back')?.type==='frame')for(const j of [-1,1])patch(1,j*.184,.305,.064,.035,.04,.57,0x939791)
  if(worn('Back')?.type==='daypack')patch(1,0,.371,.09,.28,.026,.084,0xb15b34)
  }
  if(wear.feet&&!detail)for(const leg of [3,6])patch(leg+1,0,-.086,-.305,.135,.018,.045,wear.feet===2?0x8f8066:0x69604f)
  if(worn('Head'))loft(2,0,[[.165,.133,.157],[.245,.141,.158],[.32,.11,.126],[.37,0,0]],0x953921)
  else if(appearance.headwear!==1)loft(2,0,[[.182,.125,.148],[.208,.13,.151],[.254,.126,.14],[.298,.096,.1],[.32,0,0]],appearance.headwear===2?0x60664b:0x394142)
  if(worn('Head')||appearance.headwear!==1){
   const trim=appearance.headwear===2&&!worn('Head')?0x3d4534:0x232e30
   if(detail&&countyHeroHeadwear(hero,far)&&worn('Head')?.type==='hat'){
    // The worn wool cap has a real rolled knit edge, not a baseball
    // bill. Same triangle budget as the old bill and rear fastener.
    loft(2,0,[[.165,.135,.159],[.191,.145,.163]],0x753b30,12)
   }else{
    if(detail&&countyHeroHeadwear(hero,far))capBill(2,trim);else patch(2,0,-.153,.203,.216,.151,.018,trim)
    patch(2,0,.145,.202,.097,.015,.024,0x181d20)
   }
  }
 }else if(k===0x99a2ce)loft(2,0,[[.03,.064,.066,.141],[.15,.102,.092,.135],[.192,0,0,.13]],0x3e2c20)
 return {points,indices,verts:new Float32Array(points.length*3),...(detail?{lightNormals:new Float32Array(points.length*3),lightShade:new Float32Array(points.length)}:{})}
}

function clipPose(frames,phase){
 const f=((phase%1+1)%1)*frames.length,i=Math.floor(f),v=f-i
 return frames[i].map((x,j)=>x+(frames[(i+1)%frames.length][j]-x)*v)
}

function zombieIdleSample(foe,time,blend,run,wind,charge,load,recoil,stumble){
 if(!foe?.hp||foe.moving||foe.alert||foe.checking||foe.visiblePlayer||foe.react||foe.wait||
    wind||charge||load||recoil||stumble||blend>=.20||run>=.15)return null
 const amount=ease(1-blend/.20)*ease(1-run/.15)
 return clipPose(ABSENTZombieIdle.frames,time/ABSENTZombieIdle.duration+(foe.id||0)*.217).map(v=>v*amount)
}

// The survivor's existing fatigue and persistent shortage strain also
// show in an understated neutral posture. This never changes collision,
// movement speed, combat reach, stamina or the stored condition itself.
function countyHeroWeariness(b=g?.free){
 if(!isCountySandbox()||!b||g.free!==b)return 0
 const fatigue=clamp01((strainLevel(b.fatigue)-50)/50)
 const water=clamp01((strainLevel(b.needStrain?.water)-20)/80)
 const food=clamp01((strainLevel(b.needStrain?.food)-20)/80)
 const acute=clamp01(Math.max((g.thirst-85)/15,(g.hunger-90)/10))
 return Math.max(fatigue,water,food,.72*acute)
}
function poseRig(hero,foe,m,x,angle,localStride,animation){
 const time=g.t,run=hero?g.jog||0:foe?.paceBlend||0,wind=foe?.wind||0,charge=foe?.charge||0
 // Keep the loaded pose across the wind-up boundary, then ease the arms
 // and shoulders back from wherever contact interrupted the rush.
 const loading=wind?ease(([.44,.34,.57,.48][foe.id]-wind)/.19):0
 const drive=charge?ease((.19-charge)/.09):(foe?.follow||0)
 const load=charge?1-drive:loading+(foe?.uncoil||0)
 const recoil=(foe?.recoil||0)/.22,low=hero?g.low||0:0,roll=hero?Math.sin(Math.PI*g.evade/.27):0
 const blend=hero?g.blend||0:foe?foe.blend||0:Number(m)||0
 const t=hero?g.stride||0:foe?(foe.motion||0)+foe.id:localStride??(time*4.9+x)
 const reachTime=g.counter?.15:.095
 const hit=hero?ease(Math.min((reachTime+.245-g.swing)/reachTime,g.swing/.245)):0,hand=hero&&readyWeapon()?1:g.chain%2?1:-1
 const castAge=hero&&g.stone&&!g.swing&&!g.brace&&!g.evade?time-g.stone.start:2
 const castBack=ease((castAge+.16)/.09)*ease(-castAge/.09)
 const releaseArm=ease((castAge+.075)/.095)*ease((.33-castAge)/.31)
 const search=hero&&scouting?clamp01((time-scouting.start)/scouting.seconds):0
 const reach=countySearchReach(search)
 const heavy=hero&&g.counter?hit:0
 const stumble=foe?.exposed>time?Math.sin(Math.PI*clamp01((foe.exposed-time)/.59)):0
 const idle=zombieIdleSample(foe,time,blend,run,wind,charge,load,recoil,stumble)
 const shovePose=hero?ease(Math.min((.38-(g.brace||0))/.11,(g.brace||0)/.27)):0
 const weariness=hero&&!foe?countyHeroWeariness()*Math.max(0,1-clamp01(Math.max(run*1.5,low*2,roll,hit,shovePose,reach,castBack,releaseArm,g.guard||0))):0
 const gait=hero?angleGap(g.travelAngle??angle,angle):foe?angleGap(foe.stepAngle??angle,angle):0
 const strafe=Math.sin(gait),travel=Math.cos(gait)
 const pend=Math.sin(t)*blend,stagger=hero?g.wound||0:0,limp=hero&&(g.hp===1||hurtPart('leg'))||!hero&&!foe&&animation==='injured-contact'
 let lean=(foe?.id===1?.42:foe?.id===2?.12:foe?.id===3?.34:foe?.hp?.23:.04)+low*.44+roll*.41+run*.28+hit*.24+shovePose*.33-recoil*.5-stagger*.4
 if(foe)lean+=.4*drive-.23*load-.25*run
 if(!hero&&!foe&&animation==='injured-contact')lean+=.14
 lean+=.26*stumble+.12*heavy+.46*reach+(idle?.[0]||0)+.12*weariness
 const lateral=hero&&g.dash?g.dash[0]*Math.cos(angle)-g.dash[1]*Math.sin(angle):0
 const forward=hero&&g.dash?-g.dash[0]*Math.sin(angle)-g.dash[1]*Math.cos(angle):0
 let side=foe?.hp?.11*Math.sin(t*.5+foe.id):pend*.036+lateral*roll*.24-strafe*blend*.082
 if(idle)side+=idle[1]
 if(hero){
  // Load the outside leg, then let the shoulders settle over it on landing.
  const landing=ease(1-Math.abs((g.evade||0)-.065)/.065)
  side-=lateral*landing*.21
  lean+=forward*roll*.15
 }
 let h=.912-.027*weariness-.16*reach-.025*blend*Math.cos(2*t)-low*.305-.265*roll-.11*recoil-.08*stagger-.18*stumble-.05*heavy+(limp?Math.min(0,pend)*.08:0)+Math.sin(time*2.6+x)*.005
 if(foe)h-=.105*load+.06*drive+.035*blend
 let hip=rotateJoint([.032*pend,.063*load-.081*drive,h],pend*.115+strafe*blend*.19,0,side*.18)
 let spine=rotateJoint(atBone(hip,0,-lean*.088,.195),-.18*pend+(.54*hit+.16*heavy)*hand+.38*releaseArm-.33*castBack+(idle?.[4]||0),lean,side)
 let look=hero&&third?Math.max(-.56,Math.min(.56,angleGap(yaw,angle))):.13*Math.sin(time*.93+x)
 if(!hero&&!foe&&animation==='watch-lookout')look=.42*Math.sin(time*.66)
 if(foe?.visiblePlayer&&!wind&&!charge){
  const toward=Math.atan2(foe.p[0]-g.p[0],foe.p[1]-g.p[1])
  look=Math.max(-.56,Math.min(.56,angleGap(toward,angle)))
 }
 if(foe?.checking){
  const to=foe.search||foe.seen
  look=foe.moving||foe.react>0?Math.max(-.63,Math.min(.63,angleGap(Math.atan2(foe.p[0]-to[0],foe.p[1]-to[1]),angle))):.54*Math.sin(time*3.25+foe.id)
 }
 let skull=rotateJoint(atBone(spine,0,-.018,.293),look,lean*.48+.055*weariness+Math.sin(time*2.7)*.035+(idle?.[2]||0),side+(foe?.hp?.13:0)+(idle?.[3]||0))
 let bones=[hip,spine,skull]
 for(let j of [-1,1]){
  let leg=j<0?3:6,arm=j<0?9:11
  let cycle=(t/(Math.PI*2)+(j<0?.5:0))%1,stance=.5-(foe?.21:.18)*run
  let swing=cycle>stance?(cycle-stance)/(1-stance):0,step=blend*(cycle<=stance?cycle/stance-.5:.5-ease(swing))
  let lift=blend*Math.sin(swing*Math.PI)*(.144+.125*run-.062*low)*(1-.18*weariness)
  let footZ=step*(foe?.64:.7+.02*run)
  if(foe){
   const lead=(foe.lead||1)*j
   footZ-=lead*(.17*load+.105*drive)
   lift*=foe.id===2&&j<0?.48:.88
   // Retarget the CC0 zombie gait as a visual layer; combat timings,
   // movement, collision and pursuit remain the original simulation.
   if(!wind&&!charge&&!load&&!stumble&&!foe.recoil&&run<.55){
    const [z,y]=clipPose(ABSENTArt.feet[j<0?0:1],t/(2*Math.PI))
    const blendClip=.52*blend*(1-run)
    footZ=footZ*(1-blendClip)+z*blendClip
    lift=lift*(1-blendClip)+y*blendClip
   }
  }
  const lead=j===hand?-1:1,plant=hero?Math.min(.215,(g.plant||0)*.4)*hit:0
  const arc=hero&&g.evade?Math.sin((1-g.evade/.27)*Math.PI*2):0
  // Reach into a punch with the opposite foot. Load one leg at a time during a dodge.
  const leadSide=hero?g.dashLead||1:1
  const phase=j*leadSide
  const transfer=roll*phase*.23
  const raised=Math.max(0,phase*arc)*.15
  // Project planted steps onto the actual slide, including wall deflections.
  let rail=Math.abs(strafe)*blend
  // Stagger the rear foot so the ankles clear each other in a side shuffle.
  const shuffle=footZ*strafe
  let foot=[j*(.115+.079*rail)+transfer*lateral+shuffle*(j*shuffle<0?.42:.85),
    footZ*travel+lead*plant-transfer*forward+j*.125*rail,.112+lift+raised]
  let [thigh,shin,end]=solveChain(atBone(hip,.1*j,0,0),foot,[j*.19,-1,0],.437)
  bones[leg]=thigh;bones[leg+1]=shin;bones[leg+2]=rotateJoint(end,-.07*j+.21*strafe*blend,-lift*1.1*travel)
  let shoulder=atBone(spine,j*.222,0,.192)
  let target=add3(shoulder,[j*.054,-step*.64*(1-.22*weariness)-.082,-.55+.095*Math.abs(step)])
  if(run){target[1]-=.19*run;target[2]+=(.185+step*.35)*run}
  if(foe){
   const ready=foe.reach??.28
   const reach=ready+(.12-ready)*load+(1-ready)*drive
   target[1]=shoulder[1]-.54*reach-step*(.29+.28*run)*(1-drive)
   target[2]=shoulder[2]-.51+.49*reach+(j*.083+.055*Math.sin(t+2*j))*(1-drive)
   target[0]+=j*(.025+.175*load+.15*stumble)
   target[2]-=.26*stumble
  }else if(hero){
   let guard=clamp01((g.guard||0)+roll)
   target=mix3(target,[j*.21,shoulder[1]-.31,shoulder[2]+.045],guard)
   if(j===1&&castAge<.33){
    target=mix3(target,[.31,shoulder[1]+.22,shoulder[2]+.32],castBack)
    target=mix3(target,[.15,shoulder[1]-.52,shoulder[2]+.18],releaseArm)
   }
   if(reach)target=mix3(target,[.13*j+.061*Math.sin(13*search),shoulder[1]-.4,shoulder[2]-.29+j*.1*Math.sin(15*search)],reach)
   if(shovePose)target=mix3(target,[j*.185,shoulder[1]-.59,shoulder[2]+.04],shovePose)
   if(j===hand){
    if(readyWeapon())target=mix3(target,[.32,shoulder[1]-.18,shoulder[2]-.25],.74)
    target=mix3(target,[.061*j,shoulder[1]-.601,shoulder[2]+.039],hit)
   }
  }
  if(!hero&&!foe&&animation==='counter-check'&&j===1){
   // A contained, relaxed reach toward the countertop. Start/end at rest.
   const q=((time%13)+13)%13,amount=ease((q-.45)/.7)*ease((3.3-q)/.7)*(.56+.12*Math.sin(q*3.3))
   target=mix3(target,[shoulder[0]-.07,shoulder[1]-.33,shoulder[2]-.25],amount)
  }
  if(!hero&&!foe&&animation==='maintenance'){
   target=mix3(target,[j*.20+.04*Math.sin(time*2+j),shoulder[1]-.35+.04*Math.cos(time*2),shoulder[2]-.21],.74)
  }
  if(!hero&&!foe&&animation==='water'){
   const sampled=clipPose(ABSENTArt.watering[j<0?0:1],time*.53)
   target=mix3(target,add3(shoulder,sampled),.82)
  }
  if(idle){const k=j<0?5:8;target[0]-=idle[k];target[1]+=idle[k+1];target[2]+=idle[k+2]}
  let [upper,fore]=solveChain(shoulder,target,[j*.72,.42,-1],.296)
  bones[arm]=upper;bones[arm+1]=fore
 }
 return bones
}

// The existing interleaved position/color renderer has no normal attribute.
// Accumulate area-weighted normals on the *actual posed* near hero mesh and
// bake a restrained directional cloth light into its existing vertex colors.
// No extra GPU attribute, draw call, gameplay geometry, or save data.
function countyHeroLighting(hero,far,p){
 if(!countyHeroDetail(hero,far)||quality!==1||rainCoveredPoint(p))return 0
 const at=g.free.minutes
 return (.86-.53*fieldDusk(at))*(1-.32*seasonalRain(at))
}
function actorLightShades(mesh,bones,ca,sa,strength){
 const {points,indices,verts,lightNormals:norm,lightShade:shade}=mesh
 if(!norm||!shade||!strength)return null
 norm.fill(0)
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
  const ax=verts[b]-verts[a],ay=verts[b+1]-verts[a+1],az=verts[b+2]-verts[a+2]
  const bx=verts[c]-verts[a],by=verts[c+1]-verts[a+1],bz=verts[c+2]-verts[a+2]
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
  norm[a]+=nx;norm[a+1]+=ny;norm[a+2]+=nz
  norm[b]+=nx;norm[b+1]+=ny;norm[b+2]+=nz
  norm[c]+=nx;norm[c+1]+=ny;norm[c+2]+=nz
 }
 for(let i=0;i<points.length;i++){
  // Normals are finite Float32 values. Squaring in JS double precision
  // stays in range even at the finite Float32 extremes, so the generic
  // arbitrary-magnitude hypot scaling is unnecessary in this hot loop.
  const j=i*3,nx0=norm[j],ny0=norm[j+1],nz0=norm[j+2],len=Math.sqrt(nx0*nx0+ny0*ny0+nz0*nz0)
  if(len<1e-8){shade[i]=1;continue}
  let nx=nx0/len,ny=ny0/len,nz=nz0/len
  // The authored lofts, imported garments and patches can have different
  // winding. Use the original bone radial direction to orient the normal.
  const [bone,u,w,h]=points[i],A=bones[bone]
  const a=A[1][0]*u+A[2][0]*w+A[3][0]*h*.25,
   b=A[1][1]*u+A[2][1]*w+A[3][1]*h*.25,
   c=A[1][2]*u+A[2][2]*w+A[3][2]*h*.25
  if(nx*(a*ca+b*sa)+ny*(-a*sa+b*ca)+nz*c<0){nx=-nx;ny=-ny;nz=-nz}
  const lambert=Math.max(0,-.45*nx-.38*ny+.81*nz)
  const value=Math.max(.76,Math.min(1.04,.79+.25*lambert+.05*Math.max(0,nz)))
  shade[i]=1+strength*(value-1)
 }
 return shade
}
function person([x,z],k,m,walker=false,angle=0,hero=false,stun=0,foe=null,localStride,animation){
 let distTo=dist([x,z],g.p)
 if(!hero&&(distTo>24||!visible(x,z,2.5)))return
 if(!hero&&(!foe||foe.hp>0))captureActorShadow(x,z)
 if(hero&&worn('Torso'))k=0x587674
 const wear=hero?heroVisualWear():null
 const outfit=hero&&g.free?[worn('Back')?.type,!!worn('Head'),worn('Feet')?.type,wear.wet,wear.back,wear.feet,heroWrapMask(),heroGrimeTier(),countyHeroDetail(hero,false)?gearWearTier(worn('Torso')):0,!!worn('Torso')].join(':'):''
 const far=distTo>8,id=foe?.id||0,appearance=hero?heroAppearance():null,key=[k,hero,walker,id,far,outfit,appearance?.complexion,appearance?.headwear,countyHeroDetail(hero,far),countyInfectedWear(walker,far)].join('/')
 if(!bodies.has(key)){
  if(hero&&heroBodyKeys.size>=36){const oldest=heroBodyKeys.values().next().value;heroBodyKeys.delete(oldest);bodies.delete(oldest)}
  bodies.set(key,costume(k,hero,walker,id,far));if(hero)heroBodyKeys.add(key)
 }
 const mesh=bodies.get(key),{points,indices,verts}=mesh,bones=poseRig(hero,foe,m,x,angle,localStride,animation)
 const ca=Math.cos(angle),sa=Math.sin(angle),floor=sites.some(([a,b])=>Math.abs(a-x)<3&&Math.abs(b-z)<3)?.202:.14
 let drop=foe&&!foe.hp?ease(1-(foe.fall||0)/.51):0
 const co=Math.cos(drop*Math.PI/2),si=Math.sin(drop*Math.PI/2)
 for(let i=0;i<points.length;i++){
  let [b,u,w,h,t,dz]=points[i],A=bones[b],B=bones[b+1]
  let p=A[0][0]+A[1][0]*u+A[2][0]*w+A[3][0]*h
  let q=A[0][1]+A[1][1]*u+A[2][1]*w+A[3][1]*h
  let r=A[0][2]+A[1][2]*u+A[2][2]*w+A[3][2]*h
  if(t){
   p+=t*(B[0][0]+B[1][0]*u+B[2][0]*w+B[3][0]*dz-p)
   q+=t*(B[0][1]+B[1][1]*u+B[2][1]*w+B[3][1]*dz-q)
   r+=t*(B[0][2]+B[1][2]*u+B[2][2]*w+B[3][2]*dz-r)
  }
  const depth=q*co+r*si
  verts[i*3]=x+p*ca+depth*sa;verts[i*3+1]=z-p*sa+depth*ca
  verts[i*3+2]=floor+Math.max(.003,r*co-q*si+.207*drop)
 }
 const shade=actorLightShades(mesh,bones,ca,sa,countyHeroLighting(hero,far,[x,z]))
 for(let i of indices){
  let p=points[i],n=i*3,f=shade?shade[i]:1
  v.push(verts[n],verts[n+1],verts[n+2],p[6]*f,p[7]*f,p[8]*f)
 }
 if(hero&&g.free)rigTool(bones,x,z,angle,floor)
}

function penny(x,z,angle,m){
 const start=v.length,k=0xb56b38,white=0xe2ceb1
 oval(0,0,.48,.168,.385,.195,k)
 oval(0,-.2,.55,.148,.14,.196,white)
 oval(0,-.33,.736,.146,.149,.151,k)
 oval(0,-.469,.698,.099,.121,.074,white)
 oval(0,-.57,.71,.05,.04,.039,0x211e17)
 cylinder(0,-.266,.596,.166,.066,0x208ab9)
 for(let j of [-1,1]){
  oval(.122*j,-.3,.74,.066,.083,.139,0x5f3525)
  oval(.072*j,-.46,.767,.022,.023,.024,0x251d1a)
  for(let a of [-1,1]){
   let stride=m?Math.sin(clock*11)*j*a*.13:0
   limb([j*.1,a*.223,.45],[j*.11,a*.238+stride,.043],.071,.037,k)
   oval(j*.11,a*.238+stride-.035,.04,.06,.082,.042,white)
  }}
 limb([0,.28,.49],[.13*Math.sin(clock*6),.568,.652],.056,.024,k)
 turnMesh(start,x,z,angle,.166)
}


// County companion has a separate articulated pose; legacy story mesh unchanged.
function countyPennyMesh(x,z,angle,pose){
 const start=v.length,k=0xa96338,white=0xe5d2ba,dark=0x573526
 const sit=Math.max(0,Math.min(1,pose.sit)),gait=pose.gait*(1-sit),phase=pose.phase
 const back=.48-.19*sit,front=.52-.035*sit,breath=.008*Math.sin(clock*3)
 oval(0,.07,(back+front)*.5+breath,.166,.30,.18,k)
 oval(0,.24,back,.151,.185,.168,0x985631)
 oval(0,-.18,front,.144,.16,.184,white)
 oval(0,-.29,.69-.025*sit,.139,.14,.142,k)
 oval(0,-.42,.657-.025*sit,.091,.122,.073,white)
 oval(0,-.538,.67-.025*sit,.044,.04,.035,0x221e1a)
 cylinder(0,-.23,.555-.025*sit,.151,.064,0x208ab9)
 for(const side of [-1,1]){
  limb([.104*side,-.27,.73-.025*sit],[.15*side,-.245,.595-.025*sit],.068,.043,dark)
  oval(.073*side,-.414,.718-.025*sit,.019,.021,.021,0x241b16)
  for(const end of [-1,1]){
   const stepPhase=phase+(side*end===1?0:Math.PI)
   const swing=Math.sin(stepPhase)*.105*gait, lift=Math.max(0,Math.cos(stepPhase))*.045*gait
   const hip=end===1?back:front,baseZ=end===1?.221:-.216
   const kneeZ=baseZ+(end===1?-.075-.07*sit:.042)+swing*.55
   const pawZ=baseZ+(end===1?-.065*sit:-.03)+swing
   const kneeY=end===1?.21-.085*sit:.25
   limb([.10*side,baseZ,hip],[.113*side,kneeZ,kneeY+lift],.068,.039,k)
   limb([.113*side,kneeZ,kneeY+lift],[.116*side,pawZ,.05+lift],.039,.029,k)
   oval(.116*side,pawZ-.026,.039+lift,.053,.072,.036,white)
  }
 }
 const wag=Math.sin(clock*(sit>0.5?3.5:6))*.13,tailY=back+.09
 limb([0,.326,back],[wag*.45,.47,tailY],.052,.036,k)
 limb([wag*.45,.47,tailY],[wag,.57,tailY+.09*(1-sit)],.036,.019,dark)
 turnMesh(start,x,z,angle,.166)
}

// Muted low-profile left/right boot soles. Only the bounded transient
// recorded marks render; old traces shrink/soften before disappearing.
function mudPrintMesh(m,age){
 const fade=Math.max(0,Math.min(1,(12-age)/4)),scale=.72+.28*fade
 const infected=m.kind==='infected',sa=Math.sin(m.angle),ca=Math.cos(m.angle),tone=infected?(fade>.5?0x514538:0x474438):(fade>.5?0x4b4738:0x454638)
 const point=(u,w)=>[m.x+(ca*u-sa*w)*scale,m.z+(-sa*u-ca*w)*scale,.014]
 const lobe=(x,z,w,d,shade)=>{
  const rim=[[-.82,-.55],[.24,-1],[.92,-.36],[.73,.73],[-.24,1],[-.96,.30]].map(([u,v])=>point(x+u*w,z+v*d))
  const c=point(x,z)
  for(let i=0;i<rim.length;i++)tri(c,rim[i],rim[(i+1)%rim.length],tone,shade*(.94+(i%3)*.025))
 }
 // Uneven elongated infected scuffs retain the exact two-lobe vertex
 // budget of an ordinary print. No icon, outline or screen-space marker.
 if(infected){lobe(m.side*.021,.087,.064,.108,.87);lobe(-m.side*.019,-.103,.039,.080,.79)}
 else{lobe(m.side*.012,.073,.074,.091,.91);lobe(-m.side*.008,-.077,.051,.056,.83)}
}
function drawMudTraces(){
 if(!isCountySandbox()||g.free.cellarSession){if(mudTraces.length)clearMudTraces(g);return}
 if(!mudTraces.length){if(mudTraceOwner!==g)clearMudTraces(g);return}
 pruneMudTraces()
 const marks=quality===1?mudTraces:mudTraces.slice(-8)
 for(const m of marks)if(dist(g.p,[m.x,m.z])<12&&visible(m.x,m.z,.25))mudPrintMesh(m,mudTraceAge(m))
}

const ABSENT_ACTOR_BUILD="4260-1"
//# sourceMappingURL=../tools/toolchain/actor-render-v1.js.map
