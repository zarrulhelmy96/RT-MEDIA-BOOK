export async function readApiResponse(response:Response):Promise<any>{
 const text=await response.text();const location=response.url?new URL(response.url).pathname:'API';
 if(!text.trim())throw Error('Server memulangkan respons kosong (HTTP '+response.status+', '+location+'). Sila semak Function logs Netlify.');
 let data;try{data=JSON.parse(text);}catch{throw Error('Server memulangkan respons bukan JSON (HTTP '+response.status+', '+location+'). Sila semak Function logs Netlify.');}
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Respons server tidak sah (HTTP '+response.status+').');
 if(!response.ok)throw Error(typeof data.error==='string'?data.error:'Permintaan gagal (HTTP '+response.status+').');
 return data;
}
