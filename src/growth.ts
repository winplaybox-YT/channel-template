/**
 * Growth advice for posts. Unlike qa.ts this never blocks a publish: each function returns tips, empty = nothing to fix.
 * The reasons behind each tip are in docs/GROWTH.md.
 */
export interface GrowthPost { n: number; title: string; description: string; voice: string[] }

/** Tags that describe no topic. #fyp is a TikTok tag. */
const EMPTY_TAGS = new Set(["#viral", "#trending", "#fyp", "#foryou", "#foryoupage", "#explore", "#viralshorts"]);
const MAX_HASHTAGS = 5;
const MAX_TITLE = 55;
const MAX_HOOK_WORDS = 12;
const GREETING = /^(hi|hey|hello|namaste|namaskar|welcome|swagat|नमस्ते|नमस्कार|हेलो|हैलो|स्वागत)(?=$|[\s,!.।])/i;
const REPEAT_WINDOW = 10;
const REPEAT_LIMIT = 3;

const hashtags = (s: string) => (s.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? []).map((t) => t.toLowerCase());
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
/** The title as a viewer reads it: no hashtags. */
export const bareTitle = (t: string) => t.replace(/#[\p{L}\p{M}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();

export function growthTips(p: GrowthPost): string[] {
  const out: string[] = [];
  const tags = new Set(hashtags(`${p.title} ${p.description}`));
  const empty = [...tags].filter((t) => EMPTY_TAGS.has(t));
  if (empty.length) out.push(`no topic in ${empty.join(" ")}; use topic hashtags`);
  if (tags.size > MAX_HASHTAGS) out.push(`${tags.size} hashtags; 3-${MAX_HASHTAGS} are enough`);
  const title = [...bareTitle(p.title)].length;
  if (title > MAX_TITLE) out.push(`title is ${title} chars without hashtags; aim for ${MAX_TITLE} or less`);
  const hook = p.voice[0];
  if (hook !== undefined) {
    if (GREETING.test(hook.trim())) out.push("voice opens with a greeting; open with the result or the problem");
    const count = words(hook).length;
    if (count > MAX_HOOK_WORDS) out.push(`first voice line is ${count} words; keep the hook to ${MAX_HOOK_WORDS} or fewer`);
  }
  return out;
}

/** Tips about the newest posts as a set: openings that repeat make a channel look mass-produced. */
export function setTips(posts: GrowthPost[]): string[] {
  const count = new Map<string, number[]>();
  for (const p of posts.slice(-REPEAT_WINDOW)) {
    const start = words(bareTitle(p.title)).slice(0, 3).join(" ").toLowerCase();
    if (start) count.set(start, [...(count.get(start) ?? []), p.n]);
  }
  return [...count].filter(([, ns]) => ns.length >= REPEAT_LIMIT)
    .map(([start, ns]) => `posts ${ns.join(", ")} all start with "${start}"; vary the titles`);
}
