#!/usr/bin/env node
// Fails if a claim the owner removed as unverified (2026-10-05) is back in a published file or page spec.
// Usage: node scripts/check-removed-claims.mjs [siteRoot]
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const skip = new Set(['node_modules', '.git', '.github', 'docs', 'data', 'scripts']);
const claims = {
  'Kelp Global "2x / doubled conversion"': /(?:\b2\s?[x×]|\bdoubl\w*)[^.<>]{0,30}\bconversion|\bconversion[^.<>]{0,20}\bdoubl\w*/i,
  'Kelp Global "30% less rework"': /\brework[^.<>]{0,30}\b30\s?(?:%|percent)|\b30\s?(?:%|percent)[^.<>]{0,30}\brework/i,
};

const found = [];
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { if (!skip.has(entry.name)) walk(path); continue; }
    if (!/\.(html|txt|xml|json)$/.test(entry.name)) continue;
    const raw = readFileSync(path, 'utf8');
    // Two views: with tags removed (body text) and as written (meta descriptions live in attributes).
    const views = [raw.replace(/<[^>]+>/g, ''), raw].map((v) => v.replace(/&times;/g, '×'));
    for (const [name, pattern] of Object.entries(claims)) {
      for (const view of views) {
        // Only near the client's name: general industry statements are not this claim.
        const hit = [...view.matchAll(new RegExp(pattern, 'gi'))]
          .find((m) => /Kelp/i.test(view.slice(Math.max(0, m.index - 600), m.index + 600)));
        if (hit) { found.push(`${relative(root, path)}: ${name} -> "${hit[0]}"`); break; }
      }
    }
  }
})(root);

if (found.length) {
  console.error(`FAIL: removed claims are back (${found.length})\n  ${found.join('\n  ')}`);
  process.exit(1);
}
console.log('PASS: no removed claims found');
