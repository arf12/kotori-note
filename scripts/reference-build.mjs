import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = new URL('../game.js', import.meta.url);

const result = await build({
  absWorkingDir: root,
  entryPoints: ['paper-town'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false,
  plugins: [{
    name: 'local-game-files',
    setup(builder) {
      // Resolve through Node so esbuild can bundle even when ancestor directories cannot be listed.
      builder.onResolve({ filter: /^paper-town$/ }, () => ({
        path: new URL('../src/main.js', import.meta.url).href,
        namespace: 'local',
      }));
      builder.onResolve({ filter: /^three$/, namespace: 'local' }, () => ({
        path: import.meta.resolve('three'),
        namespace: 'local',
      }));
      builder.onResolve({ filter: /^\./, namespace: 'local' }, (args) => ({
        path: new URL(args.path, args.importer).href,
        namespace: 'local',
      }));
      builder.onLoad({ filter: /.*/, namespace: 'local' }, async ({ path }) => ({
        contents: await readFile(new URL(path), 'utf8'),
        loader: 'js',
      }));
    },
  }],
});
await writeFile(output, result.outputFiles[0].contents);

if (process.argv.includes('--start')) {
  console.log(fileURLToPath(new URL('../index.html', import.meta.url)));
}
