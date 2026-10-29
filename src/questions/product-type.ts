/**
 * Phase 1b — Product type
 *
 * Drives the product-type baselines in defaults.ts (sections, payment,
 * auth, CMS), so it is asked before everything else.
 */

import { select } from '@inquirer/prompts';
import type { ProductType } from '../types/config.js';

export interface ProductTypeOptions {
  defaults: ProductType;
  skip: boolean;
}

export async function askProductType(options: ProductTypeOptions): Promise<ProductType> {
  if (options.skip) return options.defaults;

  return select<ProductType>({
    message: 'What kind of site are you building?',
    default: options.defaults,
    choices: [
      { name: 'Landing Page', value: 'landing' },
      { name: 'Portfolio', value: 'portfolio' },
      { name: 'SaaS / Startup', value: 'saas' },
      { name: 'Blog', value: 'blog' },
      { name: 'E-commerce', value: 'ecommerce' },
      { name: 'Dashboard', value: 'dashboard' },
      { name: 'Custom', value: 'custom' },
    ],
  });
}
