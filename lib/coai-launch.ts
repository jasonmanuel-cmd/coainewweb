/**
 * The offer ladder: one paid audit, then three repair packages.
 *
 * The audit is the only fixed price. Each package is scoped and priced in writing after the
 * audit, and the audit fee is credited toward whichever package the client chooses. Do not put
 * a number on a package here until it has been set: a price that is wrong on the page is a
 * price someone can quote back.
 */
export const AUDIT_PRICE = "$500";
export const AFTER_AUDIT = "Priced in writing after your audit";

export const LAUNCH_OFFERS = [
 { id: "audit", pkg: "", stage: "01 / Audit", name: "Business Audit", price: AUDIT_PRICE, billing: "Credited toward the repair package you choose", description: "Find the gaps between being discovered and receiving a qualified inquiry. The written findings are yours whether or not you hire us.", includes: ["Website-to-quote and mobile journey test","Google Business Profile and listing consistency review","Competitor comparison and prioritized findings in writing","Your $500 credited toward the package you choose"], cta: "Book my audit" },
 { id: "missed-call", pkg: "1", stage: "02 / Repair · Calls", name: "Missed-Call Text-Back + CRM", price: "Quoted after audit", billing: AFTER_AUDIT, description: "Stop missed calls going quiet. Callers get a text back, and your team sees every missed call and what happened next.", includes: ["Automatic text to callers you miss, in wording you approve","CRM that logs every missed call and its follow-up","Activity view: who called, when, and what happened","Consent and opt-out settled before anything is switched on"], cta: "Ask about text-back" },
 { id: "organization", pkg: "2", stage: "02 / Repair · Organization", name: "Business Organization CRM", price: "Quoted after audit", billing: AFTER_AUDIT, description: "Get customers, appointments and paperwork out of notebooks and inboxes and into one system your team actually runs.", includes: ["Customer records, notes and history in one place","Appointment scheduling and reminders","Paperwork organized and attached to the customer or job","Workflow set around how your team already works"], cta: "Ask about the CRM" },
 { id: "presence", pkg: "3", stage: "02 / Repair · Visibility", name: "Online Presence & Local Search", price: "Quoted after audit", billing: AFTER_AUDIT, description: "Make the website, Facebook page and Google Business Profile say the same true thing, in the way search and answer engines read it.", includes: ["Website optimized for SEO, AEO and GEO","Google Business Profile and Facebook page optimized","Business name, address, phone and hours made consistent across the web","Structured data so search and answer engines read the same facts"], cta: "Ask about visibility" }
] as const;

export const LAUNCH_FAQS = [
 ["Can I start with just the audit?", "Yes. The audit is $500 and the written findings are yours either way. If you choose a repair package, the $500 is credited toward it."],
 ["Which repair package do I need?", "The audit decides. It shows whether the leak is missed calls, disorganized customers and paperwork, or how you appear online, and we recommend the package that fits. Some businesses need more than one."],
 ["What do the packages cost?", "Each package is scoped and priced in writing after your audit, so the number matches your business. Nothing starts until you approve it in writing."],
 ["Do I have to replace my website?", "No. We assess your existing site and tools first. We reuse working infrastructure wherever practical."],
 ["Is there a monthly fee?", "Some packages include ongoing management or software costs. They are written into the scope and price you approve before work starts, with third-party charges disclosed. Nothing recurs without your agreement."],
 ["Will this guarantee more sales?", "No. We test and document the systems we implement. Results depend on demand, customer behavior, your offer and your team's follow-up. We do not promise rankings or AI recommendations."],
 ["Who owns the systems and data?", "Your business data and account access remain yours. The agreement specifies ownership of deliverables, third-party licenses, reusable COAI technology and the handoff process."],
 ["How do calls and texts work?", "We agree on the communication workflow, consent and opt-out requirements before activation. Carrier approval and third-party availability may affect timing."]
] as const;
