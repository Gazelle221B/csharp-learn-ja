import { existsSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Older Node versions lack import.meta.main. Resolve junctions the same way as the ESM loader.
export function isMain(meta, entry = process.argv[1]) {
  return meta.main ?? Boolean(entry && existsSync(entry) && meta.url === pathToFileURL(realpathSync(entry)).href);
}
