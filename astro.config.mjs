import { defineConfig, passthroughImageService } from 'astro/config';

export default defineConfig({
  site: 'https://whitewake.github.io',
  output: 'static',
  image: {
    service: passthroughImageService(),
  },
  build: {
    format: 'file',
    assets: 'assets/_astro',
  },
  vite: {
    build: {
      // Preserve standalone animation-timeline declarations in the CSS output.
      cssMinify: false,
    },
  },
  compressHTML: false,
});

