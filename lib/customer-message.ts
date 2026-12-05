type Booking={id:string;status:string;name:string;phone:string;team:string;date:string;slot:string;venue:string;package?:string;reason?:string};
export function customerMessage(b:Booking){
 const slots:Record<string,string>={'08:00':'08:00–10:00','10:00':'10:00–12:00','00:00':'00:00–02:00','20:00':'20:00–22:00','22:00':'22:00–00:00 (hari berikutnya)','12:00':'12:00–14:00'};
 let time=slots[b.slot];if(!time){const [start,end]=b.slot.split('-');time=start+'–'+end+(end<start?' (hari berikutnya)':'');}
 const details=['Rujukan: '+b.id,'Nama: '+b.name,'Nombor telefon: '+b.phone,'Nama team: '+b.team,'Tarikh: '+b.date,'Masa: '+time+' (waktu Malaysia)','Padang: '+b.venue,'Pakej live: '+(b.package||'Tidak dinyatakan')].join('\n');
 if(b.status==='confirmed')return 'Tahniah, booking anda telah disahkan oleh RTMEDIA/RTCLICK\n\n'+details;
 if(b.status==='cancelled'&&b.reason?.trim())return 'Maaf, booking anda tidak dapat disahkan kerana '+b.reason.trim()+'\n\n'+details;
 return '';
}
