
#!/usr/bin/env bash
set -Eeuo pipefail

echo "======================================"
echo " Velofun - GitHub Pages Path Fix"
echo "======================================"

# Ensure we're in the project root
if [[ ! -f package.json || ! -f next.config.mjs ]]; then
    echo "ERROR: Run this script from the Velofun project root."
    exit 1
fi

# Backup files before modification
BACKUP=".velofun-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP"

cp next.config.mjs "$BACKUP/"
cp src/components/map/VeloMap.jsx "$BACKUP/"
cp src/lib/route.js "$BACKUP/"
cp src/app/layout.js "$BACKUP/"

echo "[1/7] Backups created: $BACKUP"

# Create shared public path helper
cat > src/lib/publicPath.js <<'EOF'
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function publicPath(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}
EOF

echo "[2/7] Created src/lib/publicPath.js"

# Fix VeloMap worker URL
python3 <<'PY'
from pathlib import Path

p = Path("src/components/map/VeloMap.jsx")
s = p.read_text()

if "publicPath" not in s:
    s = s.replace(
        "import { CAT_LABEL } from '@/lib/data';",
        "import { CAT_LABEL } from '@/lib/data';\nimport { publicPath } from '@/lib/publicPath';"
    )

s = s.replace(
    "const WORKER_URL = '/vendor/maplibre-gl-worker.mjs';",
    "const WORKER_URL = publicPath('/vendor/maplibre-gl-worker.mjs');"
)

if "const WORKER_URL = publicPath(" not in s:
    raise SystemExit("ERROR: Could not patch VeloMap worker URL.")

p.write_text(s)
PY

echo "[3/7] Fixed MapLibre worker URL"

# Fix roads.json URL
python3 <<'PY'
from pathlib import Path

p = Path("src/lib/route.js")
s = p.read_text()

if "import { publicPath }" not in s:
    s = "import { publicPath } from './publicPath.js';\n\n" + s

s = s.replace(
    "const src = cfg().roads || '/roads.json';",
    "const src = cfg().roads || publicPath('/roads.json');"
)

if "publicPath('/roads.json')" not in s:
    raise SystemExit("ERROR: Could not patch roads.json URL.")

p.write_text(s)
PY

echo "[4/7] Fixed roads.json URL"

# Fix favicon URL
python3 <<'PY'
from pathlib import Path

p = Path("src/app/layout.js")
s = p.read_text()

if "const BASE_PATH" not in s:
    s = "const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';\n\n" + s

s = s.replace(
    "icons: { icon: '/favicon.svg' },",
    "icons: { icon: `${BASE_PATH}/favicon.svg` },"
)

if "icon: `${BASE_PATH}/favicon.svg`" not in s:
    raise SystemExit("ERROR: Could not patch favicon URL.")

p.write_text(s)
PY

echo "[5/7] Fixed favicon URL"

# Configure public base path in Next.js
python3 <<'PY'
from pathlib import Path

p = Path("next.config.mjs")
s = p.read_text()

if "NEXT_PUBLIC_BASE_PATH" not in s:
    s = s.replace(
        "const nextConfig = {",
        """const nextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? '/velofun' : '',
  },"""
    )

if "NEXT_PUBLIC_BASE_PATH" not in s:
    raise SystemExit("ERROR: Could not configure NEXT_PUBLIC_BASE_PATH.")

p.write_text(s)
PY

echo "[6/7] Configured Next.js base path"

# Install exact dependencies
echo
echo "Installing dependencies..."
npm ci

# Generate/copy MapLibre worker
echo
echo "Copying MapLibre worker..."
npm run vendor

# Verify worker exists
WORKER="public/vendor/maplibre-gl-worker.mjs"

if [[ ! -s "$WORKER" ]]; then
    echo "ERROR: MapLibre worker was not generated."
    echo "Inspect node_modules/maplibre-gl for available worker files:"
    find node_modules/maplibre-gl -type f \
      \( -iname '*worker*' -o -iname '*csp*' \) | sort || true
    exit 1
fi

echo "Worker found: $WORKER"

# Build static export
echo
echo "Building Velofun..."
npm run build

# Verify exported files
echo
echo "Checking exported assets..."

for file in \
    out/index.html \
    out/favicon.svg \
    out/roads.json \
    out/vendor/maplibre-gl-worker.mjs
do
    if [[ ! -s "$file" ]]; then
        echo "ERROR: Missing exported file: $file"
        exit 1
    fi
    echo "OK: $file"
done

echo
echo "======================================"
echo " BUILD COMPLETED SUCCESSFULLY"
echo "======================================"
echo
echo "Next steps:"
echo "  git status"
echo "  git add src next.config.mjs public"
echo '  git commit -m "Fix GitHub Pages static asset paths"'
echo "  git push origin main"

