import { defineConfig } from 'vite';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Two pages from one set of templates: index.html is English, hi/index.html is Hindi.
// The language comes from where the page lives.
const langOf = ctx => (/[\\/]hi[\\/]index\.html$/.test(ctx.filename || '') || /^\/hi(\/|$)/.test(ctx.path || '') ? 'hi' : 'en');

// Renders each page from src/render.js, in development and at build time,
// so the shipped HTML already contains every word on the page.
function renderPages() {
  let server;
  const load = () => server
    ? server.ssrLoadModule('/src/render.js')
    : import(`${pathToFileURL(resolve('src/render.js')).href}?t=${Date.now()}`);
  return [{
    name: 'vivacare-render',
    configureServer(s) { server = s; },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const mod = await load();
        const lang = langOf(ctx);
        return html
          .replace(/<!--\s*The Hindi page[\s\S]*?-->\s*/, '')
          .replace(/<html lang="[^"]*">/, `<html lang="${lang === 'hi' ? 'hi-IN' : 'en-IN'}">`)
          .replace('<!--head-->', mod.renderHead(lang))
          .replace('<!--app-->', mod.renderPage(lang))
          .replace('<!--jsonld-->', mod.renderJsonLd(lang));
      }
    },
    handleHotUpdate({ file, server: s }) {
      if (/[\\/]src[\\/](render|data|icons)\.js$|[\\/]src[\\/](brand|i18n)[\\/]/.test(file)) {
        s.moduleGraph.invalidateAll();
        s.ws.send({ type: 'full-reload' });
        return [];
      }
    }
  }, {
    // After Vite has processed the page: links that point at pages, not at files to bundle.
    name: 'vivacare-alternates',
    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        const mod = await load();
        return html.replace('<!--alternates-->', mod.renderAlternates());
      }
    }
  }];
}

export default defineConfig({
  plugins: [renderPages()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: { input: { en: resolve('index.html'), hi: resolve('hi/index.html') } }
  }
});
