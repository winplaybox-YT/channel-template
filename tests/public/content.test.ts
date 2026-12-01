import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buffer, loadPost, problemsOf, writtenPosts } from "../../src/content";
import { addDays, START_DATE, SLOTS } from "../../src/schedule";

const good = (n: number) => ({ n, title: `Post ${n} #shorts`, description: "d", tags: ["a"], caption: "c", props: {} });

function dirWith(ns: number[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "posts-"));
  for (const n of ns) fs.writeFileSync(path.join(dir, `${String(n).padStart(4, "0")}.json`), JSON.stringify(good(n)));
  return dir;
}

test("every written post in content/posts is valid and numbered 1..N with no gap", () => {
  const ns = writtenPosts();
  ns.forEach((n, i) => {
    expect(n).toBe(i + 1);
    expect(() => loadPost(n)).not.toThrow();
  });
});

test("a missing post fails closed", () => {
  expect(() => loadPost(1, dirWith([]))).toThrow(/post 1 .* is not written yet/);
});

test("bad post files name the problem", () => {
  expect(problemsOf(1, good(1))).toEqual([]);
  expect(problemsOf(2, good(1))).toEqual(["file is post 2 but says n=1"]);
  expect(problemsOf(1, { ...good(1), title: "no tag" })).toEqual(["title has no #shorts"]);
  expect(problemsOf(1, { title: "x" })[0]).toMatch(/^n: /);
});

test("buffer counts whole days written ahead with no gap", () => {
  const perDay = SLOTS.length;
  const dir = dirWith([...Array(perDay * 5).keys()].map((i) => i + 1).concat(perDay * 7));
  const b = buffer(addDays(START_DATE, 1), dir);
  expect(b).toEqual({ lastWritten: perDay * 5, coveredThrough: addDays(START_DATE, 4), daysAhead: 3, firstMissing: perDay * 5 + 1 });
  expect(buffer(addDays(START_DATE, -10), dirWith([])).daysAhead).toBe(0);
});
