import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The Tobira embed has three separate pieces and they are easy to confuse:
 *  - the chat WIDGET (/embed/widget.js, an iframe from tobira.ai), loaded for visitors;
 *  - the A2A BADGE (/embed/a2a-badge.js), which decorates the footer A2A block;
 *  - the footer A2A block and the head alternate link, which are plain markup for AI agents.
 * The widget and the badge must both stay, and neither may load on the private /hq area.
 */
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

const HANDLE = "chaoticallyorganizedai-3";
const layout = read("app/layout.tsx");
const footer = read("components/revamp/RevampFooter.tsx");

/** The part of the root layout that PublicOnly renders (everything skipped on /hq). */
function publicOnlyBodyBlocks(source: string): string[] {
  const blocks: string[] = [];
  let from = 0;
  for (;;) {
    const open = source.indexOf("<PublicOnly>", from);
    if (open === -1) return blocks;
    const close = source.indexOf("</PublicOnly>", open);
    if (close === -1) return blocks;
    blocks.push(source.slice(open, close));
    from = close;
  }
}

describe("Tobira embed wiring", () => {
  it("loads the official chat widget async with the right handle", () => {
    const tag = layout.match(/<script\b[^>]*src="https:\/\/tobira\.ai\/embed\/widget\.js"[^>]*\/>/);
    expect(tag, "widget <script> tag missing from app/layout.tsx").not.toBeNull();
    expect(tag![0]).toMatch(/\basync\b/);
    expect(tag![0]).toContain(`data-handle="${HANDLE}"`);
    // Keeps the chat dock above the fixed mobile call bar instead of covering the call button.
    expect(tag![0]).toContain('data-dock-lift="72"');
    expect(layout.match(/embed\/widget\.js/g)).toHaveLength(1);
  });

  it("loads the widget on public pages only, never on /hq", () => {
    const blocks = publicOnlyBodyBlocks(layout);
    expect(blocks.some((block) => block.includes("https://tobira.ai/embed/widget.js"))).toBe(true);
    const head = layout.slice(layout.indexOf("<head>"), layout.indexOf("</head>"));
    expect(head).not.toContain("embed/widget.js");
  });

  it("keeps the A2A badge script, also public-only", () => {
    expect(layout).toContain('src="https://tobira.ai/embed/a2a-badge.js"');
    const blocks = publicOnlyBodyBlocks(layout);
    expect(blocks.some((block) => block.includes("https://tobira.ai/embed/a2a-badge.js"))).toBe(true);
  });

  it("keeps the markdown alternate link for AI assistants in the head", () => {
    const head = layout.slice(layout.indexOf("<head>"), layout.indexOf("</head>"));
    expect(head).toContain('rel="alternate"');
    expect(head).toContain('type="text/markdown"');
    expect(head).toContain(`https://tobira.ai/@${HANDLE}/for-ai`);
  });

  it("keeps the footer A2A block and says it is an alternative for agents, not the badge", () => {
    expect(footer).toContain("data-tobira-a2a");
    expect(footer).toContain(`data-handle="${HANDLE}"`);
    expect(footer).toContain(`href="https://tobira.ai/@${HANDLE}/for-ai"`);
    expect(footer).toContain('rel="noopener nofollow"');
    expect(footer).toContain("AI agents can use this channel directly instead of the chat widget");
    expect(footer).not.toMatch(/badge/i);
  });

  it("uses the same handle everywhere", () => {
    for (const source of [layout, footer]) {
      const handles = [...source.matchAll(/tobira\.ai\/@([a-z0-9-]+)/g)].map((match) => match[1]);
      for (const handle of handles) expect(handle).toBe(HANDLE);
    }
  });
});
