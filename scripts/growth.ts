/** Prints growth tips for the written posts: npm run growth [-- --last 14] [-- --strict]. Advice only, unless --strict. */
import { loadPost, writtenPosts } from "../src/content";
import { growthTips, setTips } from "../src/growth";

const args = process.argv.slice(2);
const i = args.indexOf("--last");
const last = i >= 0 ? Number(args[i + 1]) : 14;
if (!Number.isInteger(last) || last < 1) throw new Error("--last needs a whole number of posts, 1 or more");

const posts = writtenPosts().slice(-last).map((n) => loadPost(n));
const lines = [...posts.flatMap((p) => growthTips(p).map((t) => `post ${p.n}: ${t}`)), ...setTips(posts)];
process.stdout.write(`${[...lines, `${posts.length} post(s) read, ${lines.length} tip(s). Why: docs/GROWTH.md`].join("\n")}\n`);
if (lines.length && args.includes("--strict")) process.exitCode = 1;
