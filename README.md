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

## Intent

This game is a fan art inspired by the animation serie Grizzy and the Lemmings from the talented french [Studio Hari](https://www.studiohari.com/).

This game follows three objectives:

- (re)learn to code
- my daughter (almost 6yo) to discover video game
- have fun

I will be happy if you enjoy it too.
