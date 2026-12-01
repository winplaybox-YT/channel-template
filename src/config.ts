/** channel.json, validated. Every other file reads the channel from here. */
import { z } from "zod";
import raw from "../channel.json";

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const SECRET = /^[A-Z][A-Z0-9_]*$/;

export const ChannelSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1),
  youtubeHandle: z.string().regex(/^@[A-Za-z0-9._-]+$/),
  language: z.string().regex(/^[a-z]{2,3}$/),
  categoryId: z.string().regex(/^\d+$/),
  style: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slots: z.array(z.string().regex(HHMM)).min(1).refine((s) => s.every((x, i) => i === 0 || s[i - 1]! < x), "slots must be in time order"),
  maxSeconds: z.number().positive().max(180),
  platforms: z.object({ youtube: z.boolean(), meta: z.boolean(), pinterest: z.boolean() }),
  secrets: z.object({ youtube: z.string().regex(SECRET), meta: z.string().regex(SECRET), pinterest: z.string().regex(SECRET) }),
});
export type Channel = z.infer<typeof ChannelSchema>;

export const CHANNEL: Channel = ChannelSchema.parse(raw);
