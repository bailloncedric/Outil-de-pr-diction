import * as esbuild from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
// FIX: Explicitly import `exit` from `node:process` to resolve type errors.
import { exit } from 'node:process';

const outdir = 'dist';

try {
  // S'assurer que le dossier de sortie existe
  await mkdir(outdir, { recursive: true });

  // Compiler le bundle principal TypeScript/React
  await esbuild.build({
    entryPoints: ['index.tsx'],
    bundle: true,
    outfile: `${outdir}/bundle.js`,
    format: 'esm',
    minify: true,
    sourcemap: true,
    target: ['es2020', 'chrome88', 'firefox78', 'safari14', 'edge88'],
    define: {
      'process.env.NODE_ENV': '"production"',
    },
  });

  // Copier le fichier index.html dans le dossier de sortie
  await copyFile('index.html', `${outdir}/index.html`);

  console.log(`⚡ Build réussi ! Votre application est prête dans le dossier '${outdir}'.`);

} catch (e) {
  console.error('Le build a échoué:', e);
  // FIX: Use the imported `exit` function to terminate the script with an error code.
  exit(1);
}
