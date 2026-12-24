import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { OwnerYard } from "@/components/revamp/OwnerYard";

it.each([
  [true,[0,0,0,0,0,0,0],0,"Working solo"],
  [false,[2,1,0,1,2,1,1],57,"Start with scheduling"],
  [true,[1,1,1,1,1,1,1],50,"Start with estimates"],
  [false,[2,2,2,2,2,2,2],100,"Try a tougher scenario"]
] as const)("scores seven answers on home=%s with %s", async (home,values,score,tip) => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const canvas=vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(null);
  const host=document.createElement("div");
  document.body.append(host);
  const root=createRoot(host);
  const button=(selector:string)=>host.querySelector<HTMLButtonElement>(selector)!;
  const click=async(selector:string)=>act(async()=>button(selector).click());
  const forward=".yard-nav button:last-child";
  try {
    await act(async()=>root.render(React.createElement(OwnerYard,{home})));
    for (const [step,value] of values.entries()){
      expect(host.textContent).toContain("Question "+(step+1)+" of 7");
      expect(button(forward).disabled).toBe(true);
      expect(host.querySelector("a")).toBeNull();
      await click(".yard-options button:nth-child("+(value+1)+")");
      expect(host.querySelectorAll("button[aria-pressed=true]").length).toBe(1);
      await click(forward);
    }
    expect(host.querySelector(".yard-score")?.textContent).toBe(score+" / 100");
    expect(host.querySelectorAll(".yard-row").length).toBe(7);
    expect(host.textContent).toContain(tip);
    expect(host.querySelector("a")?.getAttribute("href")).toBe(home?"/business-transition#test-details":"#callback");
    await click(".yard-nav button");
    await click(".yard-options button:nth-child("+(values[6]===0?3:1)+")");
    await click(forward);
    expect(host.querySelector(".yard-score")?.textContent).not.toBe(score+" / 100");
    await click(".yard-panel button");
    expect(host.querySelector("a")).toBeNull();
    expect(button(forward).disabled).toBe(true);
    expect(host.textContent).toContain("three days ago");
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
