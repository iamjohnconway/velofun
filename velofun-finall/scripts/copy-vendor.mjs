// Copies MapLibre's web worker into public/ so the map can start its worker
// from a normal URL (bundlers can't resolve it from inside node_modules).
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const dist = join(dirname(require.resolve('maplibre-gl/package.json')), 'dist');
mkdirSync('public/vendor', { recursive: true });
copyFileSync(join(dist, 'maplibre-gl-worker.mjs'), 'public/vendor/maplibre-gl-worker.mjs');
console.log('maplibre worker → public/vendor/maplibre-gl-worker.mjs');
