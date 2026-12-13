import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,it} from "vitest";
import GuideInboxStatus from "./guide-inbox-status";
it("starts with an unknown inbox state and explains receipt boundaries without claiming delivery",()=>{
 const html=renderToStaticMarkup(createElement(GuideInboxStatus,{actor:"a".repeat(64),busy:false,onRepair:()=>{}}));
 expect(html).toContain("Checking compatibility");expect(html).toContain('aria-live="polite"');
 expect(html).toContain("cannot inspect Guide");expect(html).toContain("not a read receipt");expect(html).toContain("Inbox setup help");
 expect(html).not.toContain("Inbox compatible");
 expect(html).toMatch(/^<details[^>]*><summary>/);expect(html).not.toMatch(/^<details[^>]* open/);
 expect(html).toContain("Inbox settings");
});
