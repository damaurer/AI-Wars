#!/bin/sh
# Baut AI-Wars aus src/.
#   ./build.sh [AUSGABEORDNER]   Spiel als AUSGABEORDNER/index.html (Standard: _site)
#   KONZEPT=1 ./build.sh         zusätzlich das Konzept als AUSGABEORDNER/konzept.html
set -eu
cd "$(dirname "$0")"
OUT="${1:-_site}"
mkdir -p "$OUT"
{ cat src/shell_head.html src/core.js src/game.js; printf '\n})();\n</script>\n</body>\n</html>\n'; } > "$OUT/index.html"
touch "$OUT/.nojekyll"
if [ "${KONZEPT:-0}" = 1 ]; then
  python3 - "$OUT/konzept.html" <<'PY'
import re, sys
html = open('src/concept_body.html', encoding='utf-8').read().replace('/*CORE*/', open('src/core.js', encoding='utf-8').read())
html = re.sub(r'href="https://claude\.ai/artifact/[^"]*"', 'href="index.html"', html)
open(sys.argv[1], 'w', encoding='utf-8').write(html)
PY
fi
echo "Gebaut nach $OUT/"
