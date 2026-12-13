#!/usr/bin/env node
// Check the production COPY allowlist, page links, and sitemap without deploying.
import { readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFile(resolve(root, p), 'utf8');
const docker = await read('Dockerfile');
const shipped = new Set(['/']);
for (const [, dir] of docker.matchAll(/^COPY (\S+) \/srv\/\1$/gm)) {
  if (dir !== 'assets') shipped.add(`/${dir}/`);
}
const texts = new Map();
for (const path of shipped) texts.set(path, await read(path.slice(1) + 'index.html'));
const external = new Set();
for (const [path, html] of texts) {
  assert(!/DreamVideo|MakeReel/i.test(html), `unrelated brand on ${path}`);
  for (const [, raw] of html.matchAll(/(?:href|src)="([^"$<>`]+)"/g)) {
    const url = new URL(raw.replaceAll('&amp;', '&'), `https://x402video.com${path}`);
    if (!['https:', 'http:'].includes(url.protocol)) continue;
    if (url.hostname !== 'x402video.com') { external.add(url.origin + url.pathname); continue; }
    let target = url.pathname;
    if (target.endsWith('/')) {
      assert(shipped.has(target), `${path} links unshipped ${target}`);
      if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert(texts.get(target)?.includes(`id="${id}"`) || texts.get(target)?.includes(`id='${id}'`), `${path}: missing ${target}${url.hash}`);
      }
    } else await access(resolve(root, target.slice(1)));
  }
}
const sitemap = await read('sitemap.xml');
for (const [, loc] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const path = new URL(loc).pathname;
  assert(shipped.has(path), `sitemap includes unshipped ${path}`);
  assert(!/name="robots" content="noindex/.test(texts.get(path)), `sitemap includes noindex ${path}`);
}
for (const path of shipped) {
  if (!/name="robots" content="noindex/.test(texts.get(path))) {
    assert(sitemap.includes(`https://x402video.com${path}</loc>`), `sitemap missing ${path}`);
  }
}
const llms = await read('llms.txt');
for (const [, path] of llms.matchAll(/https:\/\/x402video.com(\/[^\s]*)/g)) {
  assert(shipped.has(path) || path === '/llms.txt', `llms includes unshipped ${path}`);
}
assert(!/DreamVideo|MakeReel/i.test(llms));
for (const url of external) {
  const match = url.match(/^https:\/\/github.com\/x402-video\/web\/blob\/main\/(.*)/);
  if (match) await access(resolve(root, match[1]));
}
console.log(`PASS: ${shipped.size} shipped pages; local links, anchors, sitemap, llms, guide targets and brands`);
if (process.argv.includes('--live')) {
  let failures = 0;
  await Promise.all([...external].map(async url => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      console.log(`${res.status} ${url}`);
      // The guide is restored in this branch and will resolve after merge.
      if (!res.ok && !url.endsWith('/blob/main/GETTING-STARTED.md')) failures++;
    } catch (e) { console.error(`${url}: ${e.message}`); failures++; }
  }));
  if (failures) process.exitCode = 1;
}
