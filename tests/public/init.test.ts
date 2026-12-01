import { channelFor, secretSuffix, styleFile } from "../../src/init";

const base = { id: "dimaag-lock", name: "Dimaag Lock", handle: "@DimaagLock", language: "hi", style: "neon-arcade", start: "2026-12-20", slots: ["07:00", "19:00"], today: "2026-12-01" };

test("init derives secret names from the id; Meta is opt-in", () => {
  expect(secretSuffix("kaali-peeli-chase")).toBe("KAALI_PEELI_CHASE");
  const ch = channelFor(base);
  expect(ch.secrets).toEqual({ youtube: "YT_TOKEN_DIMAAG_LOCK", meta: "META_DIMAAG_LOCK", pinterest: "PINTEREST_DIMAAG_LOCK" });
  expect(ch.platforms).toEqual({ youtube: true, meta: false, pinterest: false });
  expect(channelFor({ ...base, meta: true }).platforms.meta).toBe(true);
});

test("init refuses unknown styles and a start date that is not in the future", () => {
  expect(() => channelFor({ ...base, style: "vhs-tapes" })).toThrow(/no style repo yet/);
  expect(() => channelFor({ ...base, start: "2026-12-01" })).toThrow(/must be after today/);
});

test("style binding imports the style package", () => {
  expect(styleFile("neon-arcade")).toContain('from "@winplaybox/style-neon-arcade"');
});
