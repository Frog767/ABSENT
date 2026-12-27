import {ulid} from 'ulid'
import jsonLogic from 'json-logic-js'
import Fraction from 'fraction.js'
import {ok,err} from 'neverthrow'
import {match} from 'ts-pattern'
const rules={if:[
 {and:[{var:'filter'},{'<=':[{var:'remaining'},{var:'threshold'}]}]},'filter',
 {and:[{var:'fence'},{'<':[{var:'condition'},2]},{'>':[{var:'scrap'},{var:'scrapReserve'}]}]},'fence',
 {and:[{var:'bin'},{'>=':[{var:'refuse'},2]}]},'refuse','rest'
]}
const roles=['Self-directed','Maintenance','Perimeter watch','Garden','Rest']
export function maintenance(facts){const kind=jsonLogic.apply(rules,{...facts,threshold:facts.threshold===3?3:2,scrapReserve:Number.isInteger(facts.scrapReserve)?Math.max(1,Math.min(5,facts.scrapReserve)):1});return match(kind).with('filter',()=>({kind:'filter',label:'Clean rain filter'})).with('fence',()=>({kind:'fence',label:'Repair reinforced fence · 1 spare scrap'})).with('refuse',()=>({kind:'refuse',label:'Clear refuse station'})).otherwise(()=>({kind:'rest',label:'No eligible upkeep'}))}
export function rationSummary(full,small){
 if(!Number.isSafeInteger(full)||!Number.isSafeInteger(small)||full<0||small<0)return {whole:0,half:false}
 const sum=new Fraction(full).add(new Fraction(small,2));return {whole:Number(sum.floor().valueOf()),half:!sum.mod(1).equals(0)}
}
function seeded(seed){let x=2166136261;for(const c of String(seed))x=Math.imul(x^c.charCodeAt(0),16777619);return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)+.5)/4294967296}
const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
export function validRecord(r){return !!(r&&typeof r==='object'&&typeof r.id==='string'&&/^[0-9A-HJKMNP-TV-Z]{26}$/.test(r.id)&&whole(r.day,1000000)&&r.day>=1&&whole(r.minute,1440000000)&&['Len','Dee'].includes(r.name)&&roles.includes(r.assignment)&&typeof r.food==='boolean'&&typeof r.water==='boolean'&&typeof r.outcome==='string'&&r.outcome.length>0&&r.outcome.length<=120&&whole(r.scrapUsed,100)&&whole(r.extraWaterUsed,100))}
export function createRecord(facts,seed){
 try{const at=Date.UTC(2026,9,14)+facts.minute*60000,id=ulid(at,seeded(String(seed)+'-'+facts.name.toLowerCase()+'-'+facts.day));const record={id,...facts};return validRecord(record)?ok(record):err('Invalid shift record')}catch{return err('Invalid shift record')}
}
