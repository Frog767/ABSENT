import weighted from 'weighted'
const keys=['scrap','parts','empty'],weights=[.55,.18,.27]
export function roll(seed){
 let h=2166136261;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16
 return weighted.select(keys,weights,{rand:()=>((h>>>0)+.5)/4294967296})
}
