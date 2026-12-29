import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const entry = process.argv[2] ?? 'admin-behavior.test.ts';
if (!/^[a-z-]+\.test\.ts$/.test(entry)) throw new Error('Expected a test filename from this directory.');
const output = fileURLToPath(new URL('../node_modules/.cache/' + entry + '.mjs', import.meta.url));
await build({
  entryPoints: [fileURLToPath(new URL(entry, import.meta.url))],
  outfile: output,
  tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  logLevel: 'warning',
});
const result = spawnSync(process.execPath, ['--import', '@angular/compiler', '--test', output], { stdio: 'inherit' });
process.exitCode = result.status ?? 1;
