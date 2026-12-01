import { CHANNEL, ChannelSchema } from "../../src/config";

test("channel.json is valid", () => {
  expect(ChannelSchema.parse(CHANNEL)).toEqual(CHANNEL);
});

test("bad channel configs are rejected", () => {
  const bad = (patch: object) => ChannelSchema.safeParse({ ...CHANNEL, ...patch }).success;
  expect(bad({ id: "Has Spaces" })).toBe(false);
  expect(bad({ slots: ["19:00", "07:00"] })).toBe(false);
  expect(bad({ slots: ["25:00"] })).toBe(false);
  expect(bad({ youtubeHandle: "NoAt" })).toBe(false);
  expect(bad({ secrets: { ...CHANNEL.secrets, youtube: "yt-token" } })).toBe(false);
});
