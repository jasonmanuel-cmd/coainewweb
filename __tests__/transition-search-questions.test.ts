import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

it("answers owner-dependence questions on the current transition page without replacing the pilot", () => {
  const page = fs.readFileSync(path.join(process.cwd(), "app", "business-transition", "page.tsx"), "utf8");
  for (const question of [
    "How can my business run without me?",
    "Can I sell a business that depends on me?",
    "How do I prepare my business for retirement?",
    "How do I transfer business knowledge to employees?",
  ]) expect(page).toContain(`<h3>${question}</h3>`);
  expect(page).toContain('href="#owner-demo"');
  expect(page).toContain('<OwnerYard />');
  expect(page).toContain('<CallbackForm transition />');
  expect(page).toContain('Valuations, brokerage, legal and tax advice are outside our scope.');
});
