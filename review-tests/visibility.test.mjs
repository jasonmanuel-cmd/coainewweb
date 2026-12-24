import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const read = (path) => readFileSync(path,'utf8');
test('home search title, visible heading and free entry are aligned', () => {
  const page = read('app/page.tsx');
  assert.match(page, /title:\s*"AI Setup for Contractors & Small Businesses in Bakersfield"/);
  assert.match(page, /<h1>Put AI to work in your trade business.<\/h1>/);
  assert.match(page, /href="\/intake\?pkg=scorecard">\s*Get my free Scorecard/);
  assert.match(page, /href="\/website-design\/bakersfield"/);
  assert.match(page, /href="\/missed-call-text-back"/);
});
test('legacy home can be crawled to its existing permanent redirect without opening private routes', () => {
  const robots = read('app/robots.ts');
  assert.doesNotMatch(robots, /const disallow\s*=\s*\[[^\]]*"\/home"/);
  assert.match(robots, /const disallow\s*=\s*\[[^\]]*"\/api\/"[^\]]*"\/hq"/);
  assert.match(read('next.config.ts'), /source: "\/home", destination: "\/", permanent: true/);
});
test('focused missed-call service page is discoverable and no live demo promise', () => {
  const path = 'app/missed-call-text-back/page.tsx';
  assert.ok(existsSync(path));
  const page = read(path);
  assert.match(page, /path: "\/missed-call-text-back"/);
  assert.match(page, /href="\/#call-simulator"/);
  assert.match(page, /href="\/intake\?pkg=scorecard"/);
  assert.match(page, /simulated/i);
  assert.match(read('app/sitemap.ts'), /\["\/missed-call-text-back",/);
  assert.match(read('components/revamp/RevampFooter.tsx'), /href="\/missed-call-text-back"/);
});
test('Bakersfield snippet offers a no-obligation starting point and preserves price', () => {
  const local = read('lib/local-seo.ts');
  const first = local.split('slug: "bakersfield"')[1].split('slug: "delano"')[0];
  assert.match(first, /description:\s*"[^"]*free Scorecard[^"]*"/i);
  assert.match(first, /\$500/);
});
test('free intake never labels the final step or action as an audit', () => {
  const page = read('app/intake/page.tsx');
  const wizard = read('components/intake/IntakeWizard.tsx');
  assert.match(page, /Choose your free Scorecard, audit or repair/);
  assert.match(wizard, /const scorecardInquiry = plan === "scorecard"/);
  assert.match(wizard, /scorecardInquiry \? "Request Your Free Scorecard"/);
  assert.match(wizard, /scorecardInquiry \? "Request my free Scorecard/);
  assert.match(wizard, /scorecardInquiry \? "No charge/);
});
