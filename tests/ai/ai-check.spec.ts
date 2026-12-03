import { test, expect } from '@fixtures';
import { aiCheck, aiEnabled } from '@ai/ai-check';

// AI-powered checks: describe what you expect in plain English.
// Useful for things that are hard to assert with selectors (layout, wording, overall state).
// Skipped automatically when ANTHROPIC_API_KEY is not set.
test.describe('AI checks', { tag: '@ai' }, () => {
  test.skip(!aiEnabled, 'Set ANTHROPIC_API_KEY to run AI checks');

  test('page looks right after adding todos', async ({ todoPage }) => {
    await todoPage.addTodos('Buy milk', 'Call mom');
    await todoPage.complete('Buy milk');

    const verdict = await aiCheck(
      todoPage.page,
      'The todo list shows two items, "Buy milk" is marked as completed and "Call mom" is not'
    );

    expect(verdict.pass, verdict.reason).toBe(true);
  });
});
