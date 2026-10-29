/**
 * Question Flow Orchestrator
 *
 * Runs all phases of siteforge's interactive setup in sequence
 * (Phase 0, the brainstorm, happens earlier in Claude Code).
 * Each phase is in its own file for clarity and easier testing.
 *
 * Defaults cascade: regional defaults → preset → brainstorm → user choice
 * (see defaults.ts). Defaults are re-resolved after the answers later
 * phases depend on: product type, region and payment.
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
import { resolveDefaults, type DefaultsInput } from './defaults.js';
import { detectRegion } from '../utils/regional-defaults.js';
import { SITEFORGE_VERSION } from '../version.js';
import type {
  SiteforgeConfig,
  BrainstormContext,
  DefaultsLayer,
} from '../types/config.js';

export interface QuestionFlowOptions {
  projectName?: string;
  brainstorm: BrainstormContext | null;
  preset: DefaultsLayer | null;
  /** --yes: every phase returns its resolved defaults without prompting */
  skipPrompts: boolean;
  /** IANA timezone for regional defaults (default: the system timezone) */
  timeZone?: string;
  /** True when a siteforge project already exists under that name */
  isProjectNameTaken?: (name: string) => boolean;
  /** Timestamp for createdAt (injectable for deterministic tests) */
  now?: Date;
}

export async function runQuestionFlow(
  options: QuestionFlowOptions
): Promise<SiteforgeConfig> {
  const { brainstorm, preset, skipPrompts: skip } = options;
  const layers: DefaultsInput = {
    detectedRegion: detectRegion(options.timeZone),
    preset,
    brainstorm,
  };

  // Phase 1: Project name + product type
  const projectName = await askProjectName({
    name: options.projectName,
    skip,
    isTaken: options.isProjectNameTaken,
  });
  const productType = await askProductType({
    defaults: resolveDefaults(layers).productType,
    skip,
  });
  let defaults = resolveDefaults({ ...layers, answers: { productType } });

  // Phase 2: Framework
  const framework = await askFramework({ defaults: defaults.framework, skip });

  // Phase 3: Design Language (the most important phase)
  const design = await askDesign({ defaults: defaults.design, skip });

  // Phase 4: Sections
  const sections = await askSections({
    defaults: defaults.sections,
    sectionNames: brainstorm?.contentHints.sectionNames,
    skip,
  });

  // Phase 5: Regional & i18n
  const regional = await askRegional({ defaults: defaults.regional, skip });
  defaults = resolveDefaults({ ...layers, answers: { productType, regional } });

  // Phase 6: Payment
  const payment = await askPayment({
    defaults: defaults.payment,
    suggestedProvider: defaults.suggestions.payment,
    region: regional.region,
    productType,
    skip,
  });
  defaults = resolveDefaults({ ...layers, answers: { productType, regional, payment } });

  // Phase 7: Auth & Database
  const { auth, database } = await askAuthDatabase({
    defaults: { auth: defaults.auth, database: defaults.database },
    skip,
  });

  // Phase 8: CMS
  const cms = await askCms({ defaults: defaults.cms, skip });

  // Phase 9: Email
  const email = await askEmail({ defaults: defaults.email, skip });

  // Phase 10: SEO & Legal
  const seo = await askSeoLegal({ defaults: defaults.seo, skip });

  // Phase 11: Deployment
  const deployment = await askDeployment({ defaults: defaults.deployment, skip });

  // Phase 12: Stack details
  const stack = await askStack({ defaults: defaults.stack, framework, skip });

  // Phase 13: Summary & confirmation
  const config: SiteforgeConfig = {
    version: SITEFORGE_VERSION,
    createdAt: (options.now ?? new Date()).toISOString(),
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
    ...(brainstorm ? { brainstorm } : {}),
  };

  const confirmed = await confirmSummary(config, { skip });
  if (!confirmed) {
    throw new Error('Setup cancelled by user');
  }

  return config;
}
