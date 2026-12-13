import {afterEach,expect,it,vi} from "vitest";
import {guideDeliveryPolicy,guideInboxRepair} from "./guide-inbox-policy";
afterEach(()=>vi.unstubAllGlobals());
it("keeps existing choices and adds only destinations admitted by the worker",()=>{
 expect(guideInboxRepair(["wss://custom.example/","wss://nos.lol/"],["wss://nos.lol/"],100)).toEqual({kind:10050,created_at:100,content:"",tags:[["relay","wss://custom.example/"],["relay","wss://nos.lol/"]]});
});
it("refuses an unavailable setup destination or oversized replacement",()=>{
 expect(()=>guideInboxRepair([],[])).toThrow("No supported setup");
 expect(()=>guideInboxRepair(Array.from({length:20},(_,i)=>`wss://r${i}.example/`),["wss://nos.lol/"])).toThrow("too large");
});
it("does not infer compatibility when the policy request fails",async()=>{
 vi.stubGlobal("fetch",vi.fn(async()=>new Response(JSON.stringify({error:"unavailable"}),{status:503})));
 await expect(guideDeliveryPolicy()).rejects.toThrow("could not be checked");
});
