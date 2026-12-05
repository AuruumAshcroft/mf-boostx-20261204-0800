// make.fun Boost X daily 20261204-0800 entry — program/v1 (Node 22, stdlib only).
//
// The entry is the X posts themselves: one quote post by @BAHKATSUM answering
// make.fun's floor post (https://x.com/makefunai/status/2127815299768492175).
// This program only hands the post list to the grader: it reads POSTS.json
// from the repository root, checks every entry looks like an X status URL,
// and writes the same JSON to the output directory. It writes nothing else,
// so two runs produce byte-identical output. Nothing this program writes is
// scored — the house reads POSTS.json from the submitted repository and the
// posts' reposts, quotes and likes from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

const raw = readFileSync(POSTS_PATH, 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must hold a "posts" list of 1 to 4 addresses.');
  process.exit(1);
}

for (const url of data.posts) {
  if (typeof url !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(url)) {
    console.error(`Not an X status address: ${String(url)}`);
    process.exit(1);
  }
}

// The house reads a post named twice only once, so refuse a list with a
// repeated address outright instead of silently handing in a shorter list.
const seen = new Set<string>();
for (const url of data.posts as string[]) {
  const id = url.match(/\/status\/(\d+)/)?.[1];
  if (id === undefined || seen.has(id)) {
    console.error(`Repeated post address in POSTS.json: ${url}`);
    process.exit(1);
  }
  seen.add(id);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw, 'utf8');
console.log(`Wrote ${data.posts.length} post(s) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
