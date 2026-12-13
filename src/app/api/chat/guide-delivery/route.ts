import {readFileSync,statSync} from "node:fs";
import {z} from "zod";

export const dynamic="force-dynamic",runtime="nodejs";
const policy=z.object({allowedInboxRelays:z.array(z.string().url().refine(value=>{
 const u=new URL(value);return u.protocol==="wss:"&&!u.username&&!u.password&&!u.search&&!u.hash&&!u.port;
})).min(1).max(100)});
export function GET(){
 try{
  const path=process.env.BITCOINWALK_GUIDE_DELIVERY_CONFIG||"/etc/bitcoinwalk-guide/idle-config.json";
  // Operator-owned runtime configuration is deliberately outside the release bundle.
  if(statSync(/* turbopackIgnore: true */ path).size>65536)throw Error("Oversized configuration");
  const config=policy.parse(JSON.parse(readFileSync(/* turbopackIgnore: true */ path,"utf8")));
  return Response.json({version:1,supportedInboxRelays:[...new Set(config.allowedInboxRelays.map(value=>new URL(value).href))]},{headers:{"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"Guide delivery compatibility is temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
