import { bareTitle, growthTips, setTips } from "../../src/growth";

const post = (over = {}) => ({ n: 1, title: "PDF ko podcast banao #shorts", description: "NotebookLM ka tareeka. #notebooklm #aitools", voice: ["Ye PDF ab khud bolegi."], ...over });

test("a clean post gets no tips", () => expect(growthTips(post())).toEqual([]));

test("empty and too many hashtags are named", () => {
  expect(growthTips(post({ description: "#viral #FYP" }))[0]).toMatch(/^no topic in #viral #fyp/);
  expect(growthTips(post({ description: "#a #b #c #d #e" }))).toEqual(["6 hashtags; 3-5 are enough"]);
});

test("Devanagari hashtags are one tag each", () => {
  expect(bareTitle("पीडीएफ से पॉडकास्ट #हिंदी #shorts")).toBe("पीडीएफ से पॉडकास्ट");
});

test("title length ignores hashtags", () => {
  expect(growthTips(post({ title: `${"x".repeat(55)} #shorts` }))).toEqual([]);
  expect(growthTips(post({ title: `${"x".repeat(56)} #shorts` }))[0]).toMatch(/^title is 56 chars/);
});

test("greetings and long hooks are caught, similar words are not", () => {
  expect(growthTips(post({ voice: ["Namaste dosto!"] }))[0]).toMatch(/greeting/);
  expect(growthTips(post({ voice: ["नमस्ते दोस्तों"] }))[0]).toMatch(/greeting/);
  expect(growthTips(post({ voice: ["History ka sabse bada raaz."] }))).toEqual([]);
  expect(growthTips(post({ voice: [Array(13).fill("shabd").join(" ")] }))[0]).toMatch(/13 words/);
  expect(growthTips(post({ voice: [] }))).toEqual([]);
});

test("three titles with the same start are reported once", () => {
  const same = [1, 2, 3].map((n) => post({ n, title: `Find the odd one ${n} #shorts` }));
  expect(setTips(same)).toEqual(['posts 1, 2, 3 all start with "find the odd"; vary the titles']);
  expect(setTips(same.slice(0, 2))).toEqual([]);
});
