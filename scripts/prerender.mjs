import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, '.prerender-tmp');
const PAGES = ['privacy', 'help', 'faq'];

async function prerender() {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  await viteBuild({
    configFile: path.join(ROOT_DIR, 'vite.config.js'),
    logLevel: 'warn',
    build: {
      ssr: path.join(ROOT_DIR, 'src/entry-prerender.jsx'),
      outDir: SSR_DIR,
      emptyOutDir: true,
      rollupOptions: {
        input: path.join(ROOT_DIR, 'src/entry-prerender.jsx')
      }
    }
  });

  const entryPath = path.join(SSR_DIR, 'entry-prerender.js');
  const { renderPage } = await import(pathToFileURL(entryPath).href);

  for (const name of PAGES) {
    const htmlPath = path.join(DIST_DIR, `${name}.html`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const rendered = renderPage(name);
    if (!html.includes('<!--PRERENDER-->')) {
      throw new Error(`Missing <!--PRERENDER--> marker in dist/${name}.html`);
    }
    fs.writeFileSync(htmlPath, html.replace('<!--PRERENDER-->', rendered), 'utf8');
    console.log(`Prerendered dist/${name}.html`);
  }

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}

prerender().catch(err => {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
