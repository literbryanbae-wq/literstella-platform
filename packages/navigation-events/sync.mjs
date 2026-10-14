import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { EVENTS } from './src/catalog.mjs';
const base = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw Error('Expected app root');
const target = resolve(process.argv[2]);
const check = process.argv.includes('--check');
const stale = [];
const hashes = {};
const hash = (bytes, file) => createHash('sha256').update(/\.(webp|png|mp4)$/.test(file) ? bytes : bytes.toString().replace(/\r\n/g,'\n')).digest('hex');
function output(file, bytes) {
  const path = resolve(target, file);
  if (check) {
    if (!existsSync(path) || hash(readFileSync(path), file) !== hash(bytes, file)) stale.push(file);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
  }
}
function asset(file, source) {
  const bytes = readFileSync(source);
  output(file, bytes);
  hashes[file] = hash(bytes, file);
}
output('scripts/navigation-events-verify.mjs', readFileSync(resolve(base,'verify.mjs')));
for (const name of ['catalog.mjs','NavigationHub.jsx','navigation.css','popup-preferences.mjs','HeroFilm.jsx','hero-film.css']) {
  const file = `src/core/navigation-events/${name}`;
  const bytes = readFileSync(resolve(base,'src',name));
  output(file, bytes);
  hashes[file] = createHash('sha256').update(bytes.toString().replace(/\r\n/g,'\n')).digest('hex');
}
for (const event of EVENTS) {
  const file = `public/navigation-events/${event.asset || `${event.art}-day.webp`}`;
  asset(file, event.asset ? resolve(base,'assets',event.asset) : resolve(base,'../service-discovery/assets',`${event.art}-day.webp`));
}
const logo = 'public/navigation-events/logo-literstella-en.png';
for (const name of ['first-course-reading-desk.webp', 'first-course-tea.webp', 'first-course-reader.webp', 'first-course-tea-thumb.webp', 'first-course-reader-thumb.webp']) {
  const file = `public/navigation-events/${name}`;
  asset(file, resolve(base, 'assets', name));
}
const film = 'public/navigation-events/first-course-reading-film.mp4';
asset(film, resolve(base,'assets/first-course-reading-film.mp4'));
asset(logo, resolve(base,'assets/logo-literstella-en.png'));
const companion = 'public/navigation-events/event-companions.png';
asset(companion, resolve(base,'assets/event-companions.png'));
const hero = 'public/navigation-events/event-hero-invitation.png';
asset(hero, resolve(base,'assets/event-hero-invitation.png'));
output('src/core/navigation-events/manifest.json', Buffer.from(JSON.stringify(hashes,null,2)+'\n'));
if (stale.length) throw Error(`Navigation/events consumer is behind canonical source: ${target}\n${stale.join('\n')}\nRun sync, build and deploy this consumer before marking the shared release complete.`);
console.log(`Navigation/events ${check ? 'matches canonical source' : 'synced'}: ${target}`);
