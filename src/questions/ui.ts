/**
 * Shared terminal output for the question phases.
 */

import chalk from 'chalk';

export function printPhaseHeader(phase: number, title: string, subtitle?: string): void {
  console.log('\n' + chalk.bold.magenta(`Phase ${phase} — ${title}`));
  if (subtitle) {
    console.log(chalk.dim(`   ${subtitle}`));
  }
}

export function printNote(message: string): void {
  console.log(chalk.dim(`   ${message}`));
}

export function printWarning(message: string): void {
  console.log(chalk.yellow('   ⚠ ') + message);
}
