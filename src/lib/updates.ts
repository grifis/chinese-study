export type UpdateResult =
 | {status:'available';version:string}
 | {status:'current'}
 | {status:'unavailable'};

/** Compare the deployed build with the one already loaded; never navigate here. */
export async function checkForUpdate(endpoint:string,currentVersion:string,fetcher:typeof fetch=fetch):Promise<UpdateResult>{
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),8000);
 try{
  const separator=endpoint.includes('?')?'&':'?';
  const response=await fetcher(`${endpoint}${separator}_check=${Date.now()}`,{
   cache:'no-store',credentials:'same-origin',signal:controller.signal
  });
  if(!response.ok)return {status:'unavailable'};
  const data:unknown=await response.json();
  if(typeof data!=='object'||data===null||!('version' in data)||typeof data.version!=='string'||!data.version.trim())return {status:'unavailable'};
  return data.version===currentVersion?{status:'current'}:{status:'available',version:data.version};
 }catch{return {status:'unavailable'};}
 finally{clearTimeout(timeout);}
}

/** Full navigation bypasses cached HTML while keeping the lesson and anchor. */
export function refreshUrl(href:string,stamp=Date.now()):string{
 const url=new URL(href);
 url.searchParams.set('_refresh',String(stamp));
 return url.href;
}
