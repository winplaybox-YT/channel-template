/**
 * Posts live in content/posts/NNNN.json, one file per post number. A missing post fails closed: nothing is rendered
 * or uploaded. `props` are the style's render props; they are checked against the style schema before rendering.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { qaMeta } from "./qa";
import { dateOfPost, SLOTS, todayIST, dayNumber, START_DATE } from "./schedule";

export const POSTS_DIR = path.resolve(__dirname, "../content/posts");

export const PostSchema = z.object({
  n: z.number().int().positive(),
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string().min(1)),
  caption: z.string(),
  /** Narration, one line per beat. Empty for music-only formats. */
  voice: z.array(z.string().min(1)).default([]),
  props: z.record(z.unknown()),
});
export type Post = z.infer<typeof PostSchema>;

export const fileOf = (n: number) => path.join(POSTS_DIR, `${String(n).padStart(4, "0")}.json`);

/** Every problem with post file contents; empty = OK. */
export function problemsOf(n: number, json: unknown): string[] {
  const r = PostSchema.safeParse(json);
  if (!r.success) return r.error.issues.map((i) => `${i.path.join(".") || "post"}: ${i.message}`);
  const out = r.data.n === n ? [] : [`file is post ${n} but says n=${r.data.n}`];
  return [...out, ...qaMeta({ ...r.data, language: "", categoryId: "" })];
}

/** Post n, or a thrown error naming exactly what is missing or wrong. */
export function loadPost(n: number, dir = POSTS_DIR): Post {
  const file = path.join(dir, path.basename(fileOf(n)));
  if (!fs.existsSync(file)) throw new Error(`post ${n} (${dateOfPost(n)}) is not written yet: add ${path.relative(process.cwd(), file)}`);
  const json: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
  const problems = problemsOf(n, json);
  if (problems.length) throw new Error(`post ${n}: ${problems.join("; ")}`);
  return PostSchema.parse(json);
}

/** Post numbers with a file, sorted. */
export function writtenPosts(dir = POSTS_DIR): number[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d{4}\.json$/.test(f)).map((f) => Number(f.slice(0, 4))).sort((a, b) => a - b);
}

export interface Buffer { lastWritten: number; coveredThrough: string | null; daysAhead: number; firstMissing: number }

/** How far ahead content is written: posts 1..lastWritten exist with no gap. Days are counted from today (IST). */
export function buffer(today = todayIST(), dir = POSTS_DIR): Buffer {
  const have = new Set(writtenPosts(dir));
  let last = 0;
  while (have.has(last + 1)) last++;
  const fullDays = Math.floor(last / SLOTS.length);
  const coveredThrough = fullDays ? dateOfPost(fullDays * SLOTS.length) : null;
  const todayDay = today < START_DATE ? 0 : dayNumber(today);
  return { lastWritten: last, coveredThrough, daysAhead: fullDays - todayDay, firstMissing: last + 1 };
}
