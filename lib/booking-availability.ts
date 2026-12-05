import type {Firestore,Transaction} from 'firebase-admin/firestore';
import {overlaps} from './booking-time';
export async function checkAvailability(db:Firestore,tx:Transaction,booking:{date:string;slot:string},ignoreId?:string){
 // All confirmations update this document, serializing concurrent overlapping confirmations.
 const gate=db.collection('scheduleLocks').doc('live-crew');await tx.get(gate);
 const confirmed=await tx.get(db.collection('bookings').where('status','==','confirmed'));
 const conflict=confirmed.docs.some(d=>d.id!==ignoreId&&overlaps(booking,d.data() as {date:string;slot:string}));
 return {gate,conflict};
}
