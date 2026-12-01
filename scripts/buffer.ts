/**
 * Prints how far ahead posts are written, as JSON: npx tsx scripts/buffer.ts [--today YYYY-MM-DD] [--min-days 3].
 * With --min-days it exits 1 when fewer days are written ahead, once the channel starts within that window.
 */
import { buffer } from "../src/content";
import { addDays, START_DATE, todayIST } from "../src/schedule";
import { CHANNEL } from "../src/config";

const args = process.argv.slice(2);
const arg = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const today = arg("today") ?? todayIST();
const b = buffer(today);
process.stdout.write(JSON.stringify({ channel: CHANNEL.id, today, startDate: START_DATE, ...b }) + "\n");
const min = arg("min-days");
if (min !== undefined && START_DATE <= addDays(today, Number(min)) && b.daysAhead < Number(min)) {
  console.error(`✗ only ${b.daysAhead} day(s) written ahead (want ${min}); post ${b.firstMissing} is next to write`);
  process.exitCode = 1;
}
