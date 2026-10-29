/**
 * Phase 9 — Email & forms
 *
 * The template engine only matters when an email service sends mail;
 * the form system is independent (Formspree works without one).
 */

import { select } from '@inquirer/prompts';
import { printPhaseHeader } from './ui.js';
import type {
  EmailConfig,
  EmailProvider,
  EmailTemplateEngine,
  FormSystem,
} from '../types/config.js';

export interface EmailOptions {
  defaults: EmailConfig;
  skip: boolean;
}

const PROVIDER_CHOICES: Array<{ name: string; value: EmailProvider }> = [
  { name: 'Resend', value: 'resend' },
  { name: 'Mailcow     self-hosted SMTP', value: 'mailcow' },
  { name: 'SendGrid', value: 'sendgrid' },
  { name: 'Postmark', value: 'postmark' },
  { name: 'AWS SES', value: 'aws-ses' },
  { name: 'None', value: 'none' },
];

const TEMPLATE_CHOICES: Array<{ name: string; value: EmailTemplateEngine }> = [
  { name: 'React Email', value: 'react-email' },
  { name: 'MJML', value: 'mjml' },
  { name: 'Plain HTML', value: 'plain-html' },
];

const FORM_CHOICES: Array<{ name: string; value: FormSystem }> = [
  { name: 'React Hook Form + Zod', value: 'react-hook-form-zod' },
  { name: 'Backend endpoint', value: 'backend-endpoint' },
  { name: 'Formspree   no backend needed', value: 'formspree' },
  { name: 'None', value: 'none' },
];

export async function askEmail(options: EmailOptions): Promise<EmailConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(9, 'Email & forms');
  const { defaults } = options;
  const provider = await select<EmailProvider>({
    message: 'Email service:',
    choices: PROVIDER_CHOICES,
    default: defaults.provider,
  });

  const templateEngine =
    provider === 'none'
      ? 'none'
      : await select<EmailTemplateEngine>({
          message: 'Email template engine:',
          choices: TEMPLATE_CHOICES,
          default: defaults.templateEngine !== 'none' ? defaults.templateEngine : 'react-email',
        });

  const formSystem = await select<FormSystem>({
    message: 'Form handling:',
    choices: FORM_CHOICES,
    default: defaults.formSystem,
  });

  return { provider, templateEngine, formSystem };
}
