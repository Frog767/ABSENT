// Mirrors the isolated equations in index.html (hungerRate, thirstRate,
// fatigueAfter, needLimits, securityNight); exported settings are proposals.
export const defaults=Object.freeze({minutes:120,hunger:25,thirst:25,fatigue:25,effort:1,resting:false,hungerRate:.078,thirstRate:.105,fatigueFullMinutes:1440,restFullMinutes:480,condition:3,nights:1,rainfall:0,guardReady:false,ordinaryWear:1,rainWear:1,guardProtection:1})
export function simulate(p) {
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
 const hunger=clamp(p.hunger+p.minutes*p.hungerRate*p.effort,0,100)
 const thirst=clamp(p.thirst+p.minutes*p.thirstRate*p.effort,0,100)
 const fatigue=clamp(p.fatigue+p.minutes*(p.resting?-100/p.restFullMinutes:100/p.fatigueFullMinutes*p.effort),0,100)
 const [staminaCap,pace,conditionName]=thirst>=95||hunger>=98?[45,.8,'Severely depleted']:thirst>=85||hunger>=90?[70,.92,'Depleted']:[100,1,'']
 const loss=Math.max(0,p.ordinaryWear+(p.rainfall>.70?p.rainWear:0)-(p.guardReady?p.guardProtection:0))
 return {hunger,thirst,fatigue,staminaCap,pace,conditionName,nightlyWear:loss,condition:clamp(p.condition-loss*p.nights,0,3)}
}
