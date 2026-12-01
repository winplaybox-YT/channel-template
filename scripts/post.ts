/**
 * Renders and QAs one post: npx tsx scripts/post.ts --n 12 | --date 2026-12-20 --slot 0.
 * Dry only: there is no upload code yet. Uploading is added once the ecosystem-hub gates pass.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { MASTER_VIDEO } from "@winplaybox/video-core/core";
import { CHANNEL } from "../src/config";
import { loadPost } from "../src/content";
import { COMPOSITION } from "../src/index";
import { qaMeta, qaVideo, type Probe } from "../src/qa";
import { dateOfPost, postNumber, slotOfPost, slotTimeISO } from "../src/schedule";
import { durationOf, Schema } from "../src/style";

const args = process.argv.slice(2);
const arg = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };

const mode = process.env.PUBLISH_MODE || "dry";
if (mode !== "dry") throw new Error(`PUBLISH_MODE=${mode}: only dry is supported until ${CHANNEL.id} passes the ecosystem-hub gates`);

const n = arg("n") ? Number(arg("n")) : postNumber(arg("date")!, Number(arg("slot") ?? 0));
if (!Number.isInteger(n) || n < 1) throw new Error("pass --n N or --date YYYY-MM-DD --slot K");
const post = loadPost(n);
const props = Schema.parse(post.props);
const date = dateOfPost(n);
const slot = slotOfPost(n);
const publishAt = slotTimeISO(date, CHANNEL.slots[slot]!);
const tag = `post-${String(n).padStart(4, "0")}`;
const outDir = path.resolve("output");
fs.mkdirSync(outDir, { recursive: true });

const meta = { title: post.title, description: post.description, tags: post.tags, caption: post.caption, language: CHANNEL.language, categoryId: CHANNEL.categoryId };
const propsFile = path.join(outDir, `${tag}.json`);
fs.writeFileSync(propsFile, JSON.stringify(props, null, 2));
fs.writeFileSync(path.join(outDir, `${tag}.meta.json`), JSON.stringify({ ...meta, publishAt, channel: CHANNEL.id, n, voice: post.voice }, null, 2));

const video = path.join(outDir, `${tag}.mp4`);
execFileSync("npx", ["remotion", "render", "src/index.tsx", COMPOSITION, video, `--props=${propsFile}`, "--muted", "--crf=23", "--log=error"], { stdio: "inherit" });

const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height:format=duration", "-of", "json", video]).toString()) as Probe;
const problems = [...qaMeta(meta), ...qaVideo(probe, { width: MASTER_VIDEO.width, height: MASTER_VIDEO.height, seconds: durationOf(props) / MASTER_VIDEO.fps, max: CHANNEL.maxSeconds })];
const line = `${problems.length ? "✗" : "✓"} ${CHANNEL.id} #${n} ${date} slot ${slot} → ${publishAt} (dry, not uploaded): ${meta.title}`;
console.log(line);
for (const p of problems) console.log(`  ✗ ${p}`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n${problems.map((p) => `- ✗ ${p}\n`).join("")}`);
if (problems.length) process.exitCode = 1;
