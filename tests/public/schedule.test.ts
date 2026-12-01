import { dateOfPost, dayNumber, postNumber, slotOfPost, SLOTS, START_DATE } from "../../src/schedule";

test("post number <-> date + slot round-trips", () => {
  for (let n = 1; n <= 200; n++) expect(postNumber(dateOfPost(n), slotOfPost(n))).toBe(n);
  expect(dateOfPost(1)).toBe(START_DATE);
  expect(dayNumber(START_DATE)).toBe(1);
});

test("dates before start and bad slots throw", () => {
  expect(() => dayNumber("2000-01-01")).toThrow(/before startDate/);
  expect(() => postNumber(START_DATE, SLOTS.length)).toThrow(/out of range/);
});
