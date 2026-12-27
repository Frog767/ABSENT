import {stringify} from 'csv-stringify/browser/esm/sync'
export function resourceCSV(rows){return stringify(rows.filter(r=>r&&Number.isInteger(r.day)&&['food','water','scrap'].every(k=>Number.isFinite(r[k])&&r[k]>=0)).map(r=>({day:r.day,food:r.food,water:r.water,scrap:r.scrap})),{header:true,columns:['day','food','water','scrap']})}
