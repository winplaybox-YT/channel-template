/** Pure part of `npm run init`: the files a new channel repo gets. scripts/init.ts writes them. */
import { ChannelSchema, type Channel } from "./config";

/** Style packages a channel can use. Add a style here when its style-* repo exists. */
export const STYLES: Record<string, { repo: string; pkg: string; binding: string }> = {
  "neon-arcade": {
    repo: "winplaybox-YT/style-neon-arcade",
    pkg: "@winplaybox/style-neon-arcade",
    binding: `import { OddOrbitComposition, OddOrbitSchema, ODD_ORBIT_DEMO, oddOrbitDuration } from "@winplaybox/style-neon-arcade";

export const Component = OddOrbitComposition;
export const Schema = OddOrbitSchema;
export const DEMO = ODD_ORBIT_DEMO;
export const durationOf = (props: unknown) => oddOrbitDuration(Schema.parse(props));
`,
  },
};

export interface InitOptions {
  id: string; name: string; handle: string; language: string; category?: string | undefined; style: string;
  start: string; slots: string[]; meta?: boolean; pinterest?: boolean; maxSeconds?: number | undefined; today: string;
}

/** "kaali-peeli-chase" -> "KAALI_PEELI_CHASE" */
export const secretSuffix = (id: string) => id.toUpperCase().replace(/-/g, "_");

export function channelFor(o: InitOptions): Channel {
  if (!STYLES[o.style]) throw new Error(`style "${o.style}" has no style repo yet; available: ${Object.keys(STYLES).join(", ")}`);
  if (o.start <= o.today) throw new Error(`start ${o.start} must be after today (${o.today}): post 1 must not be in the past`);
  const s = secretSuffix(o.id);
  return ChannelSchema.parse({
    id: o.id, name: o.name, youtubeHandle: o.handle, language: o.language, categoryId: o.category ?? "22",
    style: o.style, startDate: o.start, slots: o.slots, maxSeconds: o.maxSeconds ?? 60,
    platforms: { youtube: true, meta: !!o.meta, pinterest: !!o.pinterest },
    secrets: { youtube: `YT_TOKEN_${s}`, meta: `META_${s}`, pinterest: `PINTEREST_${s}` },
  });
}

const STYLE_HEADER = `/**
 * The one file that binds this channel to its style package (channel.json "style"). \`npm run init\` writes it.
 * Exports the composition, its props schema, its demo props and its duration in frames.
 */
`;

export function styleFile(style: string): string {
  return STYLE_HEADER + STYLES[style]!.binding;
}
