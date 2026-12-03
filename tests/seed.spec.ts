import { test, expect } from '@fixtures';

/**
 * Seed test for the Playwright AI agents (planner / generator / healer).
 * Agents run this first to get a ready-to-use page, then build new tests from it.
 * Keep it short: just bring the app to its starting state.
 */
test('seed', async ({ todoPage }) => {
  await expect(todoPage.newTodo).toBeVisible();
});
