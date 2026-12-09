import { readdirSync, renameSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const cjsDir = new URL('../dist/cjs', import.meta.url).pathname;

for (const entry of readdirSync(cjsDir)) {
  if (!entry.endsWith('.js')) continue;
  const fullPath = join(cjsDir, entry);
  const content = readFileSync(fullPath, 'utf8').replace(
    /require\("\.\/([^"]+)\.js"\)/g,
    'require("./$1.cjs")',
  );
  writeFileSync(fullPath, content, 'utf8');
  renameSync(fullPath, fullPath.replace(/\.js$/, '.cjs'));
}
