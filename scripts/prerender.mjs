import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';
import { PRERENDER_ROUTES } from '../src/constants/routes.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, '.prerender-tmp');

function buildPageHtml(templateHtml, meta, renderedBody) {
  return templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${meta.description}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
      `<link rel="canonical" href="${meta.canonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${meta.title}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${meta.description}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:url" content="${meta.canonical}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${meta.title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${meta.description}" />`
    )
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')
    .replace('<body class="app-body">', '<body>')
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${renderedBody}</div>`);
}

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
  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');

  for (const meta of PRERENDER_ROUTES) {
    const html = buildPageHtml(templateHtml, meta, renderPage(meta.name));
    fs.writeFileSync(path.join(DIST_DIR, `${meta.name}.html`), html, 'utf8');
    console.log(`Prerendered dist/${meta.name}.html`);
  }

  const notFoundHtml = buildPageHtml(
    templateHtml,
    {
      name: '404',
      title: 'Page not found — PostCalendar',
      description: 'The requested page could not be found on PostCalendar.',
      canonical: 'https://www.postcalendar.online/'
    },
    renderPage('404')
  ).replace(
    '<meta name="referrer" content="strict-origin-when-cross-origin" />',
    '<meta name="referrer" content="strict-origin-when-cross-origin" />\n    <meta name="robots" content="noindex" />'
  );
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');
  console.log('Prerendered dist/404.html');

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}

prerender().catch(err => {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
