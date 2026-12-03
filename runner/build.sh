#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PUBLISH_DIR="$SCRIPT_DIR/bin/Release/net10.0/publish"
OUT_DIR="$REPO_ROOT/public/runner"

echo "[runner] Publishing .NET 10 WebAssembly runner..."
rm -rf "$PUBLISH_DIR"
dotnet publish "$SCRIPT_DIR/Runner.csproj" -c Release -o "$PUBLISH_DIR"

if [ ! -d "$PUBLISH_DIR/wwwroot/_framework" ]; then
  echo "[runner] ERROR: Expected publish output not found at $PUBLISH_DIR/wwwroot/_framework" >&2
  exit 1
fi

echo "[runner] Copying artifacts to $OUT_DIR..."
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"
cp -R "$PUBLISH_DIR/wwwroot/." "$OUT_DIR/"

# Ensure no pre-compressed duplicates or stray files interfere with static hosting
find "$OUT_DIR" -type f \( -name '*.gz' -o -name '*.br' \) -delete

for required in "runner.js" "worker.js" "_framework/dotnet.js"; do
  if [ ! -f "$OUT_DIR/$required" ]; then
    echo "[runner] ERROR: Missing expected output file: $OUT_DIR/$required" >&2
    exit 1
  fi
done

echo "[runner] Build succeeded: $OUT_DIR/runner.js"
