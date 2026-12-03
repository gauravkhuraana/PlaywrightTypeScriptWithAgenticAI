# Symbol definitions

This guide explains where the types, classes, functions and constants in this repository are defined, how they are named, and how they connect. Read it before you add your own page objects, fixtures or helpers.

## Quick reference

| What                | Where                           | Naming                              | Example                          |
| ------------------- | ------------------------------- | ----------------------------------- | -------------------------------- |
| Page object classes | `src/pages/*-page.ts`           | PascalCase class, kebab-case file   | `TodoPage` in `todo-page.ts`     |
| Fixtures            | `src/fixtures/index.ts`         | camelCase                           | `todoPage`, `axe`                |
| Test data           | `src/data/test-data.ts`         | camelCase                           | `testData.todos`                 |
| AI helpers          | `src/ai/ai-check.ts`            | camelCase function, PascalCase type | `aiCheck()`, `AiVerdict`         |
| Types               | Next to the code that uses them | PascalCase                          | `Fixtures`, `AiVerdict`          |
| Locators            | Page object properties          | camelCase noun                      | `newTodo`, `counter`             |
| Actions             | Page object methods             | camelCase verb                      | `addTodos()`, `complete()`       |
| Test files          | `tests/<area>/*.spec.ts`        | kebab-case                          | `tests/ui/todo.spec.ts`          |
| Tags                | `tag` option on a test          | `@lowercase`                        | `@smoke`, `@api`, `@a11y`, `@ai` |

## Where things live

```
src/
├── fixtures/index.ts   → `test` and `expect`: every page object and helper fixture
├── pages/              → page objects: locators + user actions, no assertions
│   └── todo-page.ts
├── data/test-data.ts   → typed test data, one block per environment
└── ai/ai-check.ts      → aiCheck() and its AiVerdict type
tests/
├── seed.spec.ts        → starting point for the Playwright AI agents
├── ui/ api/ accessibility/ ai/
```

There is no separate `types/` folder. Each type sits in the file that uses it, and most are inferred from values (see [Types](#types)). That keeps one source of truth and avoids interfaces drifting from the code.

## Import aliases

Aliases are defined in `tsconfig.json` under `paths`. Playwright resolves them automatically.

| Alias       | Points to               | Use                                                  |
| ----------- | ----------------------- | ---------------------------------------------------- |
| `@fixtures` | `src/fixtures/index.ts` | `import { test, expect } from '@fixtures';`          |
| `@pages/*`  | `src/pages/*`           | `import { TodoPage } from '@pages/todo-page';`       |
| `@data/*`   | `src/data/*`            | `import { testData } from '@data/test-data';`        |
| `@ai/*`     | `src/ai/*`              | `import { aiCheck, aiEnabled } from '@ai/ai-check';` |

Use `import type { ... }` for type-only imports such as `Page` and `Locator`. ESLint enforces this rule (`consistent-type-imports`).

## Page objects

A page object is a plain class. There is no base class to extend.

```ts
// src/pages/todo-page.ts
import type { Locator, Page } from '@playwright/test';

export class TodoPage {
  readonly newTodo: Locator; // locators: readonly properties, named after what they are
  readonly items: Locator;

  constructor(readonly page: Page) {
    // `readonly page` declares and assigns the property in one go
    this.newTodo = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
  }

  async goto() {
    await this.page.goto(''); // relative to baseURL in playwright.config.ts
  }

  async complete(title: string) {
    // actions: async methods, named after what the user does
    await this.items.filter({ hasText: title }).getByRole('checkbox').check();
  }
}
```

The rules:

- **Locators** are `readonly` properties, created once in the constructor with user-facing locators (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId`).
- **Actions** are `async` methods. They don't wait or retry by hand, because Playwright auto-waits.
- **No assertions** in page objects. Tests assert on the exposed locators: `await expect(todoPage.counter).toHaveText('1 item left')`.
- Use **union types** to limit arguments to valid values: `filter(name: 'All' | 'Active' | 'Completed')`.

## Fixtures

All fixtures are defined in one file, `src/fixtures/index.ts`. Its `Fixtures` type lists every custom fixture, and `base.extend<Fixtures>()` implements them:

```ts
type Fixtures = {
  todoPage: TodoPage;
  axe: AxeBuilder;
};

export const test = base.extend<Fixtures>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page); // setup
    await todoPage.goto();
    await use(todoPage); // the test runs here
    // anything after `use` is teardown
  },
});

