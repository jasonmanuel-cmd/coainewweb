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
      await act(async()=>host.querySelector<HTMLButtonElement>(".yard-panel button")!.click());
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

it("rotates the model, shows distinct signals and restores the original view", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const fillText=vi.fn();
  const ctx=new Proxy({fillText,createRadialGradient:()=>({addColorStop:vi.fn()})},{
    get:(obj,key)=>Reflect.get(obj,key)??vi.fn()
  }) as unknown as CanvasRenderingContext2D;
  const canvas=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(ctx);
  const host=document.createElement("div");
  const root=createRoot(host);
  const click=async(selector:string)=>act(async()=>host.querySelector<HTMLButtonElement>(selector)!.click());
  try {
    await act(async()=>root.render(React.createElement(OwnerYard)));
    const signal=()=>fillText.mock.calls.at(-1);
    const start=signal();
    expect(start?.[0]).toBe("?");
    await click('[aria-label="Rotate right"]');
    expect(signal()?.[1]).not.toEqual(start?.[1]);
    for(const [i,icon] of ["!","…","✓"].entries()){
      await click(`.yard-options button:nth-child(${i+1})`);
      expect(signal()?.[0]).toBe(icon);
    }
    await click(".yard-panel button");
    expect(signal()).toEqual(start);
  } finally {
    await act(async()=>root.unmount());
    canvas.mockRestore();
    vi.unstubAllGlobals();
  }
});
