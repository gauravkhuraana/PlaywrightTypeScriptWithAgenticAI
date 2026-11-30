import { test, expect } from '@fixtures';
import { testData } from '@data/test-data';

test.describe('Todo app', () => {
  test('adds new todos', { tag: '@smoke' }, async ({ todoPage }) => {
    await todoPage.addTodos(...testData.todos);

    await expect(todoPage.items).toHaveText(testData.todos);
    await expect(todoPage.counter).toHaveText(`${testData.todos.length} items left`);
  });

  test('completes a todo', { tag: '@smoke' }, async ({ todoPage }) => {
    await todoPage.addTodos('Walk the dog', 'Feed the cat');

    await todoPage.complete('Walk the dog');

    await expect(todoPage.items.filter({ hasText: 'Walk the dog' })).toHaveClass(/completed/);
    await expect(todoPage.counter).toHaveText('1 item left');
  });

  test('filters active and completed todos', async ({ todoPage }) => {
    await todoPage.addTodos('Active task', 'Done task');
    await todoPage.complete('Done task');

    await test.step('show only active', async () => {
      await todoPage.filter('Active');
      await expect(todoPage.items).toHaveText(['Active task']);
    });

    await test.step('show only completed', async () => {
      await todoPage.filter('Completed');
      await expect(todoPage.items).toHaveText(['Done task']);
    });
  });

  test('clears completed todos', async ({ todoPage }) => {
    await todoPage.addTodos('Keep me', 'Remove me');
    await todoPage.complete('Remove me');

    await todoPage.clearCompleted.click();

    await expect(todoPage.items).toHaveText(['Keep me']);
  });

  test('matches the expected page structure', async ({ todoPage }) => {
    await todoPage.addTodos('Check the structure');

    // ARIA snapshot: a readable, stable alternative to screenshots for structure checks.
    await expect(todoPage.page.getByRole('main')).toMatchAriaSnapshot(`
      - checkbox "Mark all as complete"
      - list:
        - listitem:
          - checkbox "Toggle Todo"
          - text: Check the structure
    `);
  });
});
