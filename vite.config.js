import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const CLEAN_ROUTES = new Set(['/about', '/privacy', '/terms', '/help', '/faq']);

function cleanUrlsPlugin() {
  const middleware = (isPreview) => (req, res, next) => {
    const rawUrl = req.url || '/';
    const [pathname, search = ''] = rawUrl.split('?');
    const qs = search ? `?${search}` : '';

    const htmlMatch = pathname.match(/^\/(about|privacy|terms|help|faq)\.html$/);
    if (htmlMatch) {
      res.statusCode = 308;
      res.setHeader('Location', `/${htmlMatch[1]}${qs}`);
      res.end();
      return;
    }

    const cleanPath = pathname.replace(/\/+$/, '');
    if (CLEAN_ROUTES.has(cleanPath)) {
      if (pathname !== cleanPath) {
        res.statusCode = 308;
        res.setHeader('Location', `${cleanPath}${qs}`);
        res.end();
        return;
      }
      if (isPreview) {
        const filePath = resolve(rootDir, 'dist', `${cleanPath.slice(1)}.html`);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(readFileSync(filePath));
        return;
      }
      req.url = `/index.html${qs}`;
    }

    next();
  };

  return {
    name: 'clean-urls',
    configureServer(server) {
      server.middlewares.use(middleware(false));
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware(true));
    }
  };
}

export default defineConfig({
  plugins: [react(), cleanUrlsPlugin()],
  server: {
    port: 5500,
    strictPort: true
  },
  preview: {
    port: 5500,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html')
      }
    }
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/__tests__/**/*.test.js']
  }
});
