/**
 * Phase 5 — Region, currency & languages
 *
 * Picking a different region than the default re-derives the currency
 * and language defaults from that region (getRegionalDefaults). The i18n
 * library is not asked: next-intl is the only one the CLAUDE.md
 * generator documents, so it is set whenever there is more than one
 * language.
 */

import { checkbox, select } from '@inquirer/prompts';
import { getRegionalDefaults } from '../utils/regional-defaults.js';
import { i18nLibraryFor } from './defaults.js';
import { printNote, printPhaseHeader } from './ui.js';
import type { Currency, Region, RegionalConfig } from '../types/config.js';

export interface RegionalOptions {
  defaults: RegionalConfig;
  skip: boolean;
}

const REGION_CHOICES: Array<{ name: string; value: Region }> = [
  { name: 'Azerbaijan', value: 'AZ' },
  { name: 'Turkey', value: 'TR' },
  { name: 'United States', value: 'US' },
  { name: 'European Union', value: 'EU' },
  { name: 'Global', value: 'global' },
  { name: 'Other', value: 'other' },
];

const CURRENCY_CHOICES: Array<{ name: string; value: Currency }> = [
  { name: 'AZN — Azerbaijani manat', value: 'AZN' },
  { name: 'TRY — Turkish lira', value: 'TRY' },
  { name: 'USD — US dollar', value: 'USD' },
  { name: 'EUR — Euro', value: 'EUR' },
  { name: 'GBP — British pound', value: 'GBP' },
];

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  az: 'Azerbaijani',
  tr: 'Turkish',
  ru: 'Russian',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  pt: 'Portuguese',
  ar: 'Arabic',
  uk: 'Ukrainian',
  ka: 'Georgian',
  kk: 'Kazakh',
  uz: 'Uzbek',
  zh: 'Chinese',
  ja: 'Japanese',
};

function languageLabel(code: string): string {
  const name = LANGUAGE_NAMES[code];
  return name ? `${code.padEnd(4)} ${name}` : code;
}

export async function askRegional(options: RegionalOptions): Promise<RegionalConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(5, 'Region & languages');
  const region = await select<Region>({
    message: 'Target region:',
    choices: REGION_CHOICES,
    default: options.defaults.region,
  });

  const base =
    region === options.defaults.region ? options.defaults : getRegionalDefaults(region).regional;

  const currency = await select<Currency>({
    message: 'Currency:',
    choices: CURRENCY_CHOICES,
    default: base.currency,
  });

  // Defaults first (in their order), then the remaining known languages
  const languageCodes = [...new Set([...base.languages, ...Object.keys(LANGUAGE_NAMES)])];
  const languages = await checkbox<string>({
    message: 'Languages:',
    choices: languageCodes.map((code) => ({
      name: languageLabel(code),
      value: code,
      checked: base.languages.includes(code),
    })),
    required: true,
    validate: (choices) => choices.length > 0 || 'Pick at least one language',
  });

  const fallbackLanguage = languages.includes(base.defaultLanguage)
    ? base.defaultLanguage
    : (languages[0] ?? 'en');
  const defaultLanguage =
    languages.length > 1
      ? await select<string>({
          message: 'Default language:',
          choices: languages.map((code) => ({ name: languageLabel(code), value: code })),
          default: fallbackLanguage,
        })
      : fallbackLanguage;

  const i18nLibrary = i18nLibraryFor(languages);
  if (i18nLibrary !== 'none') {
    printNote(`i18n: ${i18nLibrary} (locale routing under app/[locale]/)`);
  }

  return { region, currency, languages, defaultLanguage, i18nLibrary };
}
