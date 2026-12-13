"use client";

import {useEffect,useRef,useState,type FormEvent} from "react";
import {authenticateWithBrowserExtension} from "../../../nostr/signer";
import {discoverInbox,preparePrivateInvitation} from "../../../nostr/invitations";
import {publishVerifiedEvent} from "../../../nostr/relay";
import styles from "./chat.module.css";

type Delivery={content:string;envelopes:Awaited<ReturnType<typeof preparePrivateInvitation>>;recipient:boolean;sender:boolean};

export default function GuideSupportComposer({guidePubkey,actor,onRefresh}:{guidePubkey:string;actor:string;onRefresh:(sent?:boolean)=>void}){
 const [guideRelays,setGuideRelays]=useState<string[]>([]),[ownRelays,setOwnRelays]=useState<string[]>([]),[draft,setDraft]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[inboxError,setInboxError]=useState(""),[retry,setRetry]=useState(0),delivery=useRef<Delivery|null>(null);
 useEffect(()=>{let active=true;if(!guidePubkey||!actor)return;void Promise.all([discoverInbox(guidePubkey),discoverInbox(actor)]).then(([guide,own])=>{if(active){setGuideRelays(guide);setOwnRelays(own);}}).catch(error=>{if(active)setInboxError(error instanceof Error?error.message:"Private messaging could not be opened.");});return()=>{active=false;};},[guidePubkey,actor,retry]);
 async function send(event:FormEvent){
  event.preventDefault();const content=draft.trim();
  if(!content||busy||!guideRelays.length||!ownRelays.length)return;
  if(delivery.current?.recipient&&delivery.current.content!==content){setDraft(delivery.current.content);setStatus("Finish saving the sender copy before starting another message.");return;}
  setBusy(true);setStatus("Pending — approve the encrypted message in your signer…");
  try{
   if(delivery.current?.content!==content)delivery.current={content,envelopes:await preparePrivateInvitation(guidePubkey,content,actor),recipient:false,sender:false};
   const saved=delivery.current;
   if(!saved.recipient){await publishVerifiedEvent(saved.envelopes.recipient,guideRelays,1,authenticateWithBrowserExtension);saved.recipient=true;}
   setStatus("Relay acknowledged — saving your sender copy…");
   if(!saved.sender){await publishVerifiedEvent(saved.envelopes.sender,ownRelays,1,authenticateWithBrowserExtension);saved.sender=true;}
   delivery.current=null;setDraft("");setStatus("Relay acknowledged — your encrypted question and sender copy were stored. This does not confirm that Guide has read or answered it.");onRefresh(true);
  }catch(error){
   const detail=error instanceof Error?error.message:"The support message could not be sent.";
   setStatus(`${delivery.current?.recipient?"Relay acknowledged — your sender copy is still pending. Retry saves only that copy.":"Delivery deferred — relay acknowledgement is unconfirmed. Your draft is still here; retry reuses any prepared message."} ${detail}`);
  }finally{setBusy(false);}
 }
 if(!guidePubkey||!actor)return null;
 if(!guideRelays.length||!ownRelays.length)return <div className={styles.guideSupportComposer}><p role="status" aria-live="polite">{inboxError||"Checking private messaging…"}</p>{inboxError&&<button type="button" onClick={()=>{setInboxError("");setRetry(value=>value+1);}}>Retry private messaging</button>}</div>;
 return <div className={styles.guideSupportComposer}>
  {status&&<p role="status" aria-live="polite">{status}</p>}
  <form onSubmit={send}><label htmlFor="guide-support-message" className={styles.srOnly}>Message BitcoinWalk Guide support</label><textarea id="guide-support-message" value={draft} onChange={event=>setDraft(event.target.value)} maxLength={4000} disabled={busy} placeholder="Ask BitcoinWalk Guide for help…"/><button type="submit" disabled={busy||!draft.trim()}>{busy?"Signing…":"Send privately"}</button></form>
  <div><span>Private NIP-17 support · relay storage is not a read receipt</span><button type="button" onClick={()=>onRefresh()}>Refresh messages</button></div>
  <details><summary>Waiting for an answer?</summary><p>A relay acknowledgement means your encrypted question was stored. Guide’s eyes indicator confirms processing when available. Automatic answers are limited to enabled pilot accounts. Refresh messages to check for a reply; sending the same question again creates another request.</p><p>If sending failed, use the same draft to retry the prepared message. A saved recipient copy is not resent when only your sender copy still needs saving.</p></details>
 </div>;
}
