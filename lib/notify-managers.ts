import {services} from './firebase-admin';
import {sendManagerMessage} from './whatsapp';
export async function notifyManagers(id:string){
 const {db}=services();const ref=db.collection('bookings').doc(id);const b=(await ref.get()).data();if(!b)return;
 const allowed=new Set((process.env.ADMIN_EMAILS||'').toLowerCase().split(',').map(x=>x.trim()));
 const managers=await db.collection('managers').where('enabled','==',true).get();
 const phones=[...new Set(managers.docs.map(d=>d.data()).filter(m=>m.consent===true&&allowed.has(m.email)).map(m=>m.phone as string))];
 if(!phones.length){await ref.update({notification:'Tiada manager mengaktifkan notifikasi'});return;}
 const variables={'1':id,'2':String(b.name),'3':String(b.phone),'4':String(b.team),'5':String(b.date),'6':String(b.slot)+' MYT'+(String(b.slot).includes('-')?'':' (2 jam)'),'7':String(b.venue)+(b.package?' | Pakej: '+String(b.package):'')};
 // Claim each recipient before calling the provider. Never blindly retry an uncertain send.
 const results=await Promise.allSettled(phones.map(async phone=>{const entry=ref.collection('managerNotifications').doc(phone);const claimed=await db.runTransaction(async tx=>{const s=await tx.get(entry);if(s.exists)return false;tx.create(entry,{phone,status:'processing',created:Date.now()});return true;});if(!claimed)return 'existing';let result;try{result=await sendManagerMessage(phone,variables);}catch{result={status:'failed',detail:'Konfigurasi nombor penghantar tidak sah'};}await entry.set({...result,updated:Date.now()},{merge:true});return result.status;}));
 const accepted=results.filter(s=>s.status==='fulfilled'&&s.value==='accepted').length;await ref.update({notification:accepted+' daripada '+phones.length+' diterima Twilio; semak log untuk status penghantaran',notificationUpdated:Date.now()});
}

