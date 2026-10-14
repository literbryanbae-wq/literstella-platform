// Scoped migration: keep each app's other shared-component changes intact.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const rootArg = process.argv.find(arg => arg.startsWith('--root='))?.slice(7);
if (!rootArg) throw Error('Usage: node update-class-entry.mjs --root=<app> [--write]');
const root = resolve(rootArg);
const write = process.argv.includes('--write');
const oldUrl = 'https://class-new.literstella.co.kr/classes';
const newUrl = 'https://class-new.literstella.co.kr/entry';
const files = [
  ['service-discovery', 'ServiceDiscoveryDashboard.jsx'],
  ['service-discovery', 'ServiceLinks.jsx'],
  ['navigation-events', 'catalog.mjs'],
  ['site-footer', 'serviceMenu.js'],
];
const hash = text => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const changes = new Map();
const manifests = new Map();
for (const [group, name] of files) {
  const relative = `src/core/${group}/${name}`;
  const file = resolve(root, relative);
  if (!existsSync(file)) continue;
  const before = readFileSync(file, 'utf8');
  const after = before.replaceAll(`'${oldUrl}'`, `'${newUrl}'`);
  if (after === before) continue;
  const manifestFile = resolve(root, `src/core/${group}/manifest.json`);
  if (!existsSync(manifestFile)) throw Error(`Missing manifest: ${manifestFile}`);
  const manifest = manifests.get(manifestFile) ?? JSON.parse(readFileSync(manifestFile, 'utf8'));
  const entries = manifest.files ?? manifest;
  if (entries[relative] && entries[relative] !== hash(before)) throw Error(`Unrecorded changes: ${relative}`);
  entries[relative] = hash(after);
  manifests.set(manifestFile, manifest);
  changes.set(file, after);
}

// Diagnosis embeds the shared footer in HTML rather than rendering it in React.
const index = resolve(root, 'index.html');
if (existsSync(index)) {
  const before = readFileSync(index, 'utf8');
  const after = before.replace(/<footer\b[\s\S]*?<\/footer>/g, footer =>
    footer.replaceAll(`href="${oldUrl}"`, `href="${newUrl}"`));
  if (after !== before) changes.set(index, after);
}
for (const [file, manifest] of manifests) changes.set(file, JSON.stringify(manifest, null, 2) + '\n');
for (const [file, contents] of changes) {
  if (write) writeFileSync(file, contents);
  console.log(`${write ? 'UPDATED' : 'WOULD UPDATE'} ${file}`);
}
console.log(`${changes.size} files; ${write ? 'applied' : 'dry run'}`);
