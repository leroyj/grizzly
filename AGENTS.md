# AGENTS.md

Guidance for coding agents working on **Angry Grizzly**.

## Project

A fan-art browser game built with vanilla TypeScript and the Canvas 2D API.
Vite handles development and the production build. There are **no runtime npm
dependencies**: everything in `dependencies` stays empty, and dev tooling lives
in `devDependencies`.

## Commands

| Command                             | Purpose                                                            |
| ----------------------------------- | ------------------------------------------------------------------ |
| `yarn dev`                          | Dev server on <http://localhost:5173>                              |
| `yarn typecheck`                    | TypeScript, no emit                                                |
| `yarn lint`                         | ESLint (`src`)                                                     |
| `yarn format:check` / `yarn format` | Prettier check / rewrite                                           |
| `yarn test:unit`                    | Vitest unit tests                                                  |
| `yarn test`                         | Starts Vite and runs the Cucumber/Selenium suite (headless Chrome) |
| `yarn build`                        | Typecheck + production bundle in `dist/`                           |

`yarn test` uses Selenium Manager; no chromedriver install is needed. Set
`HEADED=1` to watch the browser.

In development, append `?level=N` (1-based) to preview a level, e.g.
`http://localhost:5173/?level=3` opens Level 3. The same query parameter works
on the deployed site. Add `?console=true` to show the level tuning console.

## Code map

- `src/scripts/Apps.ts` — validates the bundled levels and boots a `GameSession`.
- `src/scripts/GameSession.ts` — level progression, score, lives, keyboard, audio.
- `src/scripts/gameEnvironment.ts` — single canvas, 40 fps loop, collisions,
  level completion/failure.
- `src/scripts/GameObject.ts` — abstract entity (`kind`, position, update, draw).
- `src/scripts/Characters.ts` — `Character` (sprite + behaviors) and `Projectile`.
- `src/scripts/MoveBehavior.ts` / `ThrowBehavior.ts` — typed registries keyed by
  the names used in level JSON.
- `src/scripts/LevelSchema.ts` — validates levels before use.
- `src/scripts/AudioManager.ts` — looped music, one-shots, synthesized SFX.
- `src/scripts/GameOverSplash.ts` — in-canvas game-over splash and restart.
- `src/scripts/ballistics.ts` / `collision.ts` / `formatting.ts` / `tutorial.ts` — pure helpers.
- `src/scripts/config.ts` / `logger.ts` — constants and leveled logging.
- `src/scripts/Keyboarder.ts` / `TouchControls.ts` — keyboard state and on-screen controls.
- `src/levels/*.json` — level data; `features/` — E2E; `docs/` — deployment notes.

## Conventions

- TypeScript is `strict`; do not introduce `any` or `@ts-ignore`.
- Never call `console.*` outside `src/scripts/logger.ts`; use `logger`.
- Game code must not create its own canvas. `GameEnvironment` owns the only
  canvas and passes the 2D context to `draw(context)`.
- New behaviors must be registered in the corresponding `Map` **and** covered
  by `LevelSchema` validation.
- Keep level asset paths site-relative (`/foo.png`); `LevelSchema` rejects
  anything else.
- Put testable math in a pure module and add a Vitest case. Behaviour changes
  also need a gameplay check.
- Prettier (single quotes, 100 cols) and ESLint are enforced by CI.

## Visual Verification Workflow

Whenever you modify frontend UI, CSS, or layout files:

1. Ensure the dev server is running (start it in the background if needed).
2. Use Playwright (`browser_navigate`) to open the affected route (e.g., `http://localhost:5173`).
3. Capture a screenshot (`browser_take_screenshot`) and inspect the DOM (`browser_snapshot`).
4. Check for layout overlap, broken styling, console errors, or cut-off elements.
5. Fix any visual defects and re-screenshot until the UI matches expectations.

The Playwright MCP server is configured as `playwright`; its tools are
`tools.playwright.browser_*`. Check `browser_console_messages` at `error` level
after every UI change, and verify the game still reaches the playable state
(the canvas exposes `data-level`, `data-ready`, and `data-gameover` for assertions).

## Before committing

Run, in order:

```bash
yarn typecheck
yarn lint
yarn format:check
yarn test:unit
yarn build
```

For gameplay changes also run `yarn test` (or the Playwright equivalents) and
confirm level transitions. Do not commit generated output (`dist/`,
`test-output/`) or secrets.
