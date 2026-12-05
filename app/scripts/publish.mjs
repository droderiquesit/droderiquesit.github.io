// Copies the production build from app/dist to the repository root, which is
// what GitHub Pages serves from the `site` branch. Files from the previous
// publish are removed first using the manifest it wrote, so hashed bundles do
// not pile up. Source folders (app/, server/) and repo files are never touched.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const dist = join(here, '..', 'dist');
const manifestPath = join(root, 'build-manifest.json');

if (!existsSync(join(dist, 'index.html'))) { console.error('No build at app/dist. Run `npm run build` first.'); process.exit(1); }

if (existsSync(manifestPath)) {
  for (const f of JSON.parse(readFileSync(manifestPath, 'utf8')).files) {
    const p = join(root, f);
    if (existsSync(p)) rmSync(p, { recursive: true, force: true });
  }
}

const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p); else files.push(relative(dist, p));
  }
}
walk(dist);
cpSync(dist, root, { recursive: true });
copyFileSync(join(dist, 'index.html'), join(root, '404.html'));   // deep links on Pages
files.push('404.html');
writeFileSync(join(root, '.nojekyll'), '');
writeFileSync(manifestPath, JSON.stringify({ publishedAt: new Date().toISOString(), files: files.sort() }, null, 2) + '\n');
console.log(`published ${files.length} files to ${root}`);
