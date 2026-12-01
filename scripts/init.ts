/**
 * Turns a fresh copy of channel-template into one channel:
 *   npm run init -- --id dimaag-lock --name "Dimaag Lock" --handle @DimaagLock --language hi \
 *     --style neon-arcade --start 2026-12-20 --slots 07:00,19:00 [--meta] [--pinterest] [--category 20]
 * Writes channel.json, src/style.ts, versions.json (style repo), package.json name and the README title.
 */
import fs from "node:fs";
import { channelFor, STYLES, styleFile } from "../src/init";
import { todayIST } from "../src/schedule";

const args = process.argv.slice(2);
const arg = (k: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const need = (k: string) => { const v = arg(k); if (!v) throw new Error(`--${k} is required`); return v; };

const ch = channelFor({
  id: need("id"), name: need("name"), handle: need("handle"), language: need("language"), style: need("style"),
  start: need("start"), slots: need("slots").split(","), category: arg("category"),
  meta: args.includes("--meta"), pinterest: args.includes("--pinterest"),
  maxSeconds: arg("max-seconds") ? Number(arg("max-seconds")) : undefined, today: todayIST(),
});
const json = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const write = (f: string, s: string) => { fs.writeFileSync(f, s); console.log(`wrote ${f}`); };

write("channel.json", JSON.stringify({ $comment: json("channel.json").$comment, ...ch }, null, 2) + "\n");
write("src/style.ts", styleFile(ch.style));
const v = json("versions.json");
if (v.style.repo !== STYLES[ch.style]!.repo) console.log(`! set versions.json style.ref to a ${STYLES[ch.style]!.repo} SHA`);
write("versions.json", JSON.stringify({ ...v, style: { ...v.style, repo: STYLES[ch.style]!.repo } }, null, 2) + "\n");
write("package.json", JSON.stringify({ ...json("package.json"), name: `channel-${ch.id}`, description: `${ch.name} (${ch.youtubeHandle})` }, null, 2) + "\n");
const readme = fs.readFileSync("README.md", "utf8").split("\n");
readme[0] = `# channel-${ch.id}`;
write("README.md", readme.join("\n"));
console.log(`\nNext: add content/posts/0001.json…, org secret ${ch.secrets.youtube}${ch.platforms.meta ? ` and ${ch.secrets.meta}_*` : ""}, and a registry.json entry in ecosystem-hub (status: shadow).`);
