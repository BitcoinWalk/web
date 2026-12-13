import {afterEach,expect,it,vi} from "vitest";
vi.mock("node:fs",()=>({readFileSync:vi.fn(),statSync:vi.fn(()=>({size:100}))}));
import {readFileSync,statSync} from "node:fs";
import {GET} from "./route";
afterEach(()=>vi.clearAllMocks());
it("exposes only normalized supported destinations, never other worker configuration",async()=>{
 vi.mocked(readFileSync).mockReturnValue(JSON.stringify({allowedInboxRelays:["wss://nos.lol","wss://nos.lol/"],secret:"PRIVATE",idleRecipients:["PRIVATE"]}));
 const response=GET();expect(response.status).toBe(200);expect(response.headers.get("cache-control")).toBe("no-store");
 expect(await response.json()).toEqual({version:1,supportedInboxRelays:["wss://nos.lol/"]});
});
it.each([{}, {allowedInboxRelays:[]},{allowedInboxRelays:["wss://user:PRIVATE@relay.example/"]},{allowedInboxRelays:["https://nos.lol/"]}])("fails closed on unavailable or unsafe policy %j",async input=>{
 vi.mocked(readFileSync).mockReturnValue(JSON.stringify(input));
 const response=GET();expect(response.status).toBe(503);expect(await response.text()).not.toContain("PRIVATE");
});
it("bounds configuration reads",()=>{vi.mocked(statSync).mockReturnValue({size:65537} as ReturnType<typeof statSync>);expect(GET().status).toBe(503);expect(readFileSync).not.toHaveBeenCalled();});
