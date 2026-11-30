import { test, expect } from '@playwright/test';
import { testData } from '@data/test-data';

// API tests use Playwright's built-in `request` fixture - no extra HTTP library needed.
// The base URL comes from the `api` project in playwright.config.ts.
test.describe('Posts API', { tag: '@api' }, () => {
  test('gets a post by id', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('posts/1');

    await expect(response).toBeOK();
    expect(await response.json()).toMatchObject({ id: 1, userId: 1 });
  });

  test('lists posts', async ({ request }) => {
    const response = await request.get('posts');

    await expect(response).toBeOK();
    const posts = await response.json();
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).toEqual(
      expect.objectContaining({ id: expect.any(Number), title: expect.any(String) })
    );
  });

  test('creates a post', async ({ request }) => {
    const response = await request.post('posts', { data: testData.newPost });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject(testData.newPost);
  });

  test('returns 404 for a missing post', async ({ request }) => {
    const response = await request.get('posts/999999');

    expect(response.status()).toBe(404);
  });
});
