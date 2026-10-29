import { beforeEach, describe, expect, it, vi } from 'vitest';
import { answer, callFor, calls, resetPrompts } from '../helpers/prompts.js';
import { askProjectName } from '../../src/questions/project-name.js';
import { askProductType } from '../../src/questions/product-type.js';
import { askFramework } from '../../src/questions/framework.js';
import { askDesign } from '../../src/questions/design.js';
import { askSections } from '../../src/questions/sections.js';
import { askRegional } from '../../src/questions/regional.js';
import { askPayment } from '../../src/questions/payment.js';
import { askAuthDatabase } from '../../src/questions/auth-database.js';
import { askCms } from '../../src/questions/cms.js';
import { askEmail } from '../../src/questions/email.js';
import { askSeoLegal } from '../../src/questions/seo-legal.js';
import { askDeployment } from '../../src/questions/deployment.js';
import { askStack } from '../../src/questions/stack.js';
import { confirmSummary } from '../../src/questions/summary.js';
import { BASE_DESIGN, BASE_STACK, NO_AUTH, NO_PAYMENT, buildDesignDefaults } from '../../src/questions/defaults.js';
import { baseConfig } from '../helpers/config.js';

vi.mock('@inquirer/prompts', () => import('../helpers/prompts.js').then((m) => m.fakePrompts));

const config = baseConfig();

beforeEach(() => {
  resetPrompts();
});

describe('every phase honours skip: true', () => {
  const skipCases: Array<[string, () => Promise<unknown>, unknown]> = [
    ['project name', () => askProjectName({ skip: true }), 'my-site'],
    ['product type', () => askProductType({ defaults: 'blog', skip: true }), 'blog'],
    ['framework', () => askFramework({ defaults: 'astro', skip: true }), 'astro'],
    [
      'design',
      () => askDesign({ defaults: { style: 'luxury' }, skip: true }),
      buildDesignDefaults({ style: 'luxury' }),
    ],
    ['sections', () => askSections({ defaults: ['hero', 'footer'], skip: true }), ['hero', 'footer']],
    ['regional', () => askRegional({ defaults: config.regional, skip: true }), config.regional],
    [
      'payment',
      () =>
        askPayment({
          defaults: NO_PAYMENT,
          suggestedProvider: 'stripe',
          region: 'US',
          productType: 'saas',
          skip: true,
        }),
      NO_PAYMENT,
    ],
    [
      'auth & database',
      () => askAuthDatabase({ defaults: { auth: NO_AUTH, database: { provider: 'mongodb' } }, skip: true }),
      { auth: NO_AUTH, database: { provider: 'mongodb' } },
    ],
    ['cms', () => askCms({ defaults: { provider: 'sanity' }, skip: true }), { provider: 'sanity' }],
    ['email', () => askEmail({ defaults: config.email, skip: true }), config.email],
    ['seo & legal', () => askSeoLegal({ defaults: config.seo, skip: true }), config.seo],
    ['deployment', () => askDeployment({ defaults: config.deployment, skip: true }), config.deployment],
    ['stack', () => askStack({ defaults: BASE_STACK, framework: 'nextjs', skip: true }), BASE_STACK],
    ['summary', () => confirmSummary(config, { skip: true }), true],
  ];

  it.each(skipCases)('%s returns the resolved defaults without prompting', async (_name, run, expected) => {
    await expect(run()).resolves.toEqual(expected);
    expect(calls).toEqual([]);
  });
});

describe('askProjectName', () => {
  it('returns a provided name without prompting', async () => {
    await expect(askProjectName({ name: 'acme', skip: false })).resolves.toBe('acme');
    expect(calls).toEqual([]);
  });

  it('rejects invalid and taken names in the prompt', async () => {
    answer([/Project name/, 'Acme Site']);
    await expect(askProjectName({ skip: false })).rejects.toThrow(/lowercase/);

    resetPrompts();
    answer([/Project name/, 'taken']);
    await expect(askProjectName({ skip: false, isTaken: (n) => n === 'taken' })).rejects.toThrow(
      /already contains/
    );
  });
});

