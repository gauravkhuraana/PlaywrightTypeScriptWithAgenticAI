/**
 * Test data, one block per environment.
 * Pick the environment with TEST_ENV=dev|staging|prod (default: dev).
 * Never put real passwords here - read secrets from environment variables instead.
 */
const environments = {
  dev: {
    todos: ['Buy milk', 'Write a Playwright test', 'Review the pull request'],
    newPost: { title: 'Hello from Playwright', body: 'Created by an API test', userId: 1 },
  },
  staging: {
    todos: ['Staging todo 1', 'Staging todo 2', 'Staging todo 3'],
    newPost: { title: 'Staging post', body: 'Created by an API test', userId: 1 },
  },
  prod: {
    todos: ['Prod smoke todo'],
    newPost: { title: 'Prod smoke post', body: 'Created by an API test', userId: 1 },
  },
};

type Env = keyof typeof environments;

const env = (process.env.TEST_ENV ?? 'dev') as Env;

export const testData = environments[env] ?? environments.dev;
