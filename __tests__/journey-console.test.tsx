import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { JourneyCommandConsole } from "@/components/revamp/JourneyCommandConsole";

let host: HTMLDivElement;
let root: Root;

const row = (title: string) => [...host.querySelectorAll<HTMLButtonElement>(".coai-console-row")].find((b) => b.textContent?.includes(title))!;
const tab = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".coai-toggle-pill")].find((b) => b.textContent?.includes(label))!;

beforeEach(async () => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(React.createElement(JourneyCommandConsole)));
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

describe("journey console without an animation library", () => {
  it("opens on the wired view for the fourth stage", () => {
    expect(host.querySelector(".coai-console-inspector")?.className).not.toContain("is-leak");
    expect(host.querySelector('[aria-current="step"]')?.textContent).toContain("Recover");
    expect(host.querySelector(".coai-row-glow")).not.toBeNull();
  });

  it("switches stage and re-renders the keyed inspector panel", async () => {
    const before = host.querySelector(".coai-inspector-body")!.textContent;
    await act(async () => row("Discover").click());
    const after = host.querySelector(".coai-inspector-body")!.textContent;
    expect(after).not.toBe(before);
    expect(after).toContain("Search & AI Visibility");
    expect(host.querySelector(".coai-row-glow")).not.toBeNull();
  });

  it("toggles the unwired leak view and marks the active stage", async () => {
    await act(async () => tab("Unwired Leak").click());
    expect(host.querySelector(".coai-console-inspector")?.className).toContain("is-leak");
    expect(host.querySelector(".coai-row-glow")?.className).toContain("is-leak");
    expect(host.querySelector('[aria-selected="true"]')?.textContent).toContain("Unwired Leak");
    expect(host.querySelector(".coai-inspector-body")?.textContent).toContain("Revenue leakage risk");
  });

  it("keeps the highlight on exactly one row at a time", async () => {
    await act(async () => row("Convert").click());
    expect(host.querySelectorAll(".coai-row-glow")).toHaveLength(1);
    expect(host.querySelector('[aria-current="step"]')?.textContent).toContain("Convert");
  });
});
