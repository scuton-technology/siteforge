import { input } from '@inquirer/prompts';

export async function askProjectName(defaultName?: string): Promise<string> {
  if (defaultName) return defaultName;
  return input({
    message: 'Project name:',
    default: 'my-site',
    validate: (v) => /^[a-z0-9-]+$/.test(v) || 'Use lowercase letters, numbers, and hyphens',
  });
}
