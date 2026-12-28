import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const PORT = 5500;
const DEFAULT_SITE_URL = `http://localhost:${PORT}`;

const PUBLIC_FILES = ['index.html', 'privacy.html', 'help.html', 'faq.html', 'favicon.png'];
const PUBLIC_DIRS = ['css', 'js'];
const PUBLIC_ASSETS = ['og-image.png'];
const EXCLUDED_JS = new Set(['config.js', 'config.example.js']);
const HTML_TEMPLATE_FILES = new Set(['index.html', 'privacy.html', 'help.html', 'faq.html']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const result = {};
  const content = fs.readFileSync(filePath, 'utf8');

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }

  return result;
}

function getBuildConfig() {
  const envFile = parseEnvFile(ENV_PATH);
  const clientId = (process.env.GOOGLE_CLIENT_ID || envFile.GOOGLE_CLIENT_ID || '').trim();

  if (!clientId || clientId.includes('YOUR_CLIENT_ID')) {
    console.error('Error: GOOGLE_CLIENT_ID is missing.');
    console.error('Set it in a local .env file (see .env.example) or as an environment variable.');
    process.exit(1);
  }

  const rawSiteUrl = (process.env.SITE_URL || envFile.SITE_URL || DEFAULT_SITE_URL).trim();
  let siteUrl;
  try {
    const parsed = new URL(rawSiteUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
    siteUrl = rawSiteUrl.replace(/\/+$/, '');
  } catch {
    console.error(`Error: Invalid SITE_URL value: ${rawSiteUrl}`);
    console.error('Use an absolute http:// or https:// URL without a trailing slash.');
    process.exit(1);
  }

  return { clientId, siteUrl };
}

function copyDirectory(srcDir, destDir, excludeFiles = new Set()) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (excludeFiles.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function writeSeoFiles(siteUrl) {
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${siteUrl}/</loc>`,
    '  </url>',
    '  <url>',
    `    <loc>${siteUrl}/privacy.html</loc>`,
    '  </url>',
    '  <url>',
    `    <loc>${siteUrl}/help.html</loc>`,
    '  </url>',
    '  <url>',
    `    <loc>${siteUrl}/faq.html</loc>`,
    '  </url>',
    '</urlset>',
    ''
  ].join('\n');

  // Note: Crawlers only honor robots.txt at a domain root (for example https://example.com/robots.txt),
  // not under a GitHub Pages project subpath (/YOUR-REPO/).
  const robots = [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    ''
  ].join('\n');

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
}

function build() {
  const { clientId, siteUrl } = getBuildConfig();

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  for (const file of PUBLIC_FILES) {
    const src = path.join(ROOT_DIR, file);
    if (!fs.existsSync(src)) {
      console.error(`Error: Missing required public file: ${file}`);
      process.exit(1);
    }
    const dest = path.join(DIST_DIR, file);
    if (HTML_TEMPLATE_FILES.has(file)) {
      const html = fs.readFileSync(src, 'utf8').replaceAll('__SITE_URL__', siteUrl);
      fs.writeFileSync(dest, html, 'utf8');
    } else {
      fs.copyFileSync(src, dest);
    }
  }

  for (const dir of PUBLIC_DIRS) {
    const src = path.join(ROOT_DIR, dir);
    const exclude = dir === 'js' ? EXCLUDED_JS : new Set();
    copyDirectory(src, path.join(DIST_DIR, dir), exclude);
  }

  const assetsDest = path.join(DIST_DIR, 'assets');
  fs.mkdirSync(assetsDest, { recursive: true });
  for (const asset of PUBLIC_ASSETS) {
    const src = path.join(ROOT_DIR, 'assets', asset);
    if (!fs.existsSync(src)) {
      console.error(`Error: Missing required asset file: assets/${asset}`);
      process.exit(1);
    }
    fs.copyFileSync(src, path.join(assetsDest, asset));
  }

  const configContent = [
    '// Generated by scripts/build.mjs — do not edit or commit.',
    `export const GOOGLE_CLIENT_ID = ${JSON.stringify(clientId)};`,
    ''
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, 'js', 'config.js'), configContent, 'utf8');

  writeSeoFiles(siteUrl);

  console.log(`Built dist/ successfully (SITE_URL=${siteUrl}).`);
}

function serve() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/') relPath = '/index.html';

    const filePath = path.resolve(DIST_DIR, `.${relPath}`);
    if (!filePath.startsWith(DIST_DIR + path.sep) && filePath !== DIST_DIR) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Serving dist/ at http://localhost:${PORT}`);
  });
}

build();

if (process.argv.includes('--serve')) {
  serve();
}
