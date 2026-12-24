import fs from "node:fs";
import path from "node:path";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/security/TurnstileField", () => ({ TurnstileField: () => null }));
import { IntakeWizard } from "@/components/intake/IntakeWizard";
import { LAUNCH_OFFERS } from "@/lib/coai-launch";

let host: HTMLDivElement;
let root: Root;

async function mount(packageInterest?: string) {
  await act(async () => root.render(React.createElement(IntakeWizard, { packageInterest })));
}

const plans = () => [...host.querySelectorAll<HTMLButtonElement>('[role="radio"]')];

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  window.localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe("the intake form offers the same five plans as the home page", () => {
  it("lists the Scorecard, audit and three repair packages, Scorecard selected by default", async () => {
    await mount();
    expect(plans().map((p) => p.querySelector(".m-c-title")?.textContent)).toEqual(LAUNCH_OFFERS.map((o) => o.name));
    expect(plans().map((p) => p.getAttribute("aria-checked"))).toEqual(["true", "false", "false", "false", "false"]);
  });

  it("preselects the package from the link the visitor came from", async () => {
    await mount("2");
    expect(plans().map((p) => p.getAttribute("aria-checked"))).toEqual(["false", "false", "false", "true", "false"]);
  });

  it("lets the visitor change plan on the form", async () => {
    await mount();
    await act(async () => plans()[4].click());
    expect(plans().map((p) => p.getAttribute("aria-checked"))).toEqual(["false", "false", "false", "false", "true"]);
    expect(host.textContent).toContain("Online Presence & Local Search");
  });
});

describe("home page order", () => {
  it("puts the offers directly under the hero, before the process section", () => {
    const home = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8");
    const hero = home.indexOf('className="cl-hero coai-hero"');
    const offers = home.indexOf('id="solutions"');
    const howWeWork = home.indexOf('id="process"');
    expect(hero).toBeGreaterThan(-1);
    expect(offers).toBeGreaterThan(hero);
    expect(offers).toBeLessThan(howWeWork);
  });
});

describe("selected intake offer stays clear through the last step", () => {
  it.each([
    ["scorecard", "Skip the estimate and request my free Scorecard", "Request Your Free Scorecard", "Request my free Scorecard", "No charge for the free Scorecard"],
    ["audit", "Skip the estimate and request my audit", "Request Your Audit", "Request my audit", "audit fee are confirmed"]
  ])("retains the correct wording for %s", async (plan, skip, label, submit, scope) => {
    await mount(plan);
    const click = async (text: string) => {
      const button = [...host.querySelectorAll("button")].find((item) => item.textContent?.includes(text));
      expect(button).toBeDefined();
      await act(async () => button!.click());
    };
    await click("Trades & Contractors");
    await click("No website");
    await click(skip);
    expect(host.querySelector(".m-step-label")?.textContent).toBe(label);
    expect(host.querySelector('button[type="submit"]')?.textContent).toContain(submit);
    expect(host.querySelector(".m-intake-urgency")?.textContent).toContain(scope);
  });
});