describe('askProductType / askFramework', () => {
  it('pre-selects the default and returns the answer', async () => {
    answer([/kind of site/, 'ecommerce']);

    await expect(askProductType({ defaults: 'blog', skip: false })).resolves.toBe('ecommerce');
    expect(callFor(/kind of site/)?.config.default).toBe('blog');
  });

  it('offers every framework with the default pre-selected', async () => {
    await expect(askFramework({ defaults: 'nextjs', skip: false })).resolves.toBe('nextjs');
    expect(callFor(/Framework/)?.config.choices).toHaveLength(4);
  });
});

describe('askDesign', () => {
  it('pressing Enter everywhere yields the coherent defaults for the hinted style', async () => {
    const design = await askDesign({ defaults: { style: 'neo-brutalist', primaryColor: '#ff5500' }, skip: false });

    expect(design).toEqual(buildDesignDefaults({ style: 'neo-brutalist', primaryColor: '#ff5500' }));
    expect(callFor(/Shadow style/)?.config.default).toBe('hard');
    expect(callFor(/Primary color/)?.config.default).toBe('#ff5500');
  });

  it('re-derives sub-choice defaults from the style the user picks', async () => {
    answer([/Design style/, 'glassmorphism']);

    const design = await askDesign({ defaults: {}, skip: false });

    expect(design.componentStyle).toBe('glass');
    expect(callFor(/Background style/)?.config.default).toBe('mesh-gradient');
  });

  it('pre-checks the default moods and caps them at three', async () => {
    await askDesign({ defaults: { mood: ['bold', 'calm'] }, skip: false });
    const moodCall = callFor(/Mood/);
    const checked = moodCall?.config.choices?.filter((c) => c.checked).map((c) => c.value);

    expect(checked).toEqual(['bold', 'calm']);

    resetPrompts();
    answer([/Mood/, ['bold', 'calm', 'warm', 'modern']]);
    await expect(askDesign({ defaults: {}, skip: false })).rejects.toThrow(/at most 3/);
  });

  it('asks for a secondary color only in dual-tone mode', async () => {
    await askDesign({ defaults: {}, skip: false });
    expect(callFor(/Secondary color/)).toBeUndefined();

    resetPrompts();
    answer([/palette mode/, 'dual-tone'], [/Secondary color/, '#f97316']);
    const design = await askDesign({ defaults: {}, skip: false });

    expect(design.paletteMode).toBe('dual-tone');
    expect(design.secondaryColor).toBe('#f97316');
  });

  it('rejects malformed colors and parses reference sites', async () => {
    answer([/Reference sites/, ' https://linear.app , https://stripe.com ,']);
    const design = await askDesign({ defaults: {}, skip: false });
    expect(design.referenceSites).toEqual(['https://linear.app', 'https://stripe.com']);

    resetPrompts();
    answer([/Primary color/, 'indigo']);
    await expect(askDesign({ defaults: {}, skip: false })).rejects.toThrow(/hex/);
  });

  it('derives the icon library from the chosen icon style', async () => {
    answer([/Icon style/, 'duotone']);

    const design = await askDesign({ defaults: { iconStyle: 'outline' }, skip: false });

    expect(design.iconLibrary).toBe('phosphor');
  });

  it('only offers palette modes and fonts the generator can render', async () => {
    await askDesign({ defaults: BASE_DESIGN, skip: false });
    const values = (re: RegExp): unknown[] => callFor(re)?.config.choices?.map((c) => c.value) ?? [];

    expect(values(/palette mode/)).not.toContain('from-brand-image');
    expect(values(/Typography/)).not.toContain('custom');
  });
});

