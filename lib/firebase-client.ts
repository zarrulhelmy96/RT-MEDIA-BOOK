import {getApps,initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup} from 'firebase/auth';
export function clientAuth(){
 const apiKey=process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
 if(!apiKey)throw Error('Login admin belum dikonfigurasi.');
 const app=getApps()[0]||initializeApp({apiKey,authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID});
 return getAuth(app);
}
export async function authHeaders():Promise<Record<string,string>>{try{const auth=clientAuth();await auth.authStateReady();const token=await auth.currentUser?.getIdToken();return token?{Authorization:'Bearer '+token}:{};}catch{return {};}}
export async function login(){await signInWithPopup(clientAuth(),new GoogleAuthProvider());}

