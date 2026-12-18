#!/usr/bin/env node
/**
 * Data-safety check. This repository is PUBLIC.
 * Fails (exit code 1) if any file tracked by Git looks like app data
 * (the data file, backups, exports) or contains a Power Automate flow
 * address with its secret signature, or a personal email address.
 *
 * Runs automatically on GitHub for every change (see .github/workflows/data-guard.yml).
 * Run locally with: npm run check:data
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const files = execSync('git ls-files -z', { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const ALLOWED_JSON = new Set(['package.json', 'package-lock.json', 'tsconfig.json', 'public/manifest.json']);

const BLOCKED_NAME_PATTERNS = [
  [/(^|\/)sem-coach-data[^/]*\.json$/i, 'app data file'],
  [/(^|\/)backups\//i, 'backups folder'],
  [/(^|\/)sem-backup-[^/]*\.json$/i, 'app backup file'],
  [/\.semvault$/i, 'encrypted vault export'],
  [/\.(csv|xlsx|xls|pdf)$/i, 'exported spreadsheet/document'],
  [/(^|\/)\.env(?!\.example$)/i, 'environment/secrets file'],
];

// A Power Automate / Logic Apps trigger URL carries its secret in "sig=".
const SECRET_CONTENT_PATTERNS = [
  [/sig=[A-Za-z0-9_\-%]{20,}/, 'Power Automate flow address with its secret signature'],
  // Real personal email addresses (sample data uses made-up .local / example addresses).
  [
    /[A-Za-z0-9._%+-]+@(gmail|googlemail|outlook|hotmail|live|msn|yahoo|icloud|me|aol|proton|protonmail)\.(com|net|me)\b/i,
    'personal email address',
  ],
];

const problems = [];

for (const file of files) {
  for (const [pattern, label] of BLOCKED_NAME_PATTERNS) {
    if (pattern.test(file)) problems.push(`${file}: looks like: ${label}`);
  }
  if (file.toLowerCase().endsWith('.json') && !ALLOWED_JSON.has(file)) {
    problems.push(`${file}: JSON files other than project config are not allowed (could be app data)`);
  }
  if (/\.(png|jpe?g|gif|ico|woff2?|ttf)$/i.test(file)) continue;
  let text = '';
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const [pattern, label] of SECRET_CONTENT_PATTERNS) {
    if (pattern.test(text)) problems.push(`${file}: contains a ${label}`);
  }
}

if (problems.length > 0) {
  console.error('DATA SAFETY CHECK FAILED. These files must not be in the public repository:\n');
  for (const p of problems) console.error(`  - ${p}`);
  console.error('\nRemove them from Git (git rm --cached <file>) before continuing.');
  process.exit(1);
}

console.log(`Data safety check passed (${files.length} tracked files scanned).`);
