import { beforeEach, describe, expect, it, vi } from 'vitest';
import { answer, callFor, calls, resetPrompts } from '../helpers/prompts.js';
import { runQuestionFlow, type QuestionFlowOptions } from '../../src/questions/index.js';
import { loadPreset, PRESET_NAMES } from '../../src/utils/presets.js';
import { parseSiteforgeConfig } from '../../src/utils/config-schema.js';
import { SITEFORGE_VERSION } from '../../src/version.js';
import { makeBrainstorm } from '../helpers/brainstorm.js';

vi.mock('@inquirer/prompts', () => import('../helpers/prompts.js').then((m) => m.fakePrompts));

const now = new Date('2026-10-29T09:00:00.000Z');

function flow(overrides: Partial<QuestionFlowOptions> = {}): Parameters<typeof runQuestionFlow>[0] {
  return {
    projectName: 'demo-site',
    brainstorm: null,
    preset: null,
    skipPrompts: false,
    timeZone: 'America/New_York',
    now,
    ...overrides,
  };
}

beforeEach(() => {
  resetPrompts();
});

describe('runQuestionFlow with skipPrompts (--yes)', () => {
  it('asks nothing and returns a schema-valid config', async () => {
    const config = await runQuestionFlow(flow({ skipPrompts: true, projectName: undefined }));

    expect(calls).toEqual([]);
    expect(parseSiteforgeConfig(config).success).toBe(true);
    expect(config).toMatchObject({
      version: SITEFORGE_VERSION,
      createdAt: now.toISOString(),
      projectName: 'my-site',
      productType: 'saas',
      regional: { region: 'US', currency: 'USD' },
      payment: { enabled: true, provider: 'stripe' },
      deployment: { target: 'vercel' },
    });
    expect(config.brainstorm).toBeUndefined();
  });

  it('applies regional < preset < brainstorm', async () => {
    const config = await runQuestionFlow(
      flow({ skipPrompts: true, preset: loadPreset('saas-az'), brainstorm: makeBrainstorm() })
    );

    expect(config.regional.region).toBe('AZ'); // preset beats the US timezone
    expect(config.email.provider).toBe('mailcow'); // preset value the brainstorm leaves alone
    expect(config.payment.provider).toBe('stripe'); // brainstorm beats the preset
    expect(config.design).toMatchObject({ style: 'neo-brutalist', shadow: 'hard', typography: 'mono' });
    expect(config.brainstorm?.productName).toBe('Invoicely');
  });
});

describe('interactive flow', () => {
  const scenarios: Array<[string, Partial<QuestionFlowOptions>]> = [
    ['no preset', {}],
    ...PRESET_NAMES.map((name): [string, Partial<QuestionFlowOptions>] => [
      `preset ${name}`,
      { preset: loadPreset(name) },
    ]),
    ['brainstorm', { brainstorm: makeBrainstorm() }],
    ['brainstorm + Baku timezone', { brainstorm: makeBrainstorm(), timeZone: 'Asia/Baku' }],
  ];

  it.each(scenarios)('pressing Enter everywhere equals --yes (%s)', async (_name, options) => {
    const interactive = await runQuestionFlow(flow(options));
    expect(calls.length).toBeGreaterThan(30);

    resetPrompts();
    const skipped = await runQuestionFlow(flow({ ...options, skipPrompts: true }));

    expect(interactive).toEqual(skipped);
  });

  it('follows the product type answer in later defaults', async () => {
    answer([/kind of site/, 'blog']);

    const config = await runQuestionFlow(flow());

    expect(callFor(/Content source/)?.config.default).toBe('mdx');
    expect(callFor(/Accept payments/)?.config.default).toBe(false);
    expect(config.sections).toContain('blog-preview');
  });

  it('re-derives payment and legal defaults from the chosen region', async () => {
    answer([/Target region/, 'TR']);

    const config = await runQuestionFlow(flow());

    expect(callFor(/Payment provider/)?.config.default).toBe('iyzico');
    expect(config.payment.provider).toBe('iyzico');
    expect(config.seo.legalPages).toContain('kvkk');
    expect(config.email.provider).toBe('mailcow');
  });

  it('drops the refund policy default when payments are declined', async () => {
    answer([/Accept payments/, false]);

    const config = await runQuestionFlow(flow());

    expect(config.payment.enabled).toBe(false);
    expect(config.seo.legalPages).not.toContain('refund');
  });

  it('throws when the summary is not confirmed', async () => {
    answer([/Proceed/, false]);

    await expect(runQuestionFlow(flow())).rejects.toThrow('Setup cancelled by user');
  });
});
