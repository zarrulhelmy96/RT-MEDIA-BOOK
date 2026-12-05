import {services} from '../../../lib/firebase-admin';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(error:string,status:number)=>Response.json({error},{status,headers:{'Cache-Control':'no-store'}});
export async function GET(r:Request){
 const token=r.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
 if(!token)return reply('Sesi Google tidak diterima. Sila login semula.',401);
 if(!process.env.FIREBASE_PROJECT_ID||!process.env.FIREBASE_CLIENT_EMAIL||!process.env.FIREBASE_PRIVATE_KEY)return reply('Konfigurasi Firebase server belum lengkap. Semak FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL dan FIREBASE_PRIVATE_KEY dalam Netlify (scope Functions).',503);
 const allowed=(process.env.ADMIN_EMAILS||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
 if(!allowed.length)return reply('Senarai admin belum ditetapkan. Isi ADMIN_EMAILS dalam Netlify (scope Functions), kemudian deploy semula.',503);
 let auth;try{auth=services().auth;}catch{return reply('Konfigurasi service account Firebase tidak sah. Semak client email dan format private key pada server.',503);}
 try{const user=await auth.verifyIdToken(token,true);if(!user.email_verified||!user.email||!allowed.includes(user.email.toLowerCase()))return reply('Akaun Google ini tidak dibenarkan sebagai admin/manager. Pastikan email yang dipilih disenaraikan dalam ADMIN_EMAILS.',403);
 return Response.json({admin:true},{headers:{'Cache-Control':'no-store'}});
 }catch{return reply('Pengesahan sesi Firebase gagal. Cuba login semula; jika masih gagal, semak service account, akses Firebase Authentication dan pastikan konfigurasi web serta server menggunakan projek Firebase yang sama.',401);}
}
