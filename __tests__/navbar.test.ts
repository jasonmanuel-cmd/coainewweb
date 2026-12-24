import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    React.createElement("a", { href, ...props }, children)
}));
vi.mock("next/image", () => ({
  default: ({ priority: _priority, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) =>
    React.createElement("img", props)
}));

import { RevampNavbar } from "@/components/revamp/RevampNavbar";

describe("responsive navigation", () => {
  let host: HTMLDivElement;

  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement("div");
    document.body.append(host);
  });

  afterEach(() => {
    host.remove();
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
  });

  it("renders one primary navigation with the call and diagnostic actions", async () => {
    const root = createRoot(host);
    await act(async () => root.render(React.createElement(RevampNavbar)));

    expect(host.querySelectorAll('nav[aria-label="Primary navigation"]')).toHaveLength(1);
    expect(host.querySelector('a[href^="tel:"]')).not.toBeNull();
    expect(host.querySelector('a[href="/intake?pkg=scorecard"]')?.textContent).toContain("Free Scorecard");
    expect(host.querySelector('a[href="/business-transition"]')).not.toBeNull();
    const menu = host.querySelector("button")!;
    await act(async()=>menu.click());
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    await act(async()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))});
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(menu);
    await act(async()=>root.unmount());

    await act(async () => root.unmount());
  });
});
