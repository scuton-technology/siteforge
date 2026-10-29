/**
 * Scriptable fakes for @inquirer/prompts.
 *
 * Usage in a test file:
 *   vi.mock('@inquirer/prompts', () => import('../helpers/prompts.js').then((m) => m.fakePrompts));
 *
 * Every prompt answers with its own default (like pressing Enter) unless a
 * scripted answer matches its message. `validate` is run against every
 * answer, so a scripted invalid answer fails loudly.
 */

export type PromptType = 'select' | 'checkbox' | 'input' | 'confirm';

interface Choice {
  value: unknown;
  name?: string;
  checked?: boolean;
}

interface PromptConfig {
  message: string;
  default?: unknown;
  choices?: readonly Choice[];
  validate?: (value: never) => boolean | string | Promise<boolean | string>;
}

export interface PromptCall {
  type: PromptType;
  message: string;
  config: PromptConfig;
  answer: unknown;
}

interface ScriptedAnswer {
  pattern: RegExp;
  answer: unknown;
  used: boolean;
}

let script: ScriptedAnswer[] = [];
export const calls: PromptCall[] = [];

/** Clears scripted answers and recorded calls */
export function resetPrompts(): void {
  script = [];
  calls.length = 0;
}

/** Scripts answers by message; each entry is consumed once, in order */
export function answer(...entries: Array<[RegExp, unknown]>): void {
  script.push(...entries.map(([pattern, value]) => ({ pattern, answer: value, used: false })));
}

/** The recorded call whose message matches, for asserting on defaults/choices */
export function callFor(pattern: RegExp): PromptCall | undefined {
  return calls.find((c) => pattern.test(c.message));
}

function defaultAnswer(type: PromptType, config: PromptConfig): unknown {
  switch (type) {
    case 'select':
      return config.default ?? config.choices?.[0]?.value;
    case 'checkbox':
      return (config.choices ?? []).filter((c) => c.checked).map((c) => c.value);
    case 'input':
      return config.default ?? '';
    case 'confirm':
      return config.default ?? true;
  }
}

async function ask(type: PromptType, config: PromptConfig): Promise<unknown> {
  const scripted = script.find((s) => !s.used && s.pattern.test(config.message));
  if (scripted) scripted.used = true;
  const value = scripted ? scripted.answer : defaultAnswer(type, config);

  if (config.validate) {
    // @inquirer/checkbox validates normalized choice objects, not raw values
    const validated =
      type === 'checkbox' && Array.isArray(value)
        ? value.map((v: unknown) => ({ value: v, name: String(v), checked: true }))
        : value;
    const verdict = await config.validate(validated as never);
    if (verdict !== true) {
      throw new Error(`Prompt "${config.message}" rejected ${JSON.stringify(value)}: ${String(verdict)}`);
    }
  }

  calls.push({ type, message: config.message, config, answer: value });
  return value;
}

export const fakePrompts = {
  select: (config: PromptConfig) => ask('select', config),
  checkbox: (config: PromptConfig) => ask('checkbox', config),
  input: (config: PromptConfig) => ask('input', config),
  confirm: (config: PromptConfig) => ask('confirm', config),
};
