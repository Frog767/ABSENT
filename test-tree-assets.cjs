const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const file=process.argv[2]||'trees-v1.js',ctx=vm.createContext({})
vm.runInContext(fs.readFileSync(file,'utf8')+'\nthis.models=ABSENTTrees',ctx)
const counts={}
for(const [name,{v,f}] of Object.entries(ctx.models)){
 assert(v.length>0&&v.every(p=>p.length===3&&p.every(Number.isFinite)))
 assert(v.every(p=>p[2]>=0&&p[2]<=1))
 assert.equal(Math.max(...v.map(p=>p[2])),1)
 assert.equal(Math.min(...v.map(p=>p[2])),0)
 assert(f.length>0&&f.length<=650)
 for(const face of f){
  assert.equal(face.length,4)
  assert(face.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length))
  assert(Number.isInteger(face[3])&&face[3]>=0&&face[3]<=0xffffff)
  const [a,b,c]=face.slice(0,3).map(i=>v[i]),u=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i])
  assert(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-9)
 }
 counts[name]=[v.length,f.length]
}
assert.equal(Object.keys(counts).length,6)
console.log('EZ-Tree offline models checked: finite, normalized, indexed, non-degenerate; vertices/triangles',counts)
