const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const file=process.argv[2]||'kaydiner-city-v1.js',ctx=vm.createContext({})
vm.runInContext(fs.readFileSync(file,'utf8')+'\nthis.models=ABSENTKayDinerCity',ctx)
const counts={}
for(const [name,{v,f}] of Object.entries(ctx.models)){
 assert(v.length>0&&v.every(p=>p.length===3&&p.every(Number.isFinite)))
 assert(v.every(p=>p[2]>=0&&p[2]<=1));assert.equal(Math.min(...v.map(p=>p[2])),0)
 assert(f.length>0&&f.length<=500)
 assert(new Set(f.map(face=>face[3])).size>=8)
 const seen=new Set()
 for(const face of f){
  assert.equal(face.length,4)
  assert(face.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length))
  assert(Number.isInteger(face[3])&&face[3]>=0&&face[3]<=0xffffff)
  const key=face.slice(0,3).sort((a,b)=>a-b).join(',')
  assert(!seen.has(key));seen.add(key)
  const [a,b,c]=face.slice(0,3).map(i=>v[i]),u=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i])
  assert(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-8)
 }
 counts[name]=[v.length,f.length]
}
assert.deepEqual(Object.keys(counts),['dinerStove','dinerPot','cityDumpster','cityHydrant'])
console.log('KayKit CC0 restaurant and city props checked: finite, normalized, indexed, nondegenerate distinct triangles; vertices/triangles',counts)
