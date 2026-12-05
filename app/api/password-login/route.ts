import {createHash} from 'node:crypto';
import {services} from '../../../lib/firebase-admin';
import {INVALID_LOGIN,loginEmail,passwordSession} from '../../../lib/password-login';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const origin=request.headers.get('origin');
 try{const source=new URL(origin||'');if(!['https:','http:'].includes(source.protocol)||source.host!==(request.headers.get('host')||new URL(request.url).host))return reply({error:'Permintaan tidak sah.'},403);}catch{return reply({error:'Permintaan tidak sah.'},403);}
 let body;
 try{const raw=await request.text();if(raw.length>4096)return reply({error:'Permintaan terlalu panjang.'},400);body=JSON.parse(raw);}catch{return reply({error:'Permintaan tidak sah.'},400);}
 if(!body||typeof body.id!=='string'||typeof body.password!=='string'||body.id.length>40||!body.password||body.password.length>1024)return reply({error:INVALID_LOGIN},400);
 const mapping=process.env.ADMIN_LOGIN_IDS||'';
 const apiKey=process.env.FIREBASE_WEB_API_KEY||process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
 if(!mapping||!apiKey)return reply({error:'Login ID belum dikonfigurasi. Admin perlu melengkapkan ADMIN_LOGIN_IDS dan Firebase Email/Password.'},503);
 try{
  const {db,auth}=services();
  const email=loginEmail(body.id,mapping,process.env.ADMIN_EMAILS||'');
  // Shared Firestore counters work across serverless instances. Never store passwords.
  const ip=request.headers.get('x-nf-client-connection-ip')||'unknown';
  const keys=['ip:'+ip,'account:'+(email||'unknown')];
  const refs=keys.map(key=>db.collection('loginAttempts').doc(createHash('sha256').update(key).digest('hex')));
  const now=Date.now(),windowMs=15*60*1000;
  const permitted=await db.runTransaction(async tx=>{
   const snapshots=await tx.getAll(...refs);
   const counters=snapshots.map(s=>{const v=s.data();return v&&now<v.until?{count:Number(v.count)||0,until:Number(v.until)}:{count:0,until:now+windowMs};});
   if(counters.some((c,i)=>c.count>=(i===0?30:10)))return false;
   refs.forEach((ref,i)=>tx.set(ref,{count:counters[i].count+1,until:counters[i].until}));return true;
  });
  if(!permitted)return reply({error:'Terlalu banyak cubaan login. Cuba lagi selepas 15 minit atau gunakan Google.'},429);
  if(!email)return reply({error:INVALID_LOGIN},401);
  const token=await passwordSession(email,body.password,{
   authenticate:async(email,password)=>{
    const response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true}),signal:AbortSignal.timeout(10000),cache:'no-store'});
    const result=await response.json();
    if(!response.ok){if(result.error?.message==='OPERATION_NOT_ALLOWED')throw Error('PASSWORD_DISABLED');return null;}
    return typeof result.idToken==='string'?result.idToken:null;
   },
   verify:token=>auth.verifyIdToken(token,true),
   mint:uid=>auth.createCustomToken(uid)
  });
  return reply({token});
 }catch(error){
  if(error instanceof Error&&error.message===INVALID_LOGIN)return reply({error:INVALID_LOGIN},401);
  if(error instanceof Error&&error.message==='PASSWORD_DISABLED')return reply({error:'Aktifkan Email/Password dalam Firebase Authentication terlebih dahulu.'},503);
  return reply({error:'Login ID tidak dapat diproses. Cuba Google atau semak konfigurasi server.'},503);
 }
}
