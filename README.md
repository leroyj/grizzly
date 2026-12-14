# Angry Grizzly

![screenshot](https://github.com/leroyj/grizzly/blob/main/src/assets/screenshot.png?raw=true)

## Demo

You can play the game by visiting the [demo website](https://grizzly.djoo.org/)!

## Development

Requirements: Node `>=22.12` (see `.nvmrc`) and Yarn 1.x.

```bash
yarn install          # install dependencies (lockfile is committed)
yarn dev              # dev server on http://localhost:5173
yarn typecheck        # TypeScript, no emit
yarn lint             # ESLint
yarn format:check     # Prettier check (yarn format to rewrite)
yarn test:unit        # Vitest unit tests
yarn test             # starts Vite, runs Cucumber/Selenium (headless Chrome)
yarn build            # type-check + production bundle in dist/
```

`yarn test` uses Selenium Manager, so no chromedriver install is needed. Set
`HEADED=1` to watch the browser.

Every push and pull request to `main` runs the same checks in the
[`ci.yml`](.github/workflows/ci.yml) workflow (typecheck, lint, format, unit
tests, build, E2E).

Deployment security (AWS OIDC role, HTTPS, security headers) is documented in
[`docs/deployment-security.md`](docs/deployment-security.md).

## Architecture

- `Apps.ts` — validates the bundled levels and boots a `GameSession`.
- `GameSession.ts` — owns level progression, score, keyboard, and audio;
  handles the `nextLevel` event.
- `gameEnvironment.ts` — owns the single canvas and 2D context, the 40 fps
  loop, collision detection, and level completion.
- `GameObject.ts` — abstract entity (`kind`, position, `update`, `draw`).
- `Characters.ts` — `Character` (sprite animation + behaviors) and
  `Projectile` (ballistic motion).
- `MoveBehavior.ts` / `ThrowBehavior.ts` — typed registries of behaviors
  referenced by name in level JSON.
- `LevelSchema.ts` — validates levels (required fields, behavior allowlists,
  site-relative asset paths) before use.
- `AudioManager.ts` — looped music and one-shot sounds.
- `ballistics.ts` / `collision.ts` / `formatting.ts` — pure functions covered
  by unit tests.
- `config.ts` / `logger.ts` — shared constants and leveled logging.

Unit tests cover level validation, ballistics, collision, move behaviors, and
score formatting (`yarn test:unit`). The Cucumber/Selenium suite is a smoke
test for the served homepage.

## Intent

This game is a fan art inspired by the animation serie Grizzy and the Lemmings from the talented french [Studio Hari](https://www.studiohari.com/).

This game follows three objectives:

- (re)learn to code
- my daughter (almost 6yo) to discover video game
- have fun

I will be happy if you enjoy it too.
