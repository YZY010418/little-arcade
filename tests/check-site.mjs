import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const gamesOnly = process.argv.includes('--games-only');
const errors = [];
let checkedAssets = 0;

function check(condition, message) {
  if (!condition) errors.push(message);
}

function requireFile(relative) {
  const file = path.resolve(root, relative);
  check(fs.existsSync(file) && fs.statSync(file).isFile(), `Missing file: ${relative}`);
  return file;
}

function checkReference(from, value) {
  if (!value || /^(?:[a-z]+:|#|\/\/)/i.test(value)) return;
  check(
    !value.startsWith('/'),
    `Root-relative URL breaks project Pages: ${path.relative(root, from)} → ${value}`
  );
  if (value.startsWith('/')) return;
  const clean = decodeURIComponent(value.split(/[?#]/)[0]);
  if (!clean) return;
  let target = path.resolve(path.dirname(from), clean);
  check(target === root || target.startsWith(root + path.sep), `Asset escapes site: ${value}`);
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  check(fs.existsSync(target), `Broken local URL: ${path.relative(root, from)} → ${value}`);
  checkedAssets++;
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(name) : [name];
  });
}

const sourceRoot = gamesOnly ? path.join(root, 'games') : root;
for (const file of walk(sourceRoot)) {
  if (!/\.(html|css)$/.test(file)) continue;
  const source = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    for (const tag of source.matchAll(/<(?:a|link|script|img|iframe|audio|video|source)\b[^>]*>/gi)) {
      for (const attr of tag[0].matchAll(/\s(?:src|href)\s*=\s*(['"])(.*?)\1/gi))
        checkReference(file, attr[2]);
    }
  }
  for (const url of source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) checkReference(file, url[2]);
}

const games = {
  'curtain': ['prologue.mjs', 'middle.mjs', 'past.mjs', 'finale.mjs', 'conversations.mjs', 'observations.mjs', 'case.mjs', 'proofs.mjs', 'lab.mjs', 'theater.mjs', 'game.mjs', 'lab.css', 'style.css', 'cast.jpg', 'frames.jpg', 'details.jpg', 'cover.jpg', 'ensemble.jpg', 'moments.jpg', 'objects.jpg', 'night.jpg', 'last.jpg'],
  'paper-survivor': ['game.js'],
  'last-ember': ['main.js', 'renderer.js', 'engine.js', 'world.js'],
  'otter-beat': [
    'game.mjs',
    'lane.mjs',
    'scenes.mjs',
    'parade.mjs',
    'tide.mjs',
    'ensemble.mjs',
    'score.mjs',
    'music.mjs',
    'jazz.mjs',
    'coast.svg',
    'band.svg',
    'club.svg'
  ]
};
for (const [game, files] of Object.entries(games)) {
  for (const file of ['index.html', ...files]) requireFile(`games/${game}/${file}`);
}
if (!gamesOnly) {
  for (const entry of ['index.html', 'play.html', 'player.css', 'player.js']) requireFile(entry);
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  const cards = [...read('index.html').matchAll(/play\.html\?game=([\w-]+)/g)].map((m) => m[1]);
  const registry = [...read('player.js').matchAll(/^  '([\w-]+)': \{/gm)].map((m) => m[1]);
  const folders = fs
    .readdirSync(path.join(root, 'games'), { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .map((f) => f.name);
  const expected = Object.keys(games).sort().join(',');
  for (const ids of [Array.from(new Set(cards)), registry, folders]) {
    check(
      ids.sort().join(',') === expected,
      'Cards, player registry, and published game folders must agree.'
    );
  }
}

if (errors.length) {
  console.error(errors.map((error) => `FAIL ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    `PASS ${gamesOnly ? 'Game packages' : 'Site'}: ${checkedAssets} relative references, all ${Object.keys(games).length} game packages and entry points.`
  );
  console.log(
    'Static checks only; browser interaction, audio shutdown, and responsive layout require separate runtime verification.'
  );
}
