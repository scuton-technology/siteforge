/**
 * Phase 11 — Deployment & CI/CD
 */

import { confirm, select } from '@inquirer/prompts';
import { dockerfileFor } from './defaults.js';
import { printPhaseHeader } from './ui.js';
import type { CiCd, DeploymentConfig, DeploymentTarget } from '../types/config.js';

export interface DeploymentOptions {
  defaults: DeploymentConfig;
  skip: boolean;
}

const TARGET_CHOICES: Array<{ name: string; value: DeploymentTarget }> = [
  { name: 'Vercel', value: 'vercel' },
  { name: 'Self-hosted VPS   Docker + Traefik', value: 'self-host-vps' },
  { name: 'Docker            any container host', value: 'docker' },
  { name: 'Cloudflare Pages', value: 'cloudflare-pages' },
  { name: 'Netlify', value: 'netlify' },
  { name: 'Railway', value: 'railway' },
];

const CICD_CHOICES: Array<{ name: string; value: CiCd }> = [
  { name: 'GitHub Actions', value: 'github-actions' },
  { name: 'GitLab CI', value: 'gitlab-ci' },
  { name: 'None', value: 'none' },
];

export async function askDeployment(options: DeploymentOptions): Promise<DeploymentConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(11, 'Deployment');
  const { defaults } = options;
  const target = await select<DeploymentTarget>({
    message: 'Deployment target:',
    choices: TARGET_CHOICES,
    default: defaults.target,
  });

  const generateDockerfile = await confirm({
    message: 'Generate a multi-stage Dockerfile?',
    // Keep the previous answer for the same target, otherwise suggest per target
    default: target === defaults.target ? defaults.generateDockerfile : dockerfileFor(target),
  });

  const cicd = await select<CiCd>({
    message: 'CI/CD:',
    choices: CICD_CHOICES,
    default: defaults.cicd,
  });

  const generateEnvExample = await confirm({
    message: 'Create .env.example with every required variable?',
    default: defaults.generateEnvExample,
  });

  return { target, generateDockerfile, cicd, generateEnvExample };
}
