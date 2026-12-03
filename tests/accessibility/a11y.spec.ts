import { test, expect } from '@fixtures';

test.describe('Accessibility', { tag: '@a11y' }, () => {
  test('has no critical accessibility violations', async ({ todoPage, axe }, testInfo) => {
    await todoPage.addTodos('Accessible todo');

    const results = await axe.analyze();

    // Full report is attached to the HTML / Allure report for review.
    await testInfo.attach('axe-results', {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    });

    // The public demo app has known minor/serious issues (e.g. colour contrast), so we gate on
    // critical ones here. For your own app, aim for: expect(results.violations).toEqual([]);
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical).toEqual([]);
  });
});
