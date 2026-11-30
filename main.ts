// Boost make.fun's newest posts on X (Node 22, standard library only).
// Reads POSTS.json from the repository root, validates it, and copies it
// to /output/POSTS.json, exiting 0 on success. The entry is the posts
// themselves: posts of your own on X, all from one account, each quoting
// or replying directly to a different one of make.fun's newest posts on
// x.com/makefunai, with make.fun or @makefunai and your play code in each
// one's own words; the house reads POSTS.json from the repository, and
// their reposts, quotes and likes from X. Nothing this program writes
// is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const EXPECTED_ACCOUNT = 'yisongo9061';

const postsPath = join(BOT_DIR, 'POSTS.json');
const raw = readFileSync(postsPath, 'utf8');
let data: { posts?: unknown };
try {
 data = JSON.parse(raw) as { posts?: unknown };
} catch {
 console.error('POSTS.json is not valid JSON');
 process.exit(1);
}

if (!Array.isArray(data.posts)) {
 console.error('POSTS.json must contain a "posts" array');
 process.exit(1);
}
if (data.posts.length < 1 || data.posts.length > 4) {
 console.error(`Expected 1-4 posts, found ${data.posts.length}`);
 process.exit(1);
}
for (const url of data.posts) {
 if (typeof url !== 'string' || !url.startsWith(`https://x.com/${EXPECTED_ACCOUNT}/status/`)) {
   console.error(`Post is not from @${EXPECTED_ACCOUNT}: ${String(url)}`);
   process.exit(1);
 }
}
if (new Set(data.posts).size !== data.posts.length) {
 console.error('POSTS.json contains a duplicate post URL');
 process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
writeFileSync(
 join(OUTPUT_DIR, 'posts.summary.json'),
 JSON.stringify({ account: EXPECTED_ACCOUNT, count: data.posts.length, posts: data.posts }, null, 2) + '\n',
);
console.log(`Validated ${data.posts.length} post(s) from @${EXPECTED_ACCOUNT} and copied POSTS.json to ${OUTPUT_DIR}`);
