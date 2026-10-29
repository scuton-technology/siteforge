/**
 * Phase 6 — Payment
 *
 * Offers the providers the CLAUDE.md generator has integration notes for
 * (Paddle, Stripe, Iyzico, Lemon Squeezy) plus PayTR, which gets generic
 * "follow the official docs" guidance. The region's suggested provider
 * is pre-selected and labelled.
 */

import { checkbox, confirm, select } from '@inquirer/prompts';
import { NO_PAYMENT, defaultPaymentModel } from './defaults.js';
import { printPhaseHeader } from './ui.js';
import type {
  PaymentConfig,
  PaymentModel,
  PaymentProvider,
  ProductType,
  Region,
} from '../types/config.js';

export interface PaymentOptions {
  defaults: PaymentConfig;
  /** Region-based provider, pre-selected when payments are switched on */
  suggestedProvider: PaymentProvider;
  region: Region;
  productType: ProductType;
  skip: boolean;
}

const PROVIDER_CHOICES: Array<{ name: string; value: PaymentProvider }> = [
  { name: 'Paddle         merchant of record, global', value: 'paddle' },
  { name: 'Stripe         cards + subscriptions', value: 'stripe' },
  { name: 'Iyzico         Turkey', value: 'iyzico' },
  { name: 'Lemon Squeezy  merchant of record', value: 'lemonsqueezy' },
  { name: 'PayTR          Turkey', value: 'paytr' },
];

const MODEL_CHOICES: Array<{ name: string; value: Exclude<PaymentModel, 'none'> }> = [
  { name: 'Subscription', value: 'subscription' },
  { name: 'One-time purchase', value: 'one-time' },
  { name: 'Credit packs', value: 'credit-pack' },
  { name: 'Usage-based', value: 'usage-based' },
];

export async function askPayment(options: PaymentOptions): Promise<PaymentConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(6, 'Payment');
  const { defaults } = options;
  const enabled = await confirm({
    message: 'Accept payments on this site?',
    default: defaults.enabled,
  });
  if (!enabled) return { ...NO_PAYMENT };

  const provider = await select<PaymentProvider>({
    message: 'Payment provider:',
    choices: PROVIDER_CHOICES.map((c) =>
      c.value === options.suggestedProvider
        ? { ...c, name: `${c.name}  (recommended for ${options.region})` }
        : c
    ),
    default: defaults.provider !== 'none' ? defaults.provider : options.suggestedProvider,
  });

  const defaultModels = defaults.models.filter((m) => m !== 'none');
  const checkedModels =
    defaultModels.length > 0 ? defaultModels : [defaultPaymentModel(options.productType)];
  const models = await checkbox<PaymentModel>({
    message: 'Payment models:',
    choices: MODEL_CHOICES.map((c) => ({ ...c, checked: checkedModels.includes(c.value) })),
    required: true,
    validate: (choices) => choices.length > 0 || 'Pick at least one payment model',
  });

  const generateWebhook = await confirm({
    message: `Generate a webhook handler (/api/webhooks/${provider})?`,
    default: defaults.enabled ? defaults.generateWebhook : true,
  });

  const generateInvoice = await confirm({
    message: 'Generate custom PDF invoices (instead of provider invoices)?',
    default: defaults.generateInvoice,
  });

  return { enabled: true, provider, models, generateWebhook, generateInvoice };
}
