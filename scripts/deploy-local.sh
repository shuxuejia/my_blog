#!/usr/bin/env bash
# 构建 → 自检 → 原子发布。
#
#   npm run deploy             构建当前工作区并发布
#   npm run deploy -- --check  只构建 + 自检，不发布
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

publish=1
[ "${1:-}" = "--check" ] && publish=0

echo "== 构建"
npm run build

echo "== 自检"
node scripts/check-links.mjs dist

if [ "$publish" -eq 0 ]; then
	echo "== --check：跳过发布"
	exit 0
fi

echo "== 发布"
bash scripts/publish.sh dist

echo "== 验证线上响应"
for path in / /blog/ /rss.xml /sitemap-index.xml; do
	code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "https://blog.xianzaiweilai.com$path" || echo 000)
	[ "$code" = "200" ] || { echo "✗ $path -> $code" >&2; exit 1; }
	printf '  %-22s %s\n' "$path" "$code"
done
