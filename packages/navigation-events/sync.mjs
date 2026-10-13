import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { EVENTS } from './src/catalog.mjs';
const base = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw Error('Expected app root');
const target = resolve(process.argv[2]);
const hashes = {};
mkdirSync(resolve(target,'scripts'),{recursive:true});
copyFileSync(resolve(base,'verify.mjs'),resolve(target,'scripts/navigation-events-verify.mjs'));
for (const name of ['catalog.mjs','NavigationHub.jsx','navigation.css','popup-preferences.mjs','HeroFilm.jsx','hero-film.css']) {
  const file = `src/core/navigation-events/${name}`;
  mkdirSync(dirname(resolve(target,file)),{recursive:true});
  const bytes = readFileSync(resolve(base,'src',name));
  writeFileSync(resolve(target,file),bytes);
  hashes[file] = createHash('sha256').update(bytes.toString().replace(/\r\n/g,'\n')).digest('hex');
}
for (const event of EVENTS) {
  const file = `public/navigation-events/${event.asset || `${event.art}-day.webp`}`;
  mkdirSync(dirname(resolve(target,file)),{recursive:true});
  copyFileSync(event.asset ? resolve(base,'assets',event.asset) : resolve(base,'../service-discovery/assets',`${event.art}-day.webp`),resolve(target,file));
  hashes[file] = createHash('sha256').update(readFileSync(resolve(target,file))).digest('hex');
}
const logo = 'public/navigation-events/logo-literstella-en.png';
for (const name of ['first-course-reading-desk.webp', 'first-course-tea.webp', 'first-course-reader.webp', 'first-course-tea-thumb.webp', 'first-course-reader-thumb.webp']) {
  const file = `public/navigation-events/${name}`;
  copyFileSync(resolve(base, 'assets', name), resolve(target, file));
  hashes[file] = createHash('sha256').update(readFileSync(resolve(target, file))).digest('hex');
}
const film = 'public/navigation-events/first-course-reading-film.mp4';
copyFileSync(resolve(base,'assets/first-course-reading-film.mp4'),resolve(target,film));
hashes[film] = createHash('sha256').update(readFileSync(resolve(target,film))).digest('hex');
copyFileSync(resolve(base,'assets/logo-literstella-en.png'),resolve(target,logo));
hashes[logo] = createHash('sha256').update(readFileSync(resolve(target,logo))).digest('hex');
const companion = 'public/navigation-events/event-companions.png';
copyFileSync(resolve(base,'assets/event-companions.png'),resolve(target,companion));
hashes[companion] = createHash('sha256').update(readFileSync(resolve(target,companion))).digest('hex');
const hero = 'public/navigation-events/event-hero-invitation.png';
copyFileSync(resolve(base,'assets/event-hero-invitation.png'),resolve(target,hero));
hashes[hero] = createHash('sha256').update(readFileSync(resolve(target,hero))).digest('hex');
writeFileSync(resolve(target,'src/core/navigation-events/manifest.json'),JSON.stringify(hashes,null,2)+'\n');
console.log(`Navigation/events synced: ${target}`);
