/**
 * Test fixture: a brainstorm.json payload that satisfies schemas/brainstorm.json.
 */

import type { BrainstormContext } from '../../src/types/config.js';

export function makeBrainstorm(overrides: Partial<BrainstormContext> = {}): BrainstormContext {
  return {
    version: '1.0',
    createdAt: '2026-04-14T10:00:00.000Z',
    productName: 'Invoicely',
    productType: 'saas',
    targetAudience: 'Freelancers in Azerbaijan',
    valueProposition: 'Send compliant invoices in 30 seconds',
    pricingModel: 'freemium',
    competitors: [
      {
        url: 'https://example.com',
        designLanguage: 'Corporate blue, dense grid',
        tone: 'Formal',
        strengths: ['Trust'],
        weaknesses: ['Slow onboarding'],
      },
    ],
    differentiators: ['Local tax rules built in'],
    suggestedDefaults: {
      region: 'AZ',
      languages: ['az', 'en'],
      defaultLanguage: 'az',
      currency: 'AZN',
      payment: 'stripe',
      paymentModel: 'subscription',
      sections: ['navigation', 'hero', 'features', 'pricing', 'footer'],
      style: 'neo-brutalist',
      mood: ['bold', 'technical'],
      primaryColor: '#ff5500',
      typography: 'mono',
      animation: 'subtle',
      heroLayout: 'terminal',
    },
    contentHints: {
      heroHeadline: 'Invoices without the paperwork',
      ctaPrimary: 'Start free',
    },
    ...overrides,
  };
}
