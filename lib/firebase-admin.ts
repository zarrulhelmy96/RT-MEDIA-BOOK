import {cert,getApps,initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
export function services(){
 const {FIREBASE_PROJECT_ID:projectId,FIREBASE_CLIENT_EMAIL:clientEmail,FIREBASE_PRIVATE_KEY:privateKey}=process.env;
 if(!projectId||!clientEmail||!privateKey)throw new Error('Firebase belum dikonfigurasi pada server.');
 const app=getApps()[0]||initializeApp({credential:cert({projectId,clientEmail,privateKey:privateKey.replace(/\\n/g,'\n')})});
 return {db:getFirestore(app),auth:getAuth(app)};
}
export async function adminEmail(request:Request){
 const token=request.headers.get('authorization')?.replace(/^Bearer /,'');if(!token)return null;
 try{const user=await services().auth.verifyIdToken(token,true);const allowed=(process.env.ADMIN_EMAILS||'').toLowerCase().split(',').map(x=>x.trim());return user.email_verified&&user.email&&allowed.includes(user.email.toLowerCase())?user.email:null;}catch{return null;}
}
