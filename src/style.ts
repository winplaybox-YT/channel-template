/**
 * The one file that binds this channel to its style package (channel.json "style"). `npm run init` writes it.
 * Exports the composition, its props schema, its demo props and its duration in frames.
 */
import { OddOrbitComposition, OddOrbitSchema, ODD_ORBIT_DEMO, oddOrbitDuration } from "@winplaybox/style-neon-arcade";

export const Component = OddOrbitComposition;
export const Schema = OddOrbitSchema;
export const DEMO = ODD_ORBIT_DEMO;
export const durationOf = (props: unknown) => oddOrbitDuration(Schema.parse(props));
