import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const distGamesDir = path.join(distDir, 'games');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distGamesDir, { recursive: true });

for (const file of ['index.html', 'styles.css', 'LICENSE', 'README.md', 'DESIGN.md', 'manifest.webmanifest', 'sw.js']) {
  if (fs.existsSync(file)) fs.copyFileSync(file, path.join(distDir, file));
}

if (fs.existsSync('icons')) {
  fs.cpSync('icons', path.join(distDir, 'icons'), { recursive: true });
}

const obfFlags = '--compact true --control-flow-flattening true --string-array true --string-array-encoding base64 --self-defending true';

console.log('Obfuscating app.js...');
execSync(`npx --yes javascript-obfuscator "${path.resolve('app.js')}" --output "${path.join(distDir, 'app.js')}" ${obfFlags}`, { stdio: 'inherit' });

for (const file of fs.readdirSync('games').filter((f) => f.endsWith('.js'))) {
  console.log(`Obfuscating games/${file}...`);
  execSync(`npx --yes javascript-obfuscator "${path.resolve('games', file)}" --output "${path.join(distGamesDir, file)}" ${obfFlags}`, { stdio: 'inherit' });
}

console.log('Build complete: dist/ is ready.');
