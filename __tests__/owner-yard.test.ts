import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { OwnerYard } from "@/components/revamp/OwnerYard";

it("offers three different handoff tips and resets without a lead form", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const canvas=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  const host=document.createElement("div");
  document.body.append(host);
  const root=createRoot(host);
  try {
    for(const home of [true,false]){
      await act(async()=>root.render(React.createElement(OwnerYard,{home})));
      const choices=host.querySelectorAll<HTMLButtonElement>("button[aria-pressed]");
      expect(choices.length).toBe(3);
      for (const [i,answer] of ["Name a backup","approval limit","Try one exception"].entries()){
        await act(async()=>choices[i].click());
        expect(host.textContent).toContain(answer);
        expect(host.querySelectorAll("button[aria-pressed=true]").length).toBe(1);
        expect(host.querySelector("a")?.getAttribute("href")).toBe(home?"/business-transition":"#callback");
      }
      await act(async()=>host.querySelector("button")!.click());
      expect(host.querySelector("a")).toBeNull();
      expect(host.textContent).toContain("three days ago");
    }
  } finally {
    await act(async()=>root.unmount());
    host.remove();
    canvas.mockRestore();
    vi.unstubAllGlobals();
  }
});