describe('askSections', () => {
  it('pre-checks defaults and returns sections in canonical order', async () => {
    answer([/Sections/, ['footer', 'faq', 'hero', 'navigation']]);

    const sections = await askSections({ defaults: ['hero', 'pricing'], skip: false });

    expect(sections).toEqual(['navigation', 'hero', 'faq', 'footer']);
    const checked = callFor(/Sections/)?.config.choices?.filter((c) => c.checked).map((c) => c.value);
    expect(checked).toEqual(['hero', 'pricing']);
  });

  it('shows brainstorm section names in the labels', async () => {
    await askSections({ defaults: ['features'], sectionNames: { features: 'Why Invoicely' }, skip: false });

    const label = callFor(/Sections/)?.config.choices?.find((c) => c.value === 'features')?.name;
    expect(label).toContain('Why Invoicely');
  });

  it('requires at least one section', async () => {
    answer([/Sections/, []]);

    await expect(askSections({ defaults: ['hero'], skip: false })).rejects.toThrow(/at least one/);
  });
});

describe('askRegional', () => {
  it('follows the newly picked region for currency and languages', async () => {
    answer([/Target region/, 'TR']);

    const regional = await askRegional({ defaults: config.regional, skip: false });

    expect(callFor(/Currency/)?.config.default).toBe('TRY');
    expect(regional).toEqual({
      region: 'TR',
      currency: 'TRY',
      languages: ['tr', 'en'],
      defaultLanguage: 'tr',
      i18nLibrary: 'next-intl',
    });
  });

  it('skips the default-language question and i18n for a single language', async () => {
    answer([/Languages/, ['en']]);

    const regional = await askRegional({ defaults: config.regional, skip: false });

    expect(callFor(/Default language/)).toBeUndefined();
    expect(regional.i18nLibrary).toBe('none');
    expect(regional.defaultLanguage).toBe('en');
  });

  it('asks for the default language among the chosen ones', async () => {
    answer([/Languages/, ['en', 'de']], [/Default language/, 'de']);

    const regional = await askRegional({ defaults: config.regional, skip: false });

    expect(callFor(/Default language/)?.config.choices?.map((c) => c.value)).toEqual(['en', 'de']);
    expect(regional).toMatchObject({ defaultLanguage: 'de', i18nLibrary: 'next-intl' });
  });
});

describe('askPayment', () => {
  const base = { suggestedProvider: 'iyzico' as const, region: 'TR' as const, productType: 'saas' as const };

  it('declining payments returns the disabled config without further questions', async () => {
    answer([/Accept payments/, false]);

    const payment = await askPayment({ ...base, defaults: config.payment, skip: false });

    expect(payment).toEqual(NO_PAYMENT);
    expect(calls).toHaveLength(1);
  });

  it('enabling payments pre-selects the regional provider and a model', async () => {
    answer([/Accept payments/, true]);

    const payment = await askPayment({ ...base, defaults: NO_PAYMENT, skip: false });

    expect(payment).toEqual({
      enabled: true,
      provider: 'iyzico',
      models: ['subscription'],
      generateWebhook: true,
      generateInvoice: false,
    });
    const provider = callFor(/Payment provider/)?.config.choices?.find((c) => c.value === 'iyzico');
    expect(provider?.name).toContain('recommended for TR');
  });

  it('requires at least one payment model', async () => {
    answer([/Accept payments/, true], [/Payment model/, []]);

    await expect(askPayment({ ...base, defaults: NO_PAYMENT, skip: false })).rejects.toThrow(/at least one/);
  });
});

describe('askAuthDatabase', () => {
  it('no sign-in still asks for a database', async () => {
    answer([/sign in/, false], [/Database/, 'mongodb']);

    const result = await askAuthDatabase({
      defaults: { auth: NO_AUTH, database: { provider: 'none' } },
      skip: false,
    });

    expect(result).toEqual({ auth: NO_AUTH, database: { provider: 'mongodb' } });
  });

  it('suggests a database that matches the auth provider', async () => {
    answer([/sign in/, true], [/Auth provider/, 'supabase'], [/Sign-in methods/, ['magic-link', 'google']]);

    const result = await askAuthDatabase({
      defaults: { auth: NO_AUTH, database: { provider: 'none' } },
      skip: false,
    });

    expect(result.auth).toEqual({ enabled: true, provider: 'supabase', methods: ['magic-link', 'google'] });
    expect(callFor(/Database/)?.config.default).toBe('supabase');
    expect(result.database.provider).toBe('supabase');
  });
});

