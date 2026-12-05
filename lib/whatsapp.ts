export function normalizePhone(value:string){let p=value.replace(/[\s()-]/g,'');if(p.startsWith('0'))p='+60'+p.slice(1);if(!/^\+[1-9]\d{7,14}$/.test(p))throw Error('Nombor WhatsApp tidak sah. Gunakan +60123456789.');return p;}
export function configured(){return ['TWILIO_ACCOUNT_SID','TWILIO_AUTH_TOKEN','TWILIO_WHATSAPP_FROM','TWILIO_BOOKING_CONTENT_SID'].every(k=>!!process.env[k]);}
export async function sendManagerMessage(phone:string,variables:Record<string,string>){
 if(!configured())return {status:'unconfigured',detail:'Twilio belum dikonfigurasi'};
 const account=process.env.TWILIO_ACCOUNT_SID!;
 const body=new URLSearchParams({From:'whatsapp:'+normalizePhone(process.env.TWILIO_WHATSAPP_FROM!),To:'whatsapp:'+normalizePhone(phone),ContentSid:process.env.TWILIO_BOOKING_CONTENT_SID!,ContentVariables:JSON.stringify(variables)});
 try{const response=await fetch('https://api.twilio.com/2010-04-01/Accounts/'+encodeURIComponent(account)+'/Messages.json',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(account+':'+process.env.TWILIO_AUTH_TOKEN!).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body,signal:AbortSignal.timeout(8000)});
 const result=await response.json();if(!response.ok)return {status:'failed',detail:'Ditolak Twilio ('+String(result.code||response.status)+')'};
 if(typeof result.sid!=='string')return {status:'unknown',detail:'Respons penyedia tidak dapat disahkan'};
 return {status:'accepted',detail:'Diterima Twilio; penghantaran belum disahkan',messageSid:result.sid};
 }catch{return {status:'unknown',detail:'Status tidak pasti. Semak log Twilio sebelum menghantar semula.'};}
}
