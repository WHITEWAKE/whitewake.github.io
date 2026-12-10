import { copyFile, mkdir, readFile, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, passthroughImageService } from 'astro/config';

const bundleDirEnv = process.env.WHITEWAKE_MUSIC_BUNDLE_DIR?.trim();

function validateMediaName(value) {
  if (
    typeof value !== 'string' ||
    !/^(?!(?:con|prn|aux|nul|com[0-9]|lpt[0-9])\.)(?!.*\.\.)[a-z0-9][a-z0-9._-]{0,127}\.(?:wav|mp3|mpeg|m4a|aac|ogg|opus|flac|webm|png|jpe?g|webp|avif|gif)$/i.test(
      value
    )
  ) {
    throw new Error('Invalid media filename in music bundle manifest.');
  }
  return value;
}

async function buildExclusiveMusicIntegration(bundleDir) {
  const resolvedDir = path.resolve(bundleDir);
  const settingsRaw = await readFile(path.join(resolvedDir, 'settings.json'), 'utf8');
  const settings = JSON.parse(settingsRaw);

  if (!settings || typeof settings.routeId !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(settings.routeId)) {
    throw new Error('Invalid opaque routeId in music bundle settings.json.');
  }

  const routePattern = `/r/${settings.routeId}`;
  const entrypoint = fileURLToPath(new URL('./src/music/MusicExperience.astro', import.meta.url));

  return {
    name: 'whitewake-exclusive-music-route',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({
          pattern: routePattern,
          entrypoint,
          prerender: true,
        });
      },
      'astro:build:done': async ({ dir }) => {
        const manifestPath = path.join(resolvedDir, 'track.json');
        const manifestRaw = await readFile(manifestPath, 'utf8');
        const manifest = JSON.parse(manifestRaw);
        const audioName = validateMediaName(manifest.audio || 'track.mp3');
        const coverName = manifest.cover ? validateMediaName(manifest.cover) : undefined;

        const targetDir = new URL(routePattern.slice(1) + '/', dir);
        await mkdir(targetDir, { recursive: true });
        await rename(new URL(routePattern.slice(1) + '.html', dir), new URL('index.html', targetDir));
        await copyFile(manifestPath, new URL('track.json', targetDir));
        await copyFile(path.join(resolvedDir, audioName), new URL(audioName, targetDir));
        if (coverName) {
          await copyFile(path.join(resolvedDir, coverName), new URL(coverName, targetDir));
        }
      },
    },
  };
}

function buildDirectoryRoutesIntegration(routeSlugs) {
  return {
    name: 'whitewake-directory-routes',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        for (const slug of routeSlugs) {
          const srcFile = new URL(`${slug}.html`, dir);
          const targetDir = new URL(`${slug}/`, dir);
          if (existsSync(srcFile)) {
            await mkdir(targetDir, { recursive: true });
            await rename(srcFile, new URL('index.html', targetDir));
          }
        }
      },
    },
  };
}

const integrations = [
  buildDirectoryRoutesIntegration([
    'character-collection',
    'en/character-collection',
    'ru/character-collection',
  ]),
  ...(bundleDirEnv ? [await buildExclusiveMusicIntegration(bundleDirEnv)] : []),
];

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
  integrations,
});
