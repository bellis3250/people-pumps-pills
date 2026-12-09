/* Optimizes every .glb/.gltf in models-src/ into public/models/:
   meshopt geometry compression, WebP textures capped at 2048px, deduped and welded.
   Usage: npm run optimize:models */
import { readdirSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, parse } from 'node:path';
const src = 'models-src', out = 'public/models';
mkdirSync(out, { recursive: true });
const files = readdirSync(src).filter((f) => /\.(glb|gltf)$/i.test(f));
if (!files.length) { console.log('No models in models-src/.'); process.exit(0); }
for (const f of files) {
  const dst = join(out, parse(f).name + '.glb');
  console.log('optimizing', f, '->', dst);
  execFileSync('npx', ['gltf-transform', 'optimize', join(src, f), dst,
    '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '2048'], { stdio: 'inherit', shell: process.platform === 'win32' });
}
