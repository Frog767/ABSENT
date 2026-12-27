const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const styles=new Set(),heights=[]
 for(const site of [1,2,4,6,8]){
  const r=countyRoomAt(site),style=countyRoofStyle(site);styles.add(style);const old=v;v=[];cursor=-1;countyRoofline(r)
  const h=[];for(let i=2;i<v.length;i+=6)h.push(v[i]);if(!h.length||h.some(x=>!Number.isFinite(x)||x<2.20||x>4.3))throw Error('Invalid roof mesh '+site)
  heights.push(Math.max(...h));v=old
 }
 if(styles.size!==5||new Set(heights).size!==5||countyRoofStyle(3)!=='damaged')throw Error('Distinct regional rooflines missing '+heights)
 const r=countyRoomAt(4);g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];third=false;stream()
 const key=districts[4][0]/64+','+districts[4][1]/64,old=cells.get(key),blocks=old.blocks.map(x=>x.join(',')).join('|')
 g.p=[r.x,r.z-9];cx=g.p[0];cz=g.p[1];stream();const exterior=cells.get(key)
 if(countyRoofCutSite!==null||exterior===old||exterior.blocks.map(x=>x.join(',')).join('|')!==blocks)throw Error('Roof changed physical collision')
 g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];stream();if(countyRoofCutSite!==4||countyRevealSite!==4)throw Error('Actual roof cutaway did not restore')
 console.log('County Rooflines: five unique finite original meshes, unchanged actual collision and original room reveal passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
