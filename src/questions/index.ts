/**
 * Question Flow Orchestrator
 *
 * Runs all 13 phases of siteforge's interactive setup in sequence.
 * Each phase is in its own file for clarity and easier testing.
 *
 * Defaults cascade: regional-defaults → preset → brainstorm → user choice
 */

import { askProjectName } from './project-name.js';
import { askProductType } from './product-type.js';
import { askFramework } from './framework.js';
import { askDesign } from './design.js';
import { askSections } from './sections.js';
import { askRegional } from './regional.js';
import { askPayment } from './payment.js';
import { askAuthDatabase } from './auth-database.js';
import { askCms } from './cms.js';
import { askEmail } from './email.js';
import { askSeoLegal } from './seo-legal.js';
import { askDeployment } from './deployment.js';
import { askStack } from './stack.js';
import { confirmSummary } from './summary.js';
import { detectRegionalDefaults } from '../utils/regional-defaults.js';
import type {
  SiteforgeConfig,
  BrainstormContext,
} from '../types/config.js';

export interface QuestionFlowOptions {
  projectName?: string;
  brainstorm: BrainstormContext | null;
  presetDefaults: Partial<SiteforgeConfig> | null;
  skipPrompts: boolean;
}

export async function runQuestionFlow(
  options: QuestionFlowOptions
): Promise<SiteforgeConfig> {
  const { brainstorm, presetDefaults, skipPrompts } = options;

  // Detect regional defaults from system locale/timezone
  const regionalDefaults = detectRegionalDefaults();

  // Merge precedence (later wins):
  // regional defaults < preset < brainstorm < user input
  const baseDefaults = {
    ...regionalDefaults,
    ...presetDefaults,
    // brainstorm.suggestedDefaults are applied per-phase below
  };

  // Phase 0 was the brainstorm slash command (already happened if brainstorm != null)

  // Phase 1: Project name + product type
  const projectName = await askProjectName(options.projectName);
  const productType = await askProductType({
    default: brainstorm?.productType,
    skip: skipPrompts,
  });

  // Phase 2: Framework
  const framework = await askFramework({ skip: skipPrompts });

  // Phase 3: Design Language (the most important phase)
  const design = await askDesign({
    brainstorm,
    defaults: baseDefaults,
    skip: skipPrompts,
  });

  // Phase 4: Sections
  const sections = await askSections({
    productType,
    brainstorm,
    skip: skipPrompts,
  });

  // Phase 5: Regional & i18n
  const regional = await askRegional({
    defaults: regionalDefaults,
    brainstorm,
    skip: skipPrompts,
  });

  // Phase 6: Payment
  const payment = await askPayment({
    regional,
    brainstorm,
    skip: skipPrompts,
  });

  // Phase 7: Auth & Database
  const { auth, database } = await askAuthDatabase({ skip: skipPrompts });

  // Phase 8: CMS
  const cms = await askCms({ productType, skip: skipPrompts });

  // Phase 9: Email
  const email = await askEmail({ regional, skip: skipPrompts });

  // Phase 10: SEO & Legal
  const seo = await askSeoLegal({ regional, skip: skipPrompts });

  // Phase 11: Deployment
  const deployment = await askDeployment({ regional, skip: skipPrompts });

  // Phase 12: Stack details
  const stack = await askStack({ framework, skip: skipPrompts });

  // Phase 13: Summary & confirmation
  const config: SiteforgeConfig = {
    version: '0.1.0',
    createdAt: new Date().toISOString(),
    projectName,
    productType,
    regional,
    payment,
    auth,
    database,
    cms,
    email,
    seo,
    deployment,
    design,
    sections,
    stack: { ...stack, framework },
    brainstorm: brainstorm ?? undefined,
  };

  const confirmed = await confirmSummary(config);
  if (!confirmed) {
    throw new Error('Setup cancelled by user');
  }

  return config;
}
