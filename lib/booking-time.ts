export const STANDARD_SLOTS=['08:00','10:00','00:00','20:00','22:00','12:00'];
export function resolveSlot(slot:unknown,custom?:unknown):string{
 if(typeof slot!=='string')throw Error('Sila pilih slot masa.');
 if(STANDARD_SLOTS.includes(slot))return slot;
 const value=slot==='LAIN-LAIN'?custom:slot;
 if(typeof value!=='string')throw Error('Sila isi masa lain.');
 const match=value.trim().match(/^([01]\d|2[0-3]):([0-5]\d)\s*[-–]\s*([01]\d|2[0-3]):([0-5]\d)$/);
 if(!match)throw Error('Isi waktu mula dan tamat dalam format 24 jam, contoh 15:00-17:00.');
 const start=match[1]+':'+match[2],end=match[3]+':'+match[4];
 if(start===end)throw Error('Waktu mula dan tamat mesti berbeza.');
 return start+'-'+end;
}
export function interval(date:string,slot:string){const s=resolveSlot(slot);const [start,end]=s.split('-');const base=Date.parse(date+'T00:00:00+08:00');const minutes=(t:string)=>Number(t.slice(0,2))*60+Number(t.slice(3));const from=base+minutes(start)*60000;let to=end?base+minutes(end)*60000:from+7200000;if(to<=from)to+=86400000;return {from,to};}
export function overlaps(a:{date:string;slot:string},b:{date:string;slot:string}){const x=interval(a.date,a.slot),y=interval(b.date,b.slot);return x.from<y.to&&y.from<x.to;}
export function displaySlot(slot:string){if(!slot)return '';const [start,end]=slot.split('-');return end?start+'–'+end+(end<start?' (hari berikutnya)':''):slot;}
