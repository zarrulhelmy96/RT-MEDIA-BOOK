import {resolveSlot} from '../../../lib/booking-time';
import {checkAvailability} from '../../../lib/booking-availability';
import {publicBooking} from '../../../lib/public-booking';
import {bookingOptions} from '../../../lib/booking-options';
import {notifyManagers} from '../../../lib/notify-managers';
import {createHash} from 'node:crypto';
import {services,adminEmail} from '../../../lib/firebase-admin';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const json=(v:unknown,s=200)=>Response.json(v,{status:s,headers:{'Cache-Control':'no-store'}});
class ApiError extends Error{constructor(message:string,public status=400){super(message)}}
export async function GET(r:Request){try{const email=await adminEmail(r);const {db}=services();const query=email?db.collection('bookings'):db.collection('bookings').where('status','==','confirmed');const snap=await query.get();const bookings=snap.docs.map(d=>{const b=d.data();return email?{...b,id:d.id}:publicBooking(b)});return json({admin:!!email,bookings});}catch{return json({error:'Database belum tersedia. Semak konfigurasi Firebase.'},503)}}
export async function POST(r:Request){
 if(r.headers.get('origin')!==new URL(r.url).origin)return json({error:'Permintaan tidak sah'},403);
 try{
 const b=await r.json();if(!b||typeof b!=='object')throw new ApiError('Borang tidak sah');
 const {db}=services();
 if(b.action){const email=await adminEmail(r);if(!email)throw new ApiError('Akses admin diperlukan',403);
 if(!['confirmed','cancelled'].includes(b.action)||typeof b.id!=='string'||!/^LB-[a-f0-9-]+$/i.test(b.id))throw new ApiError('Tindakan tidak sah');
 if(b.action==='cancelled'&&(typeof b.reason!=='string'||!b.reason.trim()))throw new ApiError('Isi sebab pembatalan');
 const ref=db.collection('bookings').doc(b.id);
 await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)throw new ApiError('Booking tidak dijumpai',404);const old=snap.data()!;const lock=db.collection('slotLocks').doc(old.date+'_'+old.slot.replace(':',''));const locked=await tx.get(lock);const availability=await checkAvailability(db,tx,old as {date:string;slot:string},b.id);if(b.action==='confirmed'&&availability.conflict)throw new ApiError('Waktu bertindih dengan booking yang disahkan.',409);tx.set(availability.gate,{updated:Date.now()});
 if(b.action==='confirmed'&&locked.exists&&locked.data()?.bookingId!==b.id)throw new ApiError('Slot sudah disahkan untuk booking lain.',409);
 if(b.action==='confirmed')tx.set(lock,{bookingId:b.id});else if(locked.data()?.bookingId===b.id)tx.delete(lock);
 tx.update(ref,{status:b.action,reason:String(b.reason||'').slice(0,500),actor:email,updated:Date.now()});
 tx.set(db.collection('audit').doc(),{bookingId:b.id,action:b.action,actor:email,created:Date.now()});});return json({ok:true,notification:'Belum dikonfigurasi'});}
 try{b.slot=resolveSlot(b.slot,b.customTime);}catch(e){throw new ApiError(e instanceof Error?e.message:'Masa tidak sah');}
 let selected;try{selected=bookingOptions(b);}catch(e){throw new ApiError(e instanceof Error?e.message:'Pilihan tidak sah');}b.venue=selected.venue;
 for(const k of ['name','phone','team','date','slot','venue'])if(typeof b[k]!=='string'||!b[k].trim()||b[k].length>150)throw new ApiError('Lengkapkan semua maklumat.');
 const today=new Date(Date.now()+28800000).toISOString().slice(0,10);
 const parsed=new Date(b.date+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==b.date||b.date<today||b.consent!==true)throw new ApiError('Tarikh, slot atau persetujuan tidak sah.');
 let phone=b.phone.replace(/[\s()-]/g,'');if(phone.startsWith('0'))phone='+60'+phone.slice(1);if(!/^\+\d{8,15}$/.test(phone))throw new ApiError('Nombor WhatsApp tidak sah.');
 const id='LB-'+crypto.randomUUID();const now=Date.now();const rate=db.collection('bookingLimits').doc(createHash('sha256').update(phone).digest('hex'));const lock=db.collection('slotLocks').doc(b.date+'_'+b.slot.replace(':',''));
 await db.runTransaction(async tx=>{const [last,locked]=await Promise.all([tx.get(rate),tx.get(lock)]);const availability=await checkAvailability(db,tx,b);if(availability.conflict)throw new ApiError('Waktu bertindih dengan booking yang disahkan.',409);if(last.exists&&now-last.data()!.created<60000)throw new ApiError('Tempahan baru dihantar. Tunggu sebentar.',429);if(locked.exists)throw new ApiError('Slot sudah ditempah.',409);tx.set(rate,{created:now});tx.create(db.collection('bookings').doc(id),{name:b.name.trim(),phone,team:b.team.trim(),date:b.date,slot:b.slot,venue:selected.venue,venueChoice:selected.venueChoice,package:selected.package,status:'pending',created:now,notification:'Belum dikonfigurasi'});});try{await notifyManagers(id);}catch{try{await db.collection('bookings').doc(id).update({notification:'Notifikasi terganggu; semak log sebelum cuba semula'});}catch{/* Booking already persisted: return its reference even if notification logging fails. */}}return json({id},201);
 }catch(e){if(e instanceof ApiError)return json({error:e.message},e.status);if(e instanceof SyntaxError)return json({error:'Borang tidak sah'},400);return json({error:'Operasi gagal. Semak sambungan dan konfigurasi Firebase.'},503)}
}

