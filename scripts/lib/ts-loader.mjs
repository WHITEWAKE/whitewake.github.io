import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

let registered = false;

export function ensureTsLoader() {
  if (registered) return;
  registered = true;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (
        (specifier.startsWith('./') || specifier.startsWith('../')) &&
        !path.extname(specifier) &&
        context.parentURL
      ) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const tsFile = path.resolve(parentDir, `${specifier}.ts`);
        const indexTsFile = path.resolve(parentDir, specifier, 'index.ts');
        if (fs.existsSync(tsFile)) {
          return nextResolve(pathToFileURL(tsFile).href, context);
        }
        if (fs.existsSync(indexTsFile)) {
          return nextResolve(pathToFileURL(indexTsFile).href, context);
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

