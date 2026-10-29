/**
 * Phase 1a — Project name
 *
 * The name doubles as the output directory, so it is restricted to
 * lowercase letters, digits and hyphens.
 */

import { input } from '@inquirer/prompts';

export const DEFAULT_PROJECT_NAME = 'my-site';
const PROJECT_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function validateProjectName(name: string): true | string {
  return (
    PROJECT_NAME_PATTERN.test(name) ||
    'Use lowercase letters, numbers, and hyphens (must not start with a hyphen)'
  );
}

export interface ProjectNameOptions {
  /** Name given on the command line — used as-is (the caller validates it) */
  name?: string;
  skip: boolean;
  /** True when a siteforge project already exists under that name */
  isTaken?: (name: string) => boolean;
}

export async function askProjectName(options: ProjectNameOptions): Promise<string> {
  if (options.name !== undefined) return options.name;
  if (options.skip) return DEFAULT_PROJECT_NAME;

  return input({
    message: 'Project name:',
    default: DEFAULT_PROJECT_NAME,
    validate: (value) => {
      const valid = validateProjectName(value);
      if (valid !== true) return valid;
      return options.isTaken?.(value)
        ? `./${value} already contains a siteforge project — use \`siteforge upgrade\` there`
        : true;
    },
  });
}
