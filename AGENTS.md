# Notes for AI agents

- Public repo: never commit private code, tokens or `node_modules`/`public/` from the private packages.
- The channel is defined only by `channel.json` (+ `src/style.ts`) and its posts in `content/posts/NNNN.json`.
- Never change a post that is already published (its date is `dateOfPost(n)`); add new posts at the end.
- Workflows that use secrets run only on `schedule`/`workflow_dispatch` (ecosystem-hub audit).
- No upload code until ecosystem-hub moves this channel past `shadow`. Never push to `main`; open a PR.
- Before writing posts read `docs/GROWTH.md`; after writing them run `npm run growth` and fix or explain each tip.
- Checks: `npm ci && npm run private && npm run check`.
- Changes to the template itself go to winplaybox-YT/channel-template, then into channel repos by PR.
