import fs from "node:fs";
import path from "node:path";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
import { CoaiBanner, CoaiBrandArtwork, CoaiBrandMark, CoaiFullLogo } from "@/components/revamp/CoaiIntro";
import { ScrollReveal } from "@/components/revamp/ScrollReveal";

const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");

describe("brand images", () => {
  let host: HTMLDivElement;
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement("div");
    document.body.append(host);
  });
  afterEach(() => host.remove());

  it("are visible without waiting for an onLoad event (the old logo stayed hidden when the image loaded before hydration)", async () => {
    // A browser reports an image that is still loading as incomplete; happy-dom never loads anything.
    Object.defineProperty(HTMLImageElement.prototype, "complete", { get: () => false, configurable: true });
    await act(async () => createRoot(host).render(<div><CoaiBrandMark /><CoaiBrandArtwork /><CoaiBanner /><CoaiFullLogo /></div>));
    const imgs = [...host.querySelectorAll("img")];
    expect(imgs).toHaveLength(4);
    for (const img of imgs) {
      expect(img.hidden).toBe(false);
      expect(img.style.display).not.toBe("none");
    }
  });

  it("hide only when the file fails to load", async () => {
    await act(async () => createRoot(host).render(<CoaiBrandMark />));
    const img = host.querySelector("img")!;
    await act(async () => { img.dispatchEvent(new Event("error")); });
    expect(host.querySelector("img")!.hidden).toBe(true);
  });

  it("use the shipped brand files", () => {
    for (const f of ["coai-mark.webp", "coai-logo.webp", "coai-banner.webp"]) expect(fs.existsSync(path.join(process.cwd(), "public", "brand", f))).toBe(true);
  });
});

describe("scroll reveal", () => {
  it("never hides elements that are already in view, and does nothing with reduced motion", async () => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement("div");
    host.innerHTML = '<main class="coai-launch"><section><h2 id="top">Top</h2><h2 id="far">Far</h2></section></main>';
    document.body.append(host);
    const rect = (top: number) => () => ({ top, bottom: top + 40, left: 0, right: 100, width: 100, height: 40, x: 0, y: top, toJSON() {} }) as DOMRect;
    (host.querySelector("#top") as HTMLElement).getBoundingClientRect = rect(100);
    (host.querySelector("#far") as HTMLElement).getBoundingClientRect = rect(5000);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    const mount = document.createElement("div");
    document.body.append(mount);
    const root = createRoot(mount);
    await act(async () => root.render(<ScrollReveal />));
    expect(host.querySelector("#top")!.hasAttribute("data-reveal")).toBe(false);
    expect(host.querySelector("#far")!.hasAttribute("data-reveal")).toBe(true);
    await act(async () => root.unmount());
    expect(host.querySelector("#far")!.hasAttribute("data-reveal")).toBe(false);
    host.remove(); mount.remove(); vi.unstubAllGlobals();
  });
});

describe("one theme across the site", () => {
  it("applies the light theme to marketing, legal and thank-you pages and honors reduced motion", () => {
    expect(read("components", "marketing", "MarketingLayout.tsx")).toContain('variant = "cl-light"');
    // The intake flow runs on the home-page palette (navy band, paper panels, orange actions).
    expect(read("app", "intake", "page.tsx")).toContain('variant="cl-intake"');
    expect(read("app", "intake", "confirmation", "page.tsx")).toContain('variant="cl-intake"');
    expect(read("app", "coai-launch.css")).toContain(".cl-intake .m-step-panel");
    expect(read("components", "marketing", "LegalShell.tsx")).toContain("cl-light");
    expect(read("app", "thank-you", "page.tsx")).toContain("cl-light");
    const css = read("app", "coai-launch.css");
    expect(css).toContain("@media (prefers-reduced-motion:no-preference)");
    // Reveal rules only exist inside the no-preference media query, so reduce-motion visitors see everything.
    expect(css.indexOf("[data-reveal]{opacity:0")).toBeGreaterThan(css.indexOf("@media (prefers-reduced-motion:no-preference)"));
  });
});
