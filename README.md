# Playwright + TypeScript + Agentic AI

A simple, modern test automation framework built on **Playwright 1.65** and **TypeScript 6**. AI agents can plan, write and fix tests in it.

[![Playwright Tests](https://github.com/gauravkhuraana/PlaywrightTypeScriptWithAgenticAI/actions/workflows/playwright.yml/badge.svg)](https://github.com/gauravkhuraana/PlaywrightTypeScriptWithAgenticAI/actions/workflows/playwright.yml)

> **Cloning this to test your own app?** Read **[docs/USING-THIS-TEMPLATE.md](docs/USING-THIS-TEMPLATE.md)**. It lists which files to keep, change or delete.

## What you get

| Area                | How                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------- |
| UI tests            | Page Object Model + custom fixtures, user-facing locators, web-first assertions          |
| API tests           | Playwright's built-in `request` fixture (no extra HTTP library)                          |
| Accessibility       | `@axe-core/playwright`, available as an `axe` fixture                                    |
| Structure checks    | ARIA snapshots (`toMatchAriaSnapshot`)                                                   |
| **AI test agents**  | Playwright's **planner / generator / healer** agents for Claude Code and VS Code Copilot |
| **AI assertions**   | `aiCheck(page, 'plain English statement')` uses Claude (optional)                        |
| **AI coding rules** | `AGENTS.md` keeps generated code consistent with the framework's conventions             |
| Browsers            | Chromium, Firefox, WebKit, mobile emulation                                              |
| Reports             | Playwright HTML report + Allure 3 (no Java needed)                                       |
| Quality             | ESLint 10 (flat config), Prettier, strict TypeScript, Husky pre-commit                   |
| CI                  | GitHub Actions: one job per browser, reports uploaded as artifacts                       |

## Quick start

Requires **Node.js 22.22+** (or 24+).

```bash
npm install
npx playwright install --with-deps   # download browsers
npm test                             # run everything
npm run test:ui                      # Playwright UI mode, the best way to explore and debug
npm run report                       # open the last HTML report
```

Common commands:

```bash
npm run test:smoke                   # only tests tagged @smoke
npm run test:api                     # API tests only
npm run test:chromium                # one browser
npx playwright test tests/ui         # one folder
npm run check                        # format + lint + type check
npm run codegen                      # record a test by clicking through the app
npm run report:allure                # build and open the Allure report
```

## Project structure

```
├── tests/
│   ├── seed.spec.ts           # starting point the AI agents use
│   ├── ui/                    # browser tests
│   ├── api/                   # API tests (run in the `api` project, no browser)
│   ├── accessibility/         # axe accessibility scans
│   └── ai/                    # AI-powered checks (skipped without ANTHROPIC_API_KEY)
├── src/
│   ├── fixtures/index.ts      # `test` + `expect` with your page objects. Import from '@fixtures'
│   ├── pages/                 # page objects: locators + actions
│   ├── data/test-data.ts      # test data per environment (TEST_ENV)
│   └── ai/ai-check.ts         # aiCheck() helper
├── specs/                     # test plans written by the planner agent (Markdown)
├── .claude/agents/            # Playwright agents for Claude Code
├── .github/agents/            # Playwright agents for VS Code / GitHub Copilot
├── .mcp.json, .vscode/mcp.json  # Playwright test MCP server for AI tools
├── AGENTS.md                  # coding rules for any AI assistant (CLAUDE.md points here)
├── playwright.config.ts       # base URLs, browsers, reporters, retries
└── .env.example               # all supported environment variables
```

## Writing a test

```ts
import { test, expect } from '@fixtures';

test('completes a todo', { tag: '@smoke' }, async ({ todoPage }) => {
  await todoPage.addTodos('Walk the dog', 'Feed the cat');
  await todoPage.complete('Walk the dog');

  await expect(todoPage.counter).toHaveText('1 item left');
});
```

The `todoPage` fixture creates the page object and opens the app, so the test only describes behaviour. To add a page object, create a class in `src/pages/` and add one entry to `src/fixtures/index.ts`.

For how page objects, fixtures, types and test data are defined and named, see **[docs/SYMBOL_DEFINITIONS.md](docs/SYMBOL_DEFINITIONS.md)**.

## Working with AI

### 1. Playwright test agents (plan → generate → heal)

Playwright ships three AI agents. They drive a real browser through the `playwright-test` MCP server, which is already configured in this repo.

| Agent         | What it does                                                                              |
| ------------- | ----------------------------------------------------------------------------------------- |
| **planner**   | Explores your app (starting from `tests/seed.spec.ts`) and writes a test plan to `specs/` |
| **generator** | Turns a plan into runnable tests in `tests/`, checking each step in the browser           |
| **healer**    | Runs failing tests, inspects the page and fixes broken locators or waits                  |

**Claude Code:** open the repo and ask, for example, _"Use the playwright-test-planner agent to plan tests for adding and editing todos"_. Then ask the generator to implement `specs/<plan>.md`, and the healer to fix any failures.

**VS Code + GitHub Copilot:** open Copilot Chat, pick the `playwright-test-planner`, `-generator` or `-healer` agent from the agent dropdown, and give it the same kind of request.

To refresh the agent files after a Playwright upgrade, run `npm run agents:init`.

### 2. AI assertions with `aiCheck`

Some things are hard to assert with selectors, such as "the layout looks right" or "the error message is helpful". For those, describe the expected state in plain English:

```ts
const verdict = await aiCheck(page, 'The list shows two todos and "Buy milk" is completed');
expect(verdict.pass, verdict.reason).toBe(true);
```

`aiCheck` sends Claude a screenshot and the page's accessibility tree. It returns `pass` plus a one-line reason. Set `ANTHROPIC_API_KEY` to enable it. Tests tagged `@ai` skip themselves when the key is missing and run in Chromium only. Use it alongside normal assertions, not instead of them.

### 3. AI-friendly codebase

`AGENTS.md` describes how tests are written here, including locator order, fixtures, tags and the no-`waitForTimeout` rule. Copilot, Claude Code, Cursor and other assistants read it automatically, so generated code follows the same style.

## Configuration

All settings are optional. Copy `.env.example` to `.env` to override them. Node loads it automatically, so no `dotenv` package is needed.

| Variable            | Default                                | Used for                         |
| ------------------- | -------------------------------------- | -------------------------------- |
| `BASE_URL`          | `https://demo.playwright.dev/todomvc/` | Web app under test               |
| `API_BASE_URL`      | `https://jsonplaceholder.typicode.com` | API under test                   |
| `TEST_ENV`          | `dev`                                  | Which data set in `test-data.ts` |
| `ANTHROPIC_API_KEY` | _(empty: AI checks skipped)_           | `aiCheck`                        |
| `AI_MODEL`          | `claude-opus-5-5`                      | Model used by `aiCheck`          |

## CI/CD and Docker

- `.github/workflows/playwright.yml` runs `npm run check`, then one test job per project (chromium, firefox, webkit, mobile, api). Reports are uploaded as artifacts. Add an `ANTHROPIC_API_KEY` repository secret to run the AI checks in CI. Run it manually with a `grep` input (for example `@smoke`).
- `.github/workflows/copilot-setup-steps.yml` prepares the environment for the GitHub Copilot coding agent.
- Docker: `docker build -t pw-tests . && docker run --rm pw-tests`

## License

MIT
