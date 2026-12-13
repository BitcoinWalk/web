import type {EventTemplate} from "nostr-tools";
import {guideInboxRelays} from "./invitations";

/** Preserve every discovered destination; add only reviewed setup destinations. */
export function guideInboxRepair(existing:string[],supported:string[],now=Math.floor(Date.now()/1000)):EventTemplate{
 const additions=guideInboxRelays.filter(relay=>supported.includes(relay));
 if(!additions.length)throw Error("No supported setup destination is available. Contact BitcoinWalk.");
 const relays=[...new Set([...existing,...additions])];
 if(relays.length>20)throw Error("Your inbox list is too large to update here. Use your chat client's inbox settings.");
 return {kind:10050,created_at:now,content:"",tags:relays.map(relay=>["relay",relay])};
}
export async function guideDeliveryPolicy():Promise<string[]>{
 const response=await fetch("/api/chat/guide-delivery",{cache:"no-store"});
 const body=await response.json();
 if(!response.ok||body.version!==1||!Array.isArray(body.supportedInboxRelays)||!body.supportedInboxRelays.length||body.supportedInboxRelays.some((v:unknown)=>typeof v!=="string"||!v.startsWith("wss://")))throw Error("Guide delivery compatibility could not be checked. Try again shortly.");
 return body.supportedInboxRelays;
}
