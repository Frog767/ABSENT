import knn from 'rbush-knn'
// Reuse the game's already bundled RBush class; do not ship another R-tree.
// This transient index is recreated when the actual saved pile ledger changes.
export function buildIndex(tree,piles){
 const rows=[]
 for(const [order,id] of Object.keys(piles).entries()){
  const p=piles[id]?.p
  if(!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue
  rows.push({id,order,minX:p[0],maxX:p[0],minY:p[1],maxY:p[1]})
 }
 tree.load(rows)
 return tree
}
export function nearestVisible(tree,x,z,range,allowed){
 const tested=new Map()
 const distance=o=>Math.hypot(x-o.minX,z-o.minY)
 const eligible=o=>{
  if(tested.has(o))return tested.get(o)
  const ok=distance(o)<range&&allowed(o.id)
  tested.set(o,ok);return ok
 }
 const first=knn(tree,x,z,1,eligible,range)[0]
 if(!first)return undefined
 // RBush's distance queue uses squared distance. Preserve the native
 // Math.hypot strict radius and original ledger order for exact ties.
 const r=distance(first),epsilon=1e-10
 let best=first,bestDistance=r
 for(const row of tree.search({minX:x-r-epsilon,maxX:x+r+epsilon,minY:z-r-epsilon,maxY:z+r+epsilon})){
  const d=distance(row)
  if((d<bestDistance||d===bestDistance&&row.order<best.order)&&eligible(row)){best=row;bestDistance=d}
 }
 return best.id
}
