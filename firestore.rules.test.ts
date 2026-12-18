import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

const rules = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
  firestore: Record<string, { schema: { $ref: string }; description: string }>;
};

test('firestore.rules starts with rules_version 2 and default-deny catch-all', () => {
  assert.match(rules, /^rules_version = '2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('every collection declared in firebase-blueprint.json has an explicit match block', () => {
  const collectionNames = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  assert.ok(collectionNames.length >= 30, 'Expected at least 30 collections');
  for (const col of collectionNames) {
    assert.match(
      rules,
      new RegExp(`match \\/${col}\\/\\{[a-zA-Z0-9_]+\\}`),
      `Missing match block for collection /${col}`,
    );
  }
});

test('Dirty Dozen guard: no bare blanket allow read or allow list: if isSignedIn()', () => {
  assert.doesNotMatch(rules, /allow\s+(read|list)\s*:\s*if\s+isSignedIn\(\)\s*;/);
});

test('Dirty Dozen guard: bootstrapped owner enforces email_verified == true', () => {
  assert.match(
    rules,
    /request\.auth\.token\.email == 'garasikosong2205@gmail\.com'\s*&&\s*request\.auth\.token\.email_verified == true/,
  );
});

test('Dirty Dozen guard: immutable ledgers forbid updates', () => {
  for (const col of [
    'audit_logs',
    'payments',
    'cash_transactions',
    'stock_movements',
    'material_usage',
    'production_status_history',
    'idempotency_keys',
    'order_items',
    'backup_logs',
  ]) {
    const start = rules.indexOf(`match /${col}/`);
    assert.ok(start !== -1, `Missing ${col}`);
    const nextMatch = rules.indexOf('\n    match /', start + 10);
    const block = nextMatch === -1 ? rules.slice(start) : rules.slice(start, nextMatch);
    assert.match(block, /allow update:\s*if false;/, `${col} must forbid updates`);
  }
});

test('Dirty Dozen guard: users collection isolates PII and prevents self-role escalation', () => {
  const start = rules.indexOf('match /users/{userId}');
  const end = rules.indexOf('match /staff_directory/{userId}');
  const block = rules.slice(start, end);
  assert.match(block, /allow list:\s*if hasRole\(\['Owner', 'Admin'\]\)/);
  assert.match(block, /incoming\(\)\.role == existing\(\)\.role/);
  assert.match(block, /incoming\(\)\.isActive == existing\(\)\.isActive/);
});

test('Dirty Dozen guard: production_jobs locks terminal statuses Selesai and Dibatalkan', () => {
  assert.match(rules, /!\(existing\(\)\.status in \['Selesai','Dibatalkan'\]\) \|\| hasRole\(\['Owner','Admin'\]\)/);
});

test('Dirty Dozen guard: design file URLs enforce https:// and logoUrl restricts unsafe schemes', () => {
  assert.match(rules, /data\.fileUrl\.matches\('\^https:\/\/\.\*'\)/);
  assert.match(rules, /data\.logoUrl\.matches\('\^data:image\/\(png\|jpeg\|webp\);base64,\.\*'\)/);
});
