export const INVALID_LOGIN='ID atau password tidak sah, atau akaun tidak dibenarkan.';
export function loginEmail(id:string,mapping:string,allowlist:string){
 const normalized=id.trim().toLowerCase();
 if(!/^[a-z0-9._-]{3,40}$/.test(normalized))return null;
 const entries=mapping.split(',').map(entry=>entry.split('=').map(s=>s.trim().toLowerCase()));
 const matches=entries.filter(([name,email])=>name===normalized&&email);
 if(matches.length!==1)return null;
 const email=matches[0][1];
 return allowlist.split(',').map(s=>s.trim().toLowerCase()).includes(email)?email:null;
}
type LoginDeps={
 authenticate:(email:string,password:string)=>Promise<string|null>;
 verify:(token:string)=>Promise<{uid:string;email?:string;email_verified?:boolean}>;
 mint:(uid:string)=>Promise<string>;
};
export async function passwordSession(email:string,password:string,deps:LoginDeps){
 const token=await deps.authenticate(email,password);
 if(!token)throw Error(INVALID_LOGIN);
 const user=await deps.verify(token);
 if(!user.email_verified||user.email?.toLowerCase()!==email)throw Error(INVALID_LOGIN);
 return deps.mint(user.uid);
}
