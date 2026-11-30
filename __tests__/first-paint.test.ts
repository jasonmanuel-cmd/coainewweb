import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (...parts: string[]) => fs.readFileSync(path.join(ROOT, ...parts), "utf8");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}

describe("first paint stays cheap", () => {
  it("ships no animation library on the critical path", () => {
    const offenders = [...sourceFiles("app"), ...sourceFiles("components"), ...sourceFiles("lib")].filter((file) =>
      /from\s+"motion\/react"|from\s+"framer-motion"/.test(read(file))
    );
    expect(offenders).toEqual([]);
  });

  it("keeps the hero console animated with CSS, not JavaScript", () => {
    const console_ = read("components", "revamp", "JourneyCommandConsole.tsx");
    expect(console_).toContain("coai-inspector-body");
    // The panel is keyed by stage + mode, so React remounts it and the CSS animation replays.
    expect(console_).toContain("key={`${active.number}-${mode}`}");

    const css = read("app", "coai-launch.css");
    expect(css).toContain("@keyframes coai-inspector-in");
    expect(css).toContain("@keyframes coai-glow-in");
    // Reduced-motion visitors get the content without the animation.
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*coai-row-glow/);
  });

  it("loads Microsoft Clarity after the page is quiet, not alongside the hero", () => {
    const layout = read("app", "layout.tsx");
    // Still in <head> and still gated on DNT/GPC and /hq.
    expect(layout).toContain("doNotTrack");
    expect(layout).toContain("globalPrivacyControl");
    // The recorder download is scheduled, never started inline.
    expect(layout).toContain("requestIdleCallback");
    expect(layout).toMatch(/window\.addEventListener\("load",function\(\)\{idle\(start\)\}\)/);
    expect(layout).toMatch(/function start\(\)\{if\(started\)return;started=true;/);
  });

  it("loads only the font weights the stylesheets actually use", () => {
    const layout = read("app", "layout.tsx");
    const css = ["app/tokens.css", "app/globals.css", "app/revamp.css", "app/cinematic.css", "app/coai-launch.css"]
      .map((file) => read(file))
      .join("\n");

    const imported = [...layout.matchAll(/@fontsource\/([\w-]+)\/(\w+)\.css/g)].map((m) => [m[1], m[2]]);
    expect(imported.length).toBeGreaterThan(0);

    // Every imported numeric weight must appear as a font-weight somewhere in the styles.
    for (const [family, weight] of imported) {
      if (weight === "wght") continue;
      const familyToken = family.startsWith("barlow") ? "--font-headline" : family.startsWith("ibm") ? "--font-mono" : null;
      if (!familyToken) continue;
      const used = new RegExp(`${familyToken}\\)?[^;{}]*font-weight:\\s*${weight}\\b|font-weight:\\s*${weight}\\b`).test(css);
      expect(used, `${family} ${weight} is imported but never used`).toBe(true);
    }

    // 500 was imported for both families and used by neither.
    expect(layout).not.toContain("@fontsource/barlow-condensed/500.css");
    expect(layout).not.toContain("@fontsource/ibm-plex-mono/500.css");
  });
});
