# Using this template for your own project

This repo is a working example that tests a public demo app (TodoMVC) and a public demo API (JSONPlaceholder). Follow these steps to point it at **your** application. It takes about 15 minutes.

## Step 1: Clone and run it once

```bash
git clone https://github.com/gauravkhuraana/PlaywrightTypeScriptWithAgenticAI.git my-tests
cd my-tests
rm -rf .git && git init          # start your own history
npm install
npx playwright install --with-deps
npm test                         # confirm everything works before you change anything
```

## Step 2: Know what to change, keep or delete

### Change these (they describe the demo app)

| File / folder                      | What to do                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `.env.example` → copy to `.env`    | Set `BASE_URL` and `API_BASE_URL` to your app. `.env` is git-ignored.                                                     |
| `playwright.config.ts`             | Update the default `baseURL` values. Remove browsers you don't need from `projects`.                                      |
| `src/pages/todo-page.ts`           | **Delete.** Create page objects for your app's pages, e.g. `login-page.ts`, `cart-page.ts`.                               |
| `src/fixtures/index.ts`            | Replace the `todoPage` fixture with fixtures for your page objects. Keep the `axe` fixture.                               |
| `src/data/test-data.ts`            | Replace the todo/post data with your own test data per environment.                                                       |
| `tests/ui/todo.spec.ts`            | **Delete** once you have your first real UI test.                                                                         |
| `tests/api/posts.spec.ts`          | **Delete** or rewrite for your API. Delete the `api` project in the config if you have no API.                            |
| `tests/seed.spec.ts`               | Keep the file. Change it so it opens your app's starting page (and logs in if needed).                                    |
| `tests/accessibility/a11y.spec.ts` | Keep. Change it to visit your key pages. For your own app, tighten the check to `expect(results.violations).toEqual([])`. |
| `tests/ai/ai-check.spec.ts`        | Rewrite the statement for your app, or delete it if you won't use AI checks.                                              |
| `README.md`                        | Rewrite for your project (name, badge URL, app description).                                                              |
| `package.json`                     | Change `name` and `description`.                                                                                          |
| `Dockerfile`                       | Keep the image tag in sync with your `@playwright/test` version.                                                          |

### Keep these as they are

| File / folder                                                         | Why                                                              |
| --------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `tsconfig.json`                                                       | Strict TypeScript and the `@fixtures`, `@pages/*` import aliases |
| `eslint.config.mjs`, `.prettierrc.json`, `.editorconfig`              | Code style and Playwright lint rules                             |
| `.husky/`, `lint-staged` in `package.json`                            | Lint and format staged files on every commit                     |
| `.github/workflows/playwright.yml`                                    | CI. It works as-is once your tests pass locally.                 |
| `AGENTS.md`, `CLAUDE.md`                                              | Rules for AI assistants. Add your app-specific notes at the end. |
| `.claude/agents/`, `.github/agents/`, `.mcp.json`, `.vscode/mcp.json` | Playwright AI agents and their MCP server                        |
| `specs/README.md`                                                     | Folder where the planner agent saves plans                       |

### Optional: delete if you don't need them

| You don't use…            | Delete                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| AI assertions (`aiCheck`) | `src/ai/`, `tests/ai/`, the `@ai` alias in `tsconfig.json`, the `test:ai` script, and `@anthropic-ai/sdk` + `zod` from `package.json` |
| Claude Code               | `.claude/`, `.mcp.json`, `CLAUDE.md`                                                                                                  |
| VS Code / GitHub Copilot  | `.github/agents/`, `.vscode/mcp.json`, `.github/workflows/copilot-setup-steps.yml`                                                    |
| Allure reports            | `['allure-playwright']` in `playwright.config.ts`, the `report:allure` script, and `allure` + `allure-playwright` from `package.json` |
| Accessibility testing     | `tests/accessibility/`, the `axe` fixture, and `@axe-core/playwright` from `package.json`                                             |
| Docker                    | `Dockerfile`, `.dockerignore`                                                                                                         |

After deleting dependencies, run `npm install` to update `package-lock.json`.

## Step 3: Add your first page object

```ts
// src/pages/login-page.ts
import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly signIn: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.signIn = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signIn.click();
  }
}
```

Register it in `src/fixtures/index.ts`:

```ts
type Fixtures = { loginPage: LoginPage; axe: AxeBuilder };

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  // ...keep axe
});
```

Use it in a test:

```ts
// tests/ui/login.spec.ts
import { test, expect } from '@fixtures';

test('user can sign in', { tag: '@smoke' }, async ({ loginPage, page }) => {
  await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
```

## Step 4: Let the AI agents do the heavy lifting

1. Update `tests/seed.spec.ts` so it opens your app (and logs in, if needed).
2. Ask the **planner** agent: _"Plan tests for the checkout flow"_. It saves a plan in `specs/`.
3. Review and edit the plan. It's plain Markdown.
4. Ask the **generator** agent: _"Generate tests for specs/checkout.md"_.
5. Run `npm test`. If anything fails, ask the **healer** agent to fix it.
6. Run `npm run check` and review the code before committing, as you would for a teammate's code.

See the [README](../README.md#working-with-ai) for how to open the agents in Claude Code or VS Code.

## Step 5: Handle login once (if your app needs it)

Logging in once and reusing the session makes tests much faster. Add a setup project:

```ts
// tests/auth.setup.ts
import { test as setup } from '@playwright/test';

setup('log in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.TEST_USER!);
  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
```

```ts
// playwright.config.ts → projects
{ name: 'setup', testMatch: /.*\.setup\.ts/ },
{
  name: 'chromium',
  use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
  dependencies: ['setup'],
},
```

`playwright/.auth/` is already git-ignored. More detail: <https://playwright.dev/docs/auth>

## Step 6: Set up CI

1. Push to GitHub. The workflow runs on every push and pull request to `main`.
2. Under **Settings → Secrets and variables → Actions**, add the secrets your tests read (for example `TEST_USER`, `TEST_PASSWORD`, and optionally `ANTHROPIC_API_KEY`). Pass them to the **Run tests** step's `env:` in `.github/workflows/playwright.yml`.
3. Set `BASE_URL` and `API_BASE_URL` in that `env:` block too, or change the defaults in `playwright.config.ts`.

## Checklist

- [ ] `BASE_URL` / `API_BASE_URL` point to your app
- [ ] Demo page object, tests and data removed
- [ ] `tests/seed.spec.ts` opens your app
- [ ] At least one real `@smoke` test passes locally
- [ ] Unused optional parts deleted (AI checks, Allure, Docker, …)
- [ ] `npm run check` passes
- [ ] CI secrets added and the workflow is green
