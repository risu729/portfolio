# Agent instructions

A static page served by the Cloudflare Worker `portfolio` at `takuk.me`. The
files in `public/` are served as they are. There is no framework or bundler. A
portfolio will replace the page later, so choose a framework then and keep this
version small.

## Page

- Show the name `risu729` and exactly two links, X and GitHub
  (risu, 2026-12-24).
- `public/risu.png` is risu's GitHub avatar with the white background and the
  shadow removed. `public/icon.png` is the same picture at 64 x 64 pixels.
- Keep `https://takuk.me/risu.png` working. The Cloudflare Access login page and
  the Gateway block page load it as their logo
  ([infra](https://github.com/risu729/infra/blob/main/docs/zone-common-settings.md)).
- Keep the icon and every picture made from it out of the MIT License
  (risu, 2026-12-24). List each file in [README.md](README.md#license) and
  [LICENSE](LICENSE).
- `public/hop.js` holds the movement without any drawing, so that
  `test/hop.test.ts` can run it. `public/main.js` draws it on the canvas.
- With `prefers-reduced-motion`, the squirrels sit still.
- `public/_headers` allows no inline script or style and no other origin except
  the Web Analytics script that Cloudflare adds.

## Hosting

- `cloudflare.config.ts` attaches the Worker to the route `takuk.me/*`. The apex
  DNS record, the `www` redirect and the redirect from `risunosu.com` belong to
  [infra](https://github.com/risu729/infra). Do not turn the route into a Custom
  Domain, which would replace that DNS record.
- Never change routes of other `takuk.me` hosts. The deployment token could,
  because its Workers Routes grant covers the zone.
- A push to `main` deploys after `CI Check` passes
  ([ci.yml](.github/workflows/ci.yml)). `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` are in the `production` environment.

## Changes

- Write everything on GitHub in English.
- Run `mise run ci` before pushing. Look at the page in a browser at a phone and
  a desktop size after changing it.
- One scope per pull request, with a Conventional Commits title. A reviewer that
  did not write the change reviews every pull request that changes code or
  configuration. Merge by squash once `CI Check` and CodeQL pass.
- Do not set a configuration option to the value its tool already uses.
- Shared rules are in the [handbook](https://github.com/risu729/handbook).
