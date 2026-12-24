import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
vi.mock("next/link", () => ({ default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => React.createElement("a", { href, ...props }, children) }));
import { AiWorkflowFinder } from "@/components/revamp/AiWorkflowFinder";

it("shows a distinct practical example and human control for every workflow, without requiring data", async () => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(React.createElement(AiWorkflowFinder)));
    const choices = [...host.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")];
    const detail = host.querySelector('[aria-live="polite"]')!;
    expect(choices).toHaveLength(5);
    expect(choices[0].getAttribute("aria-pressed")).toBe("true");
    const expected = ["Crew sends a short voice note", "An estimate is sent", "A homeowner calls", "A supplier receipt arrives", "Your team has tried an AI chat tool"];
    for (let i = 0; i < choices.length; i++) {
      await act(async () => choices[i].click());
      expect(choices.filter((button) => button.getAttribute("aria-pressed") === "true")).toEqual([choices[i]]);
      expect(detail.textContent).toContain(expected[i]);
      expect(detail.textContent).toContain("You stay in charge");
      expect(detail.textContent).toContain("Proof before launch:");
    }
    expect(host.querySelector("input")).toBeNull();
    expect(host.querySelector('a[href="/#callback"]')).not.toBeNull();
    expect(host.textContent).toContain("not a live AI tool");
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
