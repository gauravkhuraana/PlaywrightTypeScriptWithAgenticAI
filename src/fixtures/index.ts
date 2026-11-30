import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { TodoPage } from '@pages/todo-page';

/**
 * Custom fixtures - the single place tests import `test` and `expect` from:
 *   import { test, expect } from '@fixtures';
 *
 * Add a new page object here once, then just ask for it by name in any test.
 */
type Fixtures = {
  todoPage: TodoPage;
  /** Accessibility scanner, pre-configured for WCAG 2.2 A/AA rules. */
  axe: AxeBuilder;
};

export const test = base.extend<Fixtures>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },

  axe: async ({ page }, use) => {
    await use(new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']));
  },
});

export { expect };
