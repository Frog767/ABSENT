import KDBush from 'kdbush'
export function buildPileIndex(piles){
 const ids=Object.keys(piles),index=new KDBush(ids.length,64,Float64Array)
 for(const id of ids){const [x,z]=piles[id].p;index.add(x,z)}
 index.finish()
 return {ids,index}
}
export function nearbyPileIds(data,x,z,r){
 return data.index.range(x-r,z-r,x+r,z+r).sort((a,b)=>a-b).map(i=>data.ids[i])
}
