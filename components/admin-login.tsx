'use client';
import {useState} from 'react';
import {sendPasswordResetEmail,signInWithCustomToken} from 'firebase/auth';
import {clientAuth,login} from '../lib/firebase-client';
import {readApiResponse} from '../lib/api-response';
export default function AdminLogin({onSuccess,onClose}:{onSuccess:()=>Promise<void>;onClose:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[reset,setReset]=useState(false);
 async function finish(action:()=>Promise<unknown>){setBusy(true);setError('');try{await action();await onSuccess();}catch(e){setError(e instanceof Error?e.message:'Login gagal. Cuba semula.');}finally{setBusy(false);}}
 return <section className="form-wrap login-panel card" aria-labelledby="login-title"><div className="eyebrow">RUANG PENGURUSAN</div><h2 id="login-title">Log masuk admin / manager</h2><p>Gunakan ID dan password, atau teruskan dengan Google.</p>
 <form onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const fields=new FormData(form);await finish(async()=>{const response=await fetch('/api/password-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:fields.get('id'),password:fields.get('password')})});const result=await readApiResponse(response);await signInWithCustomToken(clientAuth(),result.token);form.reset();});}}>
 <div className="fields"><label>ID pengguna<input name="id" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={40} pattern="[a-zA-Z0-9._\-]+" placeholder="Contoh: rtmedia2026" disabled={busy}/></label><label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024} disabled={busy}/></label></div>
 <button className="primary full" disabled={busy}>{busy?'Mengesahkan akses…':'Log masuk dengan ID'}</button></form>
 <button className="full" disabled={busy} onClick={()=>finish(login)}>Teruskan dengan Google</button>
 <div className="action-buttons"><button disabled={busy} onClick={()=>{setReset(!reset);setError('')}}>Tetapkan / lupa password</button><button disabled={busy} onClick={onClose}>Kembali</button></div>
 {reset&&<form className="message-box" onSubmit={async e=>{e.preventDefault();const email=String(new FormData(e.currentTarget).get('email')||'').trim();setBusy(true);setError('');try{await sendPasswordResetEmail(clientAuth(),email);setError('Jika email berdaftar, pautan untuk menetapkan password akan dihantar. Semak inbox dan spam.');}catch{setError('Jika email berdaftar, semak inbox dan spam. Jika tiada email diterima, hubungi admin untuk menyemak konfigurasi.');}finally{setBusy(false);}}}><label>Email akaun admin / manager<input name="email" type="email" autoComplete="email" required disabled={busy}/></label><button className="full" disabled={busy}>Hantar pautan password</button><p className="hint">Gunakan email yang sama seperti akaun Google anda. ID pengguna ditetapkan oleh admin.</p></form>}
 {error&&<p className="notice" role="status">{error}</p>}
 </section>;
}
