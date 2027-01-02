# channel-template

Template for every Winplaybox channel repo. Every channel repo has the same files, workflows and checks; only
`channel.json`, `src/style.ts` and `content/posts/` differ. Rendered with the private `video-core` engine and one
`style-*` package, at the refs pinned in `versions.json`.

## New channel

1. Create the repo from this template ("Use this template", or super admin **Add channel**): `channel-<id>`, public.
2. `npm ci && npm run init -- --id <id> --name "<Name>" --handle @<Handle> --language hi --style neon-arcade --start <YYYY-MM-DD> --slots 07:00,19:00 [--meta] [--pinterest]`
3. Add posts as `content/posts/0001.json`, `0002.json`, …
4. Add the org secret named in `channel.json` (`secrets.youtube`, and `secrets.meta` only with `--meta`).
5. Add the channel to `registry.json` in [ecosystem-hub](https://github.com/winplaybox-YT/ecosystem-hub) with status `shadow`.

Creator Studio's super-admin **Add channel** automates steps 1, 2, and 5; posts and org secrets still need to be added.

It starts **dry**: it renders and checks every due slot but uploads nothing. It goes live only after the gates in
ecosystem-hub pass (voice, 7-day dry run, shared ledger, upload and switch).

## Files

| File | What |
|---|---|
| `channel.json` | Name, handle, language, style, start date, IST slots, platforms, secret names |
| `src/style.ts` | Binds the channel to its style package (written by `npm run init`) |
| `content/posts/NNNN.json` | Post n: `title`, `description`, `tags`, `caption`, `voice` lines, style `props` |
| `src/schedule.ts` | Post n ↔ date + slot, publish time, due window |
| `src/content.ts` | Loads a post (fails closed when missing or invalid) and computes the buffer |
| `src/qa.ts` | Pre-publish checks: YouTube metadata limits, codec, 1080x1920, duration |
| `docs/GROWTH.md` | How to pick topics, write hooks and read the numbers |
| `src/growth.ts` | Tips from that guide for written posts (`npm run growth`), never blocking |

A post file:

```json
{ "n": 1, "title": "Find the odd one 👀 Puzzle #1 #shorts", "description": "…", "tags": ["puzzle"],
  "caption": "…", "voice": [], "props": { } }
```

## Workflows

| Workflow | When | Secrets | What |
|---|---|---|---|
| `ci.yml` | PR, push | none | Lint, config/schedule/content/init tests |
| `init.yml` | manual (`workflow_dispatch`) | none | Validates inputs and initializes a channel on `init/<id>` |
| `verify.yml` | daily, manual | `WINPLAYBOX_PRIVATE_TOKEN` | Typecheck, all tests, buffer check (`vars.BUFFER_MIN_DAYS`, default 3) |
| `publish.yml` | hourly, manual | `WINPLAYBOX_PRIVATE_TOKEN` | Renders + QAs the slots due in 30-90 min. Fails unless `PUBLISH_MODE=dry` |

Logs are public: the private-code steps print only pass/fail. Reproduce failures locally.

## Local

```sh
npm ci && npm run private   # packs ../video-core and ../style-<name>
npm run check               # typecheck, lint, tests
npm run buffer              # {"lastWritten":…,"coveredThrough":…,"daysAhead":…}
npm run growth              # tips on hooks, titles and hashtags
npx tsx scripts/post.ts --n 1
```
