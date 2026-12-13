"use client";
import {useEffect,useState} from "react";
import {discoverInbox} from "../../../nostr/invitations";
import {guideDeliveryPolicy} from "../../../nostr/guide-inbox-policy";
import styles from "./chat.module.css";

type State={kind:"checking"|"ready"|"missing"|"unsupported"|"unavailable";compatible?:string[]};
export default function GuideInboxStatus({actor,busy,onRepair}:{actor:string;busy:boolean;onRepair:()=>void}){
 const [attempt,setAttempt]=useState(0),[result,setResult]=useState<State>({kind:"checking"});
 useEffect(()=>{
  let active=true;
  async function check(){
   let next:State;
   try{
    const supported=await guideDeliveryPolicy();
    try{
     const relays=await discoverInbox(actor),compatible=relays.filter(relay=>supported.includes(relay));
     next={kind:compatible.length?"ready":"unsupported",compatible};
    }catch(error){next={kind:error instanceof Error&&error.message.startsWith("No signed DM inbox announcement")?"missing":"unavailable"};}
   }catch{next={kind:"unavailable"};}
   if(active)setResult(next);
  }
  void check();return()=>{active=false;};
 },[actor,attempt,busy]);
 const labels={checking:"Checking compatibility…",ready:"Inbox compatible",missing:"Setup needed",unsupported:"Compatible relay needed",unavailable:"Compatibility check unavailable"};
 return <details className={styles.guideDelivery}>
  <summary><strong>Inbox settings</strong><span role="status" aria-live="polite">{labels[result.kind]}</span></summary>
  <div className={styles.guideDeliveryBody}>
  {result.kind==="ready"?<p>Supported destinations: {result.compatible?.map(relay=>new URL(relay).hostname).join(", ")}. This confirms your settings; it does not confirm a message was delivered or read.</p>:result.kind==="missing"?<p>No signed private-message inbox list was found on the reachable discovery relays. Review and publish your inbox settings to receive Guide messages.</p>:result.kind==="unsupported"?<p>Your published inbox has no destination Guide currently supports. You can add a compatible destination while keeping your existing relays.</p>:result.kind==="unavailable"?<p>This may be a temporary connection or configuration problem. Your account settings have not been changed.</p>:null}
  <div>{(result.kind==="missing"||result.kind==="unsupported")&&<button type="button" disabled={busy} onClick={onRepair}>{busy?"Waiting for signer…":result.kind==="missing"?"Set up inbox":"Review inbox repair"}</button>}<button type="button" disabled={busy} onClick={()=>{setResult({kind:"checking"});setAttempt(value=>value+1);}}>Check inbox settings</button><a href="https://docs.bitcoinwalk.org/chat/walkie-talkie-and-guide/#set-up-your-private-inbox" target="_blank" rel="noopener noreferrer">Inbox setup help ↗</a></div>
  <details><summary>What delivery statuses mean</summary><p>Pending means delivery is waiting. Deferred means delivery could not complete and may be retried. Relay acknowledged means a relay accepted the encrypted message; it is not a read receipt. This chat cannot inspect Guide’s private notification queue.</p><p>Host reminders are reconsidered daily at 10:15 UTC when the city remains eligible. Refresh messages checks your inbox; it does not request another reply. Automatic answers are limited to enabled pilot accounts.</p></details>
  </div>
 </details>;
}
