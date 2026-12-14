import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const result = await build({
  absWorkingDir: root,
  entryPoints: ['kotori-note'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  write: false,
  plugins: [{
    name: 'local-source',
    setup(builder) {
      builder.onResolve({ filter: /^kotori-note$/ }, () => ({
        path: new URL('../src/main.js', import.meta.url).href, namespace: 'local',
      }));
      builder.onResolve({ filter: /^\./, namespace: 'local' }, ({ path, importer }) => ({
        path: new URL(path, importer).href, namespace: 'local',
      }));
      builder.onLoad({ filter: /.*/, namespace: 'local' }, async ({ path }) => ({
        contents: await readFile(new URL(path), 'utf8'), loader: 'js',
      }));
    },
  }],
});
await writeFile(new URL('../app.js', import.meta.url), result.outputFiles[0].contents);
if (process.argv.includes('--start')) {
  console.log(fileURLToPath(new URL('../index.html', import.meta.url)));
}
