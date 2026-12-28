const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const old=draw,results=[];let sent=0,nDraw=0;draw=o=>{sent+=o.n;nDraw++}
 function sample(p,follow,landscape){
  g.p=p.slice();cx=p[0];cz=p[1];cw=landscape?844:390;ch=landscape?390:844;scale=follow?Math.min(ch*.89,cw*1.04):Math.min(cw/12,ch/10,78);co=Math.cos(follow?Math.PI:Math.PI/4);si=Math.sin(follow?Math.PI:Math.PI/4);sa=follow?Math.sin(.35):.615;ca=Math.sqrt(1-sa*sa);offset=follow?4.1:0;eyeY=follow?1.32:0;stream();
  const records=JSON.stringify([...cells.values()].map(t=>[t.i,t.j,t.blocks,t.model.n]));if([...cells.values()].some(t=>!t.model.bounds||!t.model.bounds.lo.every(Number.isFinite)||!t.model.bounds.hi.every(Number.isFinite)))throw Error('Actual County cell missing bounds')
  const view={cx,cz,cw,ch,scale,co,si,sa,ca,offset,eyeY};for(const m of [0,1]){countyCellCull=false;sent=nDraw=0;drawCountyCells(m,view);const baseline=sent,count=nDraw;countyCellCull=true;sent=nDraw=0;drawCountyCells(m,view);if(sent>baseline||nDraw>count||!sent)throw Error('Wrong cell submission');results.push({p,follow,m,baseline,culled:sent,draws:[count,nDraw]})}
  if(records!==JSON.stringify([...cells.values()].map(t=>[t.i,t.j,t.blocks,t.model.n])))throw Error('Cull mutated geometry/collision')
 }
 for(const x of [[-256,-2048],[-225,-2017],[-288,-2080],[0,0],[31,-31]])for(const follow of [false,true])sample(x,follow,follow);
 if(!results.some(r=>r.culled<r.baseline))throw Error('No actual candidate cell removed')
 create(true);start(true);g.p=[-256,-2048];cx=-256;cz=-2048;stream();const view={cx,cz,cw,ch,scale,co,si,sa,ca,offset,eyeY};countyCellCull=false;sent=nDraw=0;drawCountyCells(0,view);const legacy=sent;countyCellCull=true;sent=nDraw=0;drawCountyCells(0,view);if(sent!==legacy||[...cells.values()].some(t=>t.model.bounds))throw Error('Legacy render/bounds changed');draw=old
 console.log(JSON.stringify(results.filter(r=>r.culled<r.baseline)));console.log('County Frustum: actual cell bounds, preserved candidate gate/geometry/blockers, legacy parity; reduced submissions across '+results.filter(r=>r.culled<r.baseline).length+'/'+results.length+' cases. Largest skipped vertices '+Math.max(...results.map(r=>r.baseline-r.culled)))
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
