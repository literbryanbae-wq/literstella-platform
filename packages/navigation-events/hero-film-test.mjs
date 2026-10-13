import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

test('hero film offers reduced-motion, data-saving and background playback guards', () => {
  const source = readFileSync(new URL('./src/HeroFilm.jsx', import.meta.url), 'utf8');
  for (const token of ['prefers-reduced-motion: reduce', 'saveData', 'IntersectionObserver', 'visibilitychange', 'video.current?.pause()', 'muted loop playsInline', '배경 영상 일시정지', 'onError=', 'preload="none"']) {
    assert.ok(source.includes(token), token);
  }
  assert.match(source, /src=\{loaded \?/);
  assert.match(source, /onPlaying=\{/);
  assert.match(source, /fetchPriority="high"/);
  assert.ok(statSync(new URL('./assets/first-course-reading-film.mp4', import.meta.url)).size < 5_000_000);
});

test('shared sync includes the film component, stylesheet and video', () => {
  const sync = readFileSync(new URL('./sync.mjs', import.meta.url), 'utf8');
  for (const file of ['HeroFilm.jsx', 'hero-film.css', 'first-course-reading-film.mp4']) assert.ok(sync.includes(file));
  const hub = readFileSync(new URL('./src/NavigationHub.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(hub, /<HeroFilm \/>/, 'events use static artwork, not landing video');
  for (const scene of ['tea', 'reader']) {
    assert.ok(sync.includes(`first-course-${scene}.webp`));
    assert.ok(sync.includes(`first-course-${scene}-thumb.webp`));
  }
  const verify = readFileSync(new URL('./verify.mjs', import.meta.url), 'utf8');
  assert.ok(verify.includes('(webp|png|mp4)'));
});

test('wide event film preserves the full 16:9 frame without changing mobile crops', () => {
  const css = readFileSync(new URL('./src/navigation.css', import.meta.url), 'utf8');
  const filmCss = readFileSync(new URL('./src/hero-film.css', import.meta.url), 'utf8');
  assert.match(css, /@media\(min-width:1024px\)\{\.lsne-recruitment\.lsne-first-course\{aspect-ratio:16\/9;min-height:0/);
  assert.match(filmCss, /@media\(min-width:1024px\)\{\.ls-hero-film video\{object-fit:contain/);
  assert.match(filmCss, /@media\(max-width:600px\).*object-position:77% top/);
});