describe('askCms / askEmail', () => {
  it('returns the chosen CMS', async () => {
    answer([/Content source/, 'notion']);

    await expect(askCms({ defaults: { provider: 'hardcoded' }, skip: false })).resolves.toEqual({ provider: 'notion' });
  });

  it('no email service skips the template engine', async () => {
    answer([/Email service/, 'none'], [/Form handling/, 'formspree']);

    const email = await askEmail({ defaults: config.email, skip: false });

    expect(email).toEqual({ provider: 'none', templateEngine: 'none', formSystem: 'formspree' });
    expect(callFor(/template/i)).toBeUndefined();
  });

  it('an email service asks for a template engine', async () => {
    answer([/Email service/, 'postmark'], [/template/i, 'mjml']);

    const email = await askEmail({ defaults: config.email, skip: false });

    expect(email).toMatchObject({ provider: 'postmark', templateEngine: 'mjml' });
  });
});

describe('askSeoLegal', () => {
  it('no SEO package turns off OG images and structured data without asking', async () => {
    answer([/SEO package/, 'none']);

    const seo = await askSeoLegal({ defaults: config.seo, skip: false });

    expect(seo).toMatchObject({ package: 'none', dynamicOgImage: false, structuredData: false });
    expect(callFor(/OG image/)).toBeUndefined();
    expect(seo.legalPages).toEqual(config.seo.legalPages);
  });

  it('returns the chosen legal pages', async () => {
    answer([/Legal pages/, ['privacy', 'kvkk']], [/Cookie consent/, false]);

    const seo = await askSeoLegal({ defaults: config.seo, skip: false });

    expect(seo).toMatchObject({ legalPages: ['privacy', 'kvkk'], cookieBanner: false });
  });
});

describe('askDeployment', () => {
  it('suggests a Dockerfile when the target changes to docker', async () => {
    answer([/Deployment target/, 'docker']);

    const deployment = await askDeployment({ defaults: config.deployment, skip: false });

    expect(callFor(/Dockerfile/)?.config.default).toBe(true);
    expect(deployment).toMatchObject({ target: 'docker', generateDockerfile: true });
  });
});

describe('askStack', () => {
  it('only offers Tailwind CSS options (design tokens are Tailwind classes)', async () => {
    await askStack({ defaults: BASE_STACK, framework: 'nextjs', skip: false });

    expect(callFor(/Styling/)?.config.choices?.map((c) => c.value)).toEqual(['tailwind-shadcn', 'tailwind']);
    expect(callFor(/Validation/)?.config.choices?.map((c) => c.value)).toEqual(['zod', 'none']);
  });

  it('static HTML skips the TypeScript questions', async () => {
    const stack = await askStack({ defaults: BASE_STACK, framework: 'static-html', skip: false });

    expect(callFor(/TypeScript/)).toBeUndefined();
    expect(stack).toMatchObject({ typescript: false, typescriptStrict: false });
  });

  it('no TypeScript means no strict mode', async () => {
    answer([/Use TypeScript/, false]);

    const stack = await askStack({ defaults: BASE_STACK, framework: 'nextjs', skip: false });

    expect(stack).toMatchObject({ typescript: false, typescriptStrict: false });
    expect(callFor(/strict/)).toBeUndefined();
  });
});

describe('confirmSummary', () => {
  it('returns the confirmation answer', async () => {
    answer([/Proceed/, false]);

    await expect(confirmSummary(config, { skip: false })).resolves.toBe(false);
  });
});
