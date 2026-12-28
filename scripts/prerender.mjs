import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, '.prerender-tmp');

const PAGE_META = [
  {
    name: 'privacy',
    title: 'Privacy Policy — PostCalendar',
    description:
      'Learn what data PostCalendar reads, what is stored in your browser, and how to revoke access.',
    canonical: 'https://www.postcalendar.online/privacy'
  },
  {
    name: 'help',
    title: 'Sign-in Help — PostCalendar',
    description:
      'Simple guide to common Google sign-in and YouTube API errors in PostCalendar.',
    canonical: 'https://www.postcalendar.online/help'
  },
  {
    name: 'faq',
    title: 'Frequently asked questions — PostCalendar',
    description:
      'Direct answers about PostCalendar: how it works, privacy, multiple channels, mobile support, and sign-in help.',
    canonical: 'https://www.postcalendar.online/faq'
  }
];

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
    .replace(/\s*<script src="https:\/\/accounts\.google\.com\/gsi\/client"[^>]*><\/script>/, '')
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

  for (const meta of PAGE_META) {
    const html = buildPageHtml(templateHtml, meta, renderPage(meta.name));
    fs.writeFileSync(path.join(DIST_DIR, `${meta.name}.html`), html, 'utf8');
    console.log(`Prerendered dist/${meta.name}.html`);
  }

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}

prerender().catch(err => {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
