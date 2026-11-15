#!/usr/bin/env bash
# Brand compliance check.
# Scans the repo (excluding brand/ itself) for violations of BRAND.md.
# Exit 0 = clean. Exit 1 = violations found.
#
# Usage:  bash brand/scripts/check-brand.sh [path]
# Default path is the repo root.

set -uo pipefail

ROOT="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
BRAND_DIR="$ROOT/brand"
FAIL=0

EXCLUDES=(
  --exclude-dir=.git
  --exclude-dir=node_modules
  --exclude-dir=dist
  --exclude-dir=build
  --exclude-dir=.next
  --exclude-dir=coverage
  --exclude-dir=brand
  --exclude-dir=_archive
)

SRC_GLOBS=( --include=*.css --include=*.scss --include=*.js --include=*.jsx
            --include=*.ts --include=*.tsx --include=*.vue --include=*.svelte
            --include=*.html --include=*.astro )

say()  { printf '%s\n' "$*"; }
head2(){ printf '\n%s\n%s\n' "$1" "$(printf '%.0s-' $(seq 1 ${#1}))"; }

if [ ! -d "$BRAND_DIR" ]; then
  say "FATAL: brand/ not found at $BRAND_DIR"
  exit 1
fi

# ---------------------------------------------------------------- approved hex
# Built at runtime from the token files, so this list never goes stale.
APPROVED=$(grep -rhoiE '#[0-9a-f]{3,8}\b' "$BRAND_DIR"/*/tokens/*.css "$BRAND_DIR"/*/base.css 2>/dev/null \
           | tr 'A-F' 'a-f' | sort -u)
APPROVED="$APPROVED
#fff
#ffffff
#000
#000000"

head2 "Brand check"
say "root:     $ROOT"
say "approved: $(printf '%s\n' "$APPROVED" | grep -c . ) token colors"

# ------------------------------------------------------------- 1. chart libs
head2 "1. Chart libraries (SovereignEdge: banned, section 7)"
HITS=$(grep -rniE "from +['\"](recharts|chart\.js|chartjs|react-chartjs|victory|nivo)" \
       "${EXCLUDES[@]}" "${SRC_GLOBS[@]}" "$ROOT" 2>/dev/null || true)
if [ -n "$HITS" ]; then
  say "VIOLATION — use the hand-rolled SVG components in Charts.tsx"
  printf '%s\n' "$HITS"; FAIL=1
else
  say "clean"
fi

# --------------------------------------------------------------- 2. confetti
head2 "2. Celebratory animation (both systems: banned)"
HITS=$(grep -rniE "confetti|party-?popper|celebrat(e|ion)-?anim" \
       "${EXCLUDES[@]}" "${SRC_GLOBS[@]}" "$ROOT" 2>/dev/null || true)
if [ -n "$HITS" ]; then
  say "VIOLATION — SovereignEdge is never gamified; DCTV does not celebrate"
  printf '%s\n' "$HITS"; FAIL=1
else
  say "clean"
fi

# ------------------------------------------------------------ 3. rogue colors
head2 "3. Hex colors outside the token set"
FOUND=$(grep -rhoiE '#[0-9a-f]{6}\b|#[0-9a-f]{3}\b' \
        "${EXCLUDES[@]}" "${SRC_GLOBS[@]}" "$ROOT" 2>/dev/null | tr 'A-F' 'a-f' | sort -u || true)
ROGUE=""
for hex in $FOUND; do
  printf '%s\n' "$APPROVED" | grep -qxF "$hex" || ROGUE="$ROGUE$hex"$'\n'
done
ROGUE=$(printf '%s' "$ROGUE" | grep . || true)
if [ -n "$ROGUE" ]; then
  say "REVIEW — not found in any token file:"
  printf '%s\n' "$ROGUE" | sed 's/^/  /'
  say ""
  say "Each one is either (a) a token that belongs in brand/<system>/tokens/,"
  say "or (b) an invented color that should be replaced with var(--token)."
  say "Literal hex inside a Radix Dialog is the one legitimate exception"
  say "(see SE_DESIGN_SYSTEM.md section 6) — annotate those."
  FAIL=1
else
  say "clean"
fi

# ----------------------------------------------------------- 4. DCTV radius
head2 "4. Radius above 6px (DomCaldwellTV: banned)"
HITS=$(grep -rniE "border-radius: *([7-9]|[1-9][0-9]+)px" \
       "${EXCLUDES[@]}" "${SRC_GLOBS[@]}" "$ROOT" 2>/dev/null || true)
if [ -n "$HITS" ]; then
  say "REVIEW — fine for SovereignEdge (cards 16px, kpi 14px, chips/btns 10px),"
  say "         forbidden for DomCaldwellTV (scale is 0/3/4/6 only):"
  printf '%s\n' "$HITS"
else
  say "clean"
fi

# -------------------------------------------------------------- 5. vault ref
head2 "5. Vault is actually imported"
HITS=$(grep -rniE "brand/(sovereignedge|domcaldwelltv)|@domcaldwell/brand" \
       "${EXCLUDES[@]}" "${SRC_GLOBS[@]}" "$ROOT" 2>/dev/null | head -5 || true)
if [ -n "$HITS" ]; then
  say "referenced:"; printf '%s\n' "$HITS" | sed 's/^/  /'
else
  say "NOTE — no source file imports the vault yet."
  say "       Expected while the repo holds no application code."
fi

head2 "Result"
if [ "$FAIL" -eq 0 ]; then
  say "PASS — no violations."
else
  say "FAIL — see sections above. Fix, or document the exception in brand/DECISIONS.md."
fi
exit "$FAIL"
