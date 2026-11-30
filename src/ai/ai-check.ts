import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { Page } from '@playwright/test';
import { z } from 'zod';

const Verdict = z.object({
  pass: z.boolean(),
  reason: z.string(),
});

export type AiVerdict = z.infer<typeof Verdict>;

/** True when an API key is configured, so AI tests can `test.skip` otherwise. */
export const aiEnabled = !!process.env.ANTHROPIC_API_KEY;

/**
 * Ask Claude whether the current page matches a plain-English statement.
 * It looks at a screenshot plus the accessibility tree, so it catches both visual and structural issues.
 *
 * Example:
 *   const verdict = await aiCheck(page, 'The list shows 3 todos and none are completed');
 *   expect(verdict.pass, verdict.reason).toBe(true);
 */
export async function aiCheck(page: Page, statement: string): Promise<AiVerdict> {
  const client = new Anthropic();
  const screenshot = (await page.screenshot()).toString('base64');
  const ariaTree = await page.locator('body').ariaSnapshot();

  const response = await client.beta.messages.parse({
    model: process.env.AI_MODEL ?? 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'medium', format: betaZodOutputFormat(Verdict) },
    // If the model declines, the API retries on a fallback model in the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system:
      'You are a strict QA reviewer. Decide if the statement is true for the web page shown. ' +
      'Answer pass=false when unsure, and give a one-sentence reason.',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/png', data: screenshot } },
          { type: 'text', text: `Accessibility tree:\n${ariaTree}` },
          { type: 'text', text: `Statement: ${statement}` },
        ],
      },
    ],
  });

  if (!response.parsed_output) {
    return {
      pass: false,
      reason: `No verdict from the model (stop_reason: ${response.stop_reason})`,
    };
  }
  return response.parsed_output;
}
