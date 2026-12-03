# Instructions for AI coding agents

This file is read by AI coding assistants (GitHub Copilot, Claude Code, Cursor, Codex, ...).
Follow it when you write or change tests in this repository.

## Project in one paragraph

Playwright + TypeScript end-to-end test framework. Tests live in `tests/`, page objects in
`src/pages/`, shared fixtures in `src/fixtures/index.ts`, test data in `src/data/test-data.ts`.
Settings (base URLs, browsers, reporters) are in `playwright.config.ts`.

## Commands

- `npm test` - run all tests
- `npx playwright test tests/ui/todo.spec.ts --project=chromium` - run one file in one browser
- `npm run check` - format check + lint + type check (must pass before you finish)

## How to write tests here

1. Import from the fixtures, not from `@playwright/test`:
   `import { test, expect } from '@fixtures';`
   (API-only tests may import from `@playwright/test` directly.)
2. Use user-facing locators, in this order: `getByRole`, `getByLabel`, `getByPlaceholder`,
   `getByText`, `getByTestId`. Avoid CSS/XPath selectors.
3. Use web-first assertions that wait automatically: `await expect(locator).toBeVisible()`,
   `toHaveText`, `toHaveCount`, `toMatchAriaSnapshot`. Never use `page.waitForTimeout`.
4. One behaviour per test. Name tests after what the user does: `'completes a todo'`.
5. Tag tests with the `tag` option: `test('name', { tag: '@smoke' }, async (...) => {})`.
6. Group related actions with `await test.step('...', async () => {})` so reports read well.
7. For a new page: add a class in `src/pages/` (locators + actions, no assertions) and register it
   as a fixture in `src/fixtures/index.ts`.
8. For API tests use the built-in `request` fixture; base URL comes from the `api` project.
9. Never hard-code secrets. Read them from `process.env` (see `.env.example`).

## Playwright test agents

This repo ships Playwright's built-in agents (`.claude/agents/`, `.github/agents/`) and the
`playwright-test` MCP server (`.mcp.json`, `.vscode/mcp.json`):

- **planner** explores the app (starting from `tests/seed.spec.ts`) and writes a plan to `specs/`.
- **generator** turns a plan in `specs/` into tests in `tests/`.
- **healer** runs failing tests, finds the cause and fixes them.

Generated tests must still follow the rules above.
