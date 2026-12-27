import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import sharp from 'sharp';
import { visit } from 'unist-util-visit';

// Writeup screenshots: serve the .webp beside each .png and reserve its height.
// New screenshot? Run `node scripts/webp.mjs` once.
const screenshots = () => async (tree) => {
  const images = [];
  visit(tree, 'element', (node) => {
    if (node.tagName === 'img' && node.properties.src?.startsWith('/images/')) images.push(node);
  });
  for (const node of images) {
    const img = node.properties;
    const webp = img.src.replace(/\.png$/, '.webp');
    const size = await sharp('public' + decodeURI(webp)).metadata().catch(() => null);
    if (size) Object.assign(img, { src: webp, width: size.width, height: size.height });
    img.decoding = 'async';
    img.loading = 'lazy';
    // Wide enough to shrink on a phone: link to the full size (reader.js opens it in place).
    if (size?.width > 340) {
      node.children = [{ type: 'element', tagName: 'img', properties: { ...img }, children: [] }];
      node.tagName = 'a';
      node.properties = { className: ['zoom'], href: img.src };
    }
  }
};

export default defineConfig({
  site: 'https://certifa.net',
  integrations: [
    sitemap({
      // The forwarding stubs under /tags and /skills exist only so old links
      // resolve. Listing them would point crawlers at 49 noindex redirects
      // and bury the 14 pages that are actually the site.
      filter: (page) => !page.includes('/tags/') && !page.includes('/skills'),
    }),
  ],
  output: 'static',
  // /skills was a real page from 2026-03-04 to 2026-05-04. Its content is
  // now the 'kit' section of the about page. Astro emits a meta-refresh
  // page for these in a static build, since Pages cannot issue a 301.
  redirects: {
    '/skills': '/about',
  },
  build: {
    // Astro inlines small stylesheets into the HTML by default, which a
    // Content-Security-Policy without 'unsafe-inline' silently drops: the
    // <style> tag is in the DOM but produces no stylesheet. That is what left
    // the contact page unstyled while every other page was fine, since only
    // its CSS fell under the inlining threshold. Always emit a real file.
    inlineStylesheets: 'never',
  },
  markdown: {
    rehypePlugins: [screenshots],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
