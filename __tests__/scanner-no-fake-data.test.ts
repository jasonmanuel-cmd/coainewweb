import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

describe("live scanner shows only real results", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "components/revamp/LiveLeakScanner.tsx"), "utf8");
  it("has no hard-coded sample scores or invented example sites", () => {
    expect(src).not.toMatch(/example-local-contractor|SAMPLE_PROFILES|Benchmark: COAI|performanceScore:\s*\d/);
  });
  it("its only preset scans our own site live", () => {
    expect(src).toContain("scan our own site");
    expect(src).toContain('OWN_SITE = "www.chaoticallyorganizedai.com"');
  });
});
