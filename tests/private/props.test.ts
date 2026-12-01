// Needs the private style package (npm run private), so it runs in verify.yml, not on pull requests.
import { loadPost, writtenPosts } from "../../src/content";
import { DEMO, durationOf, Schema } from "../../src/style";

test("demo props render with a positive duration", () => {
  expect(durationOf(DEMO)).toBeGreaterThan(0);
});

test("every written post's props match the style schema", () => {
  const bad = writtenPosts().filter((n) => !Schema.safeParse(loadPost(n).props).success);
  expect(bad).toEqual([]);
});
