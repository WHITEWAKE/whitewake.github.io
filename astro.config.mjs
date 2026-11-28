import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://whitewake.github.io',
  output: 'static',
  build: {
    format: 'file',
    assets: 'assets/_astro',
  },
  compressHTML: false,
});