export { expect };
```

A test asks for a fixture by name, and Playwright creates it only for the tests that use it:

```ts
test('completes a todo', async ({ todoPage }) => { ... });
```

To add a page object: create the class in `src/pages/`, add one line to the `Fixtures` type, and add one entry to `base.extend`.

## Test data

`src/data/test-data.ts` holds a plain object with one block per environment. `TEST_ENV` picks the block.

```ts
const environments = {
  dev: { todos: ['Buy milk', ...], newPost: { title: '...', body: '...', userId: 1 } },
  staging: { ... },
  prod: { ... },
};

type Env = keyof typeof environments; // 'dev' | 'staging' | 'prod'

export const testData = environments[env] ?? environments.dev;
```

There's no `TestData` interface to maintain. TypeScript infers the type from the object, so `testData.todos` is a `string[]` and autocomplete works. Secrets never go here. Read them from `process.env` (see `.env.example`).

## Types

| Pattern                | Example                                    | When to use                                                |
| ---------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| Inferred from a value  | `type Env = keyof typeof environments`     | The data already exists, so let TypeScript derive the type |
| Inferred from a schema | `type AiVerdict = z.infer<typeof Verdict>` | The data is validated at runtime (e.g. an AI response)     |
| Object type alias      | `type Fixtures = { todoPage: TodoPage }`   | Describing a shape with no runtime value                   |
| Union of literals      | `'All' \| 'Active' \| 'Completed'`         | A small fixed set of allowed values                        |
| Playwright types       | `Page`, `Locator`, `APIResponse`           | Imported with `import type` from `@playwright/test`        |

`tsconfig.json` runs in `strict` mode, so every function parameter needs a type. Return types are usually inferred.

## Functions and constants

- **Exported helper functions** use camelCase verbs, e.g. `aiCheck(page, statement)` in `src/ai/ai-check.ts`.
- **Feature flags** are exported `const` booleans computed once, e.g. `aiEnabled = !!process.env.ANTHROPIC_API_KEY`. Tests use them to skip: `test.skip(!aiEnabled, 'Set ANTHROPIC_API_KEY to run AI checks')`.
- **Module constants** are camelCase (`environments`, `isCI`), not UPPER_CASE. There are no enums; union types fill that role.

## Tests

```ts
import { test, expect } from '@fixtures';

test.describe('Todo app', () => {
  test('completes a todo', { tag: '@smoke' }, async ({ todoPage }) => {
    await todoPage.addTodos('Walk the dog');
    await todoPage.complete('Walk the dog');
    await expect(todoPage.counter).toHaveText('0 items left');
  });
});
```

- Name tests after the user behaviour (`'completes a todo'`), with no "should" prefix.
- Tags go in the `tag` option, not in the title.
- Use `test.step('...', async () => { ... })` to label phases in the report.
- API tests use the built-in `request` fixture and can import from `@playwright/test` directly.

## Configuration symbols

| Symbol                                                        | Defined in                                          | Purpose                                                     |
| ------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| `projects` (`chromium`, `firefox`, `webkit`, `mobile`, `api`) | `playwright.config.ts`                              | Which browsers and suites run                               |
| `baseURL`                                                     | `playwright.config.ts` (`BASE_URL`, `API_BASE_URL`) | Relative URLs in `page.goto('')` and `request.get('posts')` |
| `testIdAttribute`                                             | `playwright.config.ts`                              | Attribute used by `getByTestId` (`data-testid`)             |
| Environment variables                                         | `.env.example`                                      | All supported settings, loaded from `.env`                  |

See also: [AGENTS.md](../AGENTS.md) for the coding rules AI assistants follow, and [USING-THIS-TEMPLATE.md](USING-THIS-TEMPLATE.md) for adapting the framework to your app.
